"use client"

import { useMemo } from "react"
import { Card } from "@/components/ui/card"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { ChartConfig, ChartDataConfig, sampleDataForCharts } from "@/lib/config/chart-config"

interface GenericChartProps {
  data: any[]
  config: ChartConfig
  chartId: string
}

export default function GenericChart({ data, config, chartId }: GenericChartProps) {
  const chartConfig = config.charts.find((c) => c.id === chartId)

  if (!chartConfig) {
    return (
      <Card className="border border-card bg-card/50 p-6">
        <p className="text-muted-foreground">Chart configuration not found</p>
      </Card>
    )
  }

  const chartData = useMemo(() => {
    const sampled = sampleDataForCharts(data)
    return chartConfig.prepareData(sampled)
  }, [data, chartConfig])

  if (chartData.length === 0) {
    return (
      <Card className="border border-card bg-card/50 p-6">
        <p className="text-muted-foreground">No data available for this chart</p>
      </Card>
    )
  }

  const renderChart = () => {
    const commonProps = {
      width: "100%",
      height: 300,
      margin: { top: 5, right: 30, left: 0, bottom: 5 },
    }

    switch (chartConfig.type) {
      case "bar":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value) => {
                  if (typeof value === "number") {
                    return `$${(value / 1000).toFixed(1)}K`
                  }
                  return value
                }}
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: `1px solid var(--color-border)`,
                }}
              />
              <Legend />
              {Object.keys(chartData[0])
                .filter((key) => key !== "name")
                .map((key) => (
                  <Bar
                    key={key}
                    dataKey={key}
                    fill={key === "2024" ? config.colors.primary : config.colors.secondary}
                    radius={[8, 8, 0, 0]}
                  />
                ))}
            </BarChart>
          </ResponsiveContainer>
        )

      case "line":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: `1px solid var(--color-border)`,
                }}
              />
              <Legend />
              {Object.keys(chartData[0])
                .filter((key) => key !== "name")
                .map((key) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    stroke={key === "2024" ? config.colors.primary : config.colors.secondary}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
            </LineChart>
          </ResponsiveContainer>
        )

      case "area":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: `1px solid var(--color-border)`,
                }}
              />
              <Legend />
              {Object.keys(chartData[0])
                .filter((key) => key !== "name")
                .map((key) => (
                  <Area
                    key={key}
                    type="monotone"
                    dataKey={key}
                    fill={key === "2024" ? config.colors.primary : config.colors.secondary}
                    stroke={key === "2024" ? config.colors.primary : config.colors.secondary}
                    fillOpacity={0.6}
                  />
                ))}
            </AreaChart>
          </ResponsiveContainer>
        )

      default:
        return null
    }
  }

  return (
    <Card className="border border-card bg-card/50 backdrop-blur-xl p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">{chartConfig.label}</h3>
        {chartConfig.description && (
          <p className="text-sm text-muted-foreground mt-1">{chartConfig.description}</p>
        )}
      </div>
      {renderChart()}
    </Card>
  )
}
