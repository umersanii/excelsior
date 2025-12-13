"use client"

import { useMemo } from "react"
import { Card } from "@/components/ui/card"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

interface SalesComparisonChartsProps {
  data: any[]
}

export default function SalesComparisonCharts({ data }: SalesComparisonChartsProps) {
  // Optimize: Sample large datasets for chart rendering
  const sampledData = useMemo(() => {
    // If dataset is very large (>10k rows), sample it for chart calculations
    if (data.length > 10000) {
      const sampleRate = Math.ceil(data.length / 5000)
      return data.filter((_, idx) => idx % sampleRate === 0)
    }
    return data
  }, [data])

  const trendData = useMemo(() => {
    const groupedByPeriod: Record<string, { sales24: number; sales25: number }> = {}

    sampledData.forEach((row) => {
      const key = row.brand || "Unknown"
      groupedByPeriod[key] = {
        sales24: (groupedByPeriod[key]?.sales24 || 0) + (row.sales2024 || 0),
        sales25: (groupedByPeriod[key]?.sales25 || 0) + (row.sales2025 || 0),
      }
    })

    return Object.entries(groupedByPeriod)
      .map(([brand, vals]) => ({
        name: brand,
        "2024": vals.sales24,
        "2025": vals.sales25,
      }))
      .sort((a, b) => (b["2025"] as number) - (a["2025"] as number))
      .slice(0, 10)
  }, [sampledData])

  const brandComparisonData = useMemo(() => {
    const grouped: Record<string, { sales24: number; sales25: number; diff: number; diffPct: number }> = {}

    sampledData.forEach((row) => {
      const brand = row.brand || "Unknown"
      const sales24 = row.sales2024 || 0
      const sales25 = row.sales2025 || 0

      if (!grouped[brand]) {
        grouped[brand] = { sales24: 0, sales25: 0, diff: 0, diffPct: 0 }
      }
      grouped[brand].sales24 += sales24
      grouped[brand].sales25 += sales25
    })

    return Object.entries(grouped)
      .map(([brand, vals]) => ({
        name: brand,
        sales24: vals.sales24,
        sales25: vals.sales25,
        diff: vals.sales25 - vals.sales24,
        diffPct: vals.sales24 > 0 ? ((vals.sales25 - vals.sales24) / vals.sales24) * 100 : 0,
      }))
      .sort((a, b) => b.sales25 - a.sales25)
      .slice(0, 8)
  }, [sampledData])

  const topProductsData = useMemo(() => {
    const products: Record<string, { sales24: number; sales25: number; brand: string }> = {}

    sampledData.forEach((row) => {
      const sapCode = row.sapCode || "Unknown"
      const sales24 = row.sales2024 || 0
      const sales25 = row.sales2025 || 0

      if (!products[sapCode]) {
        products[sapCode] = { sales24: 0, sales25: 0, brand: row.brand || "Unknown" }
      }
      products[sapCode].sales24 += sales24
      products[sapCode].sales25 += sales25
    })

    return Object.entries(products)
      .map(([code, vals]) => ({
        name: code,
        sales24: vals.sales24,
        sales25: vals.sales25,
        diff: vals.sales25 - vals.sales24,
        diffPct: vals.sales24 > 0 ? ((vals.sales25 - vals.sales24) / vals.sales24) * 100 : 0,
      }))
      .sort((a, b) => b.diffPct - a.diffPct)
      .slice(0, 10)
  }, [sampledData])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Line Chart - Trend */}
      {trendData.length > 0 && (
        <Card className="bg-card border-border p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-foreground mb-4">Sales Trend: 2024 vs 2025</h3>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="name"
                tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "0.5rem",
                }}
                labelStyle={{ color: "var(--color-foreground)" }}
              />
              <Legend />
              <Line type="monotone" dataKey="2024" stroke="var(--color-chart-2)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="2025" stroke="var(--color-chart-1)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Grouped Bar Chart - Brand Comparison */}
      {brandComparisonData.length > 0 && (
        <Card className="bg-card border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Sales by Brand</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={brandComparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="name"
                tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "0.5rem",
                }}
              />
              <Legend />
              <Bar dataKey="sales24" fill="var(--color-chart-2)" name="2024" />
              <Bar dataKey="sales25" fill="var(--color-chart-1)" name="2025" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Top Products by Growth */}
      {topProductsData.length > 0 && (
        <Card className="bg-card border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Top 10 Products by Growth %</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topProductsData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis type="number" tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
              <YAxis
                dataKey="name"
                type="category"
                tick={{ fill: "var(--color-muted-foreground)", fontSize: 10 }}
                width={80}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "0.5rem",
                }}
              />
              <Bar dataKey="diffPct" fill="var(--color-chart-1)" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  )
}
