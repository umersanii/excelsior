"use client"

import { useMemo } from "react"
import { Card } from "@/components/ui/card"
import { KPIDefinition, KPIConfig } from "@/lib/config/kpi-config"
import { TrendingDown } from "lucide-react"

interface GenericKPICardsProps {
  data: any[]
  config: KPIConfig
  layout?: string[] // Array of KPI IDs to display
}

export default function GenericKPICards({
  data,
  config,
  layout = config.defaultLayout,
}: GenericKPICardsProps) {
  // Calculate all KPIs
  const kpiValues = useMemo(() => {
    const results: Record<string, number | string> = {}
    config.kpis.forEach((kpi) => {
      results[kpi.id] = kpi.calculate(data)
    })
    return results
  }, [data, config.kpis])

  const renderStatCard = (kpiId: string) => {
    const kpi = config.kpis.find((k) => k.id === kpiId)
    if (!kpi) return null

    const value = kpiValues[kpiId]
    const isNegative = typeof value === "number" && value < 0
    const Icon = kpi.icon
    const isGrowthMetric = kpiId === "yoyGrowth"
    const showTrend = isGrowthMetric && typeof value === "number" && value < 0

    return (
      <Card
        key={kpiId}
        className="relative overflow-hidden border border-card bg-card/50 backdrop-blur-xl hover:border-accent/50 transition-colors"
      >
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
                {kpi.label}
              </p>
              <p className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
                {value}
              </p>
            </div>
            <div className={`p-2 rounded-lg bg-muted/50 text-foreground`}>
              {showTrend ? (
                <TrendingDown className="w-5 h-5 text-red-500" />
              ) : (
                <Icon className="w-5 h-5" />
              )}
            </div>
          </div>

          {kpi.description && (
            <p className="text-xs text-muted-foreground">{kpi.description}</p>
          )}
        </div>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {layout.map((kpiId) => renderStatCard(kpiId))}
    </div>
  )
}
