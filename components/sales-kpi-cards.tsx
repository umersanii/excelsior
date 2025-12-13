"use client"

import { useMemo } from "react"
import { Card } from "@/components/ui/card"
import { TrendingUp, TrendingDown, ShoppingCart, Package, Barcode, Code } from "lucide-react"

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
        uniqueBarcodes: 0,
        uniqueSAPCodes: 0,
      }
    }

    const sales2024 = data.reduce((sum, row) => sum + (row.sales2024 || 0), 0)
    const sales2025 = data.reduce((sum, row) => sum + (row.sales2025 || 0), 0)
    const totalDifference = sales2025 - sales2024
    const yoyGrowth = sales2024 > 0 ? ((sales2025 - sales2024) / sales2024) * 100 : 0

    // Top brand by sales
    const brandSales: Record<string, number> = {}
    data.forEach((row) => {
      const brand = row.brand || "Unknown"
      const sales = row.sales2025 || 0
      brandSales[brand] = (brandSales[brand] || 0) + sales
    })
    const topBrand = Object.entries(brandSales).sort(([, a], [, b]) => b - a)[0]?.[0] || "N/A"

    // Unique Barcodes and SAP Codes
    const uniqueBarcodes = new Set(data.map((row) => row.barcode).filter(Boolean)).size
    const uniqueSAPCodes = new Set(data.map((row) => row.sapCode).filter(Boolean)).size

    return {
      sales2024,
      sales2025,
      yoyGrowth,
      totalDifference,
      topBrand,
      uniqueBarcodes,
      uniqueSAPCodes,
    }
  }, [data])

  const getIcon = (label: string) => {
    switch (label) {
      case "Total Sales 2024":
      case "Total Sales 2025":
        return <ShoppingCart className="w-5 h-5" />
      case "Total Difference":
        return <TrendingUp className="w-5 h-5" />
      case "YoY Growth %":
        return kpis.yoyGrowth >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />
      case "Top Brand":
        return <Package className="w-5 h-5" />
      case "Barcodes":
        return <Barcode className="w-5 h-5" />
      case "SAP Codes":
        return <Code className="w-5 h-5" />
      default:
        return null
    }
  }

  const getCardColor = (label: string) => {
    switch (label) {
      case "Total Sales 2024":
      case "Total Sales 2025":
      case "YoY Growth %":
      case "Total Difference":
      case "Top Brand":
      case "Barcodes":
      case "SAP Codes":
        return "from-white/50 to-white/30 border-gray-200/50"
      default:
        return "from-white/50 to-white/30 border-gray-200/50"
    }
  }

  const getIconColor = (label: string) => {
    return "text-gray-700"
  }

  const StatCard = ({
    label,
    value,
    format = "number",
    span = "",
  }: { label: string; value: number | string; format?: string; span?: string }) => {
    const isNegative = typeof value === "number" && value < 0
    const icon = getIcon(label)
    const colorClass = getCardColor(label)
    const iconColor = getIconColor(label)

    return (
      <Card
        className={`bg-gradient-to-br ${colorClass} border-2 p-6 md:p-8 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 min-h-[160px] flex flex-col justify-between backdrop-blur-sm ${span}`}
      >
        <div className="flex items-start justify-between mb-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{label}</p>
          {icon && <div className={`${iconColor} opacity-70`}>{icon}</div>}
        </div>
        <div className="min-w-0">
          <p
            className={`text-2xl md:text-4xl font-bold leading-tight tracking-tight whitespace-nowrap overflow-ellipsis ${isNegative ? "text-destructive" : "text-foreground"}`}
            style={{ minWidth: 0, overflow: "visible" }}
          >
            {format === "percentage"
              ? `${(value as number).toFixed(1)}%`
              : format === "number"
                ? (value as number).toLocaleString("en-US", { maximumFractionDigits: 0 })
                : value}
          </p>
        </div>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 auto-rows-fr">
      <StatCard label="Total Sales 2024" value={kpis.sales2024} span="sm:col-span-2" />
      <StatCard label="Total Sales 2025" value={kpis.sales2025} span="sm:col-span-2" />
      <StatCard label="Total Difference" value={kpis.totalDifference} span="sm:col-span-2" />

      <StatCard label="Top Brand" value={kpis.topBrand} span="sm:col-span-2" />
      <StatCard label="YoY Growth %" value={kpis.yoyGrowth} format="percentage" span="sm:col-span-2 lg:col-span-1" />

      <StatCard label="Barcodes" value={kpis.uniqueBarcodes} span="sm:col-span-1 lg:col-span-1" />
      <StatCard label="SAP Codes" value={kpis.uniqueSAPCodes} span="sm:col-span-1 lg:col-span-1" />
    </div>
  )
}
