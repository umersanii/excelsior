"use client"

import { useMemo } from "react"
import { Card } from "@/components/ui/card"
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

interface ChartsViewProps {
  data: any[]
  columns: string[]
}

const COLORS = [
  "hsl(var(--color-chart-1) / 1)",
  "hsl(var(--color-chart-2) / 1)",
  "hsl(var(--color-chart-3) / 1)",
  "hsl(var(--color-chart-4) / 1)",
  "hsl(var(--color-chart-5) / 1)",
]

export default function ChartsView({ data, columns }: ChartsViewProps) {
  const numericColumns = useMemo(() => {
    return columns.filter((col) => {
      const sample = data.find((row) => row[col] !== null && row[col] !== undefined)?.[col]
      return typeof sample === "number"
    })
  }, [columns, data])

  const categoricalColumns = useMemo(() => {
    return columns.filter((col) => {
      const sample = data.find((row) => row[col] !== null && row[col] !== undefined)?.[col]
      return typeof sample !== "number"
    })
  }, [columns, data])

  // Summary Statistics
  const statistics = useMemo(() => {
    const stats: Record<string, { total: number; avg: number; min: number; max: number }> = {}

    numericColumns.forEach((col) => {
      const values = data.map((r) => r[col]).filter((v) => typeof v === "number")

      if (values.length > 0) {
        stats[col] = {
          total: values.reduce((a, b) => a + b, 0),
          avg: values.reduce((a, b) => a + b, 0) / values.length,
          min: Math.min(...values),
          max: Math.max(...values),
        }
      }
    })

    return stats
  }, [data, numericColumns])

  // Top performers by first numeric column
  const topPerformers = useMemo(() => {
    if (categoricalColumns.length === 0 || numericColumns.length === 0) return []

    const groupBy = categoricalColumns[0]
    const metric = numericColumns[0]

    const grouped: Record<string, number> = {}
    data.forEach((row) => {
      const key = row[groupBy]
      const value = row[metric]
      if (typeof value === "number") {
        grouped[key] = (grouped[key] || 0) + value
      }
    })

    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10)
  }, [data, categoricalColumns, numericColumns])

  // Distribution by category
  const distribution = useMemo(() => {
    if (categoricalColumns.length === 0) return []

    const col = categoricalColumns[0]
    const grouped: Record<string, number> = {}

    data.forEach((row) => {
      const key = row[col]
      grouped[key] = (grouped[key] || 0) + 1
    })

    return Object.entries(grouped)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
  }, [data, categoricalColumns])

  // Trend over first numeric column pairs
  const trend = useMemo(() => {
    if (numericColumns.length < 2) return []

    const col1 = numericColumns[0]
    const col2 = numericColumns[1]

    return data.slice(0, 20).map((row, idx) => ({
      name: `Item ${idx + 1}`,
      [col1]: row[col1],
      [col2]: row[col2],
    }))
  }, [data, numericColumns])

  const cumulativeTrend = useMemo(() => {
    if (numericColumns.length === 0) return []

    const col = numericColumns[0]
    let cumulative = 0

    return data.slice(0, 20).map((row, idx) => {
      cumulative += row[col] || 0
      return {
        name: `Item ${idx + 1}`,
        value: row[col] || 0,
        cumulative,
      }
    })
  }, [data, numericColumns])

  const scatterData = useMemo(() => {
    if (numericColumns.length < 2 || categoricalColumns.length === 0) return []

    return data.slice(0, 30).map((row) => ({
      x: row[numericColumns[0]],
      y: row[numericColumns[1]],
      category: row[categoricalColumns[0]],
    }))
  }, [data, numericColumns, categoricalColumns])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Summary Stats */}
      <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(statistics).map(([col, stats]) => (
          <Card key={col} className="bg-card border-border p-4">
            <p className="text-xs text-muted-foreground mb-1">{col}</p>
            <p className="text-2xl font-bold text-foreground mb-2">
              {stats.total.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </p>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>Avg: {stats.avg.toLocaleString("en-US", { maximumFractionDigits: 0 })}</p>
              <p>
                Min: {stats.min}, Max: {stats.max}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Top Performers Bar Chart */}
      {topPerformers.length > 0 && (
        <Card className="bg-card border-border p-4">
          <h3 className="font-semibold text-foreground mb-4">
            Top Performers ({categoricalColumns[0]} by {numericColumns[0]})
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topPerformers}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="name" tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
              <YAxis tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "0.5rem",
                }}
                labelStyle={{ color: "var(--color-foreground)" }}
              />
              <Bar dataKey="value" fill="var(--color-chart-1)" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Distribution Pie Chart */}
      {distribution.length > 0 && (
        <Card className="bg-card border-border p-4">
          <h3 className="font-semibold text-foreground mb-4">Distribution by {categoricalColumns[0]}</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={distribution}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ name, count }) => `${name}: ${count}`}
              >
                {distribution.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "0.5rem",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Trend Line Chart */}
      {trend.length > 0 && numericColumns.length >= 2 && (
        <Card className="bg-card border-border p-4 lg:col-span-2">
          <h3 className="font-semibold text-foreground mb-4">
            Trend: {numericColumns[0]} vs {numericColumns[1]}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="name" tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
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
              <Line type="monotone" dataKey={numericColumns[0]} stroke="var(--color-chart-1)" dot={false} />
              <Line type="monotone" dataKey={numericColumns[1]} stroke="var(--color-chart-2)" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Cumulative Trend Area Chart */}
      {cumulativeTrend.length > 0 && (
        <Card className="bg-card border-border p-4">
          <h3 className="font-semibold text-foreground mb-4">Cumulative {numericColumns[0]}</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={cumulativeTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="name" tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
              <YAxis tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "0.5rem",
                }}
                labelStyle={{ color: "var(--color-foreground)" }}
              />
              <Area
                type="monotone"
                dataKey="cumulative"
                stroke="var(--color-chart-2)"
                fill="var(--color-chart-2)"
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Scatter Plot for Correlation */}
      {scatterData.length > 0 && numericColumns.length >= 2 && (
        <Card className="bg-card border-border p-4">
          <h3 className="font-semibold text-foreground mb-4">
            Correlation: {numericColumns[0]} vs {numericColumns[1]}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="x" type="number" tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
              <YAxis type="number" tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "0.5rem",
                }}
              />
              <Scatter name="Data Points" data={scatterData} fill="var(--color-chart-1)" />
            </ScatterChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  )
}
