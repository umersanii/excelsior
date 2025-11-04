"use client"

import { useMemo } from "react"
import { Card } from "@/components/ui/card"

interface SalesKpiCardsProps {
  data: any[]
}

export default function SalesKpiCards({ data }: SalesKpiCardsProps) {
  const kpis = useMemo(() => {
    if (data.length === 0) {
      return {
        sales2024: 0,
        sales2025: 0,
        yoyGrowth: 0,
        totalDifference: 0,
        topBrand: "N/A",
        worstOutlet: "N/A",
        activeSKUs: 0,
      }
    }

    const sales2024 = data.reduce((sum, row) => sum + (row["Sales 2024"] || 0), 0)
    const sales2025 = data.reduce((sum, row) => sum + (row["Sales 2025"] || 0), 0)
    const totalDifference = sales2025 - sales2024
    const yoyGrowth = sales2024 > 0 ? ((sales2025 - sales2024) / sales2024) * 100 : 0

    // Top brand by sales
    const brandSales: Record<string, number> = {}
    data.forEach((row) => {
      const brand = row["Brand"] || "Unknown"
      const sales = row["Sales 2025"] || 0
      brandSales[brand] = (brandSales[brand] || 0) + sales
    })
    const topBrand = Object.entries(brandSales).sort(([, a], [, b]) => b - a)[0]?.[0] || "N/A"

    // Worst outlet by growth
    const outletGrowth: Record<string, { sales24: number; sales25: number }> = {}
    data.forEach((row) => {
      const outlet = row["Outlet / Customer"] || "Unknown"
      outletGrowth[outlet] = {
        sales24: (outletGrowth[outlet]?.sales24 || 0) + (row["Sales 2024"] || 0),
        sales25: (outletGrowth[outlet]?.sales25 || 0) + (row["Sales 2025"] || 0),
      }
    })
    const worstOutlet =
      Object.entries(outletGrowth)
        .map(([name, vals]) => ({
          name,
          growth: vals.sales24 > 0 ? ((vals.sales25 - vals.sales24) / vals.sales24) * 100 : 0,
        }))
        .sort((a, b) => a.growth - b.growth)[0]?.name || "N/A"

    // Active SKUs
    const activeSKUs = new Set(data.map((row) => row["Product (SAP Code)"])).size

    return {
      sales2024,
      sales2025,
      yoyGrowth,
      totalDifference,
      topBrand,
      worstOutlet,
      activeSKUs,
    }
  }, [data])

  const StatCard = ({
    label,
    value,
    format = "number",
  }: { label: string; value: number | string; format?: string }) => {
    const isNegative = typeof value === "number" && value < 0
    return (
      <Card className="bg-gradient-to-br from-card to-card/50 border-border p-5 hover:shadow-md transition-shadow">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{label}</p>
        <p className={`text-2xl font-bold mb-1 ${isNegative ? "text-destructive" : "text-foreground"}`}>
          {format === "percentage"
            ? `${(value as number).toFixed(1)}%`
            : format === "number"
              ? (value as number).toLocaleString("en-US", { maximumFractionDigits: 0 })
              : value}
        </p>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard label="Total Sales 2024" value={kpis.sales2024} />
      <StatCard label="Total Sales 2025" value={kpis.sales2025} />
      <StatCard label="YoY Growth %" value={kpis.yoyGrowth} format="percentage" />
      <StatCard label="Total Difference" value={kpis.totalDifference} />
      <StatCard label="Top Brand" value={kpis.topBrand} />
      <StatCard label="Worst Outlet" value={kpis.worstOutlet} />
      <StatCard label="Active SKUs" value={kpis.activeSKUs} />
    </div>
  )
}
