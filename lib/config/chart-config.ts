/**
 * Chart Configuration - Defines all available charts and their data sources
 */

import { ReactNode } from "react"

export type ChartType = "line" | "bar" | "area" | "pie"

export interface ChartDataConfig {
  id: string
  label: string
  description?: string
  type: ChartType
  dataKey: string
  color?: string
  // Function to aggregate/prepare data for chart
  prepareData: (data: any[]) => any[]
  // Chart customization
  tooltipFormat?: (value: any) => string
  limit?: number // Limit results to top N items
}

export interface ChartConfig {
  charts: ChartDataConfig[]
  defaultCharts: string[] // Chart IDs to display by default
  colors: {
    primary: string
    secondary: string
    positive: string
    negative: string
  }
}

/**
 * Default Sales Chart Configuration
 */
export const defaultSalesChartConfig: ChartConfig = {
  charts: [
    {
      id: "brand-comparison",
      label: "Brand Comparison",
      description: "Sales comparison by brand for 2024 vs 2025",
      type: "bar",
      dataKey: "sales",
      prepareData: (data) => {
        const grouped: Record<string, { sales24: number; sales25: number; diff: number; diffPct: number }> = {}

        data.forEach((row) => {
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
      },
      limit: 8,
    },
    {
      id: "vendor-performance",
      label: "Vendor Performance",
      description: "Sales by vendor",
      type: "bar",
      dataKey: "sales",
      prepareData: (data) => {
        const grouped: Record<string, { sales24: number; sales25: number }> = {}

        data.forEach((row) => {
          const vendor = row.regularVendor || "Unknown"
          grouped[vendor] = {
            sales24: (grouped[vendor]?.sales24 || 0) + (row.sales2024 || 0),
            sales25: (grouped[vendor]?.sales25 || 0) + (row.sales2025 || 0),
          }
        })

        return Object.entries(grouped)
          .map(([vendor, vals]) => ({
            name: vendor,
            "2024": vals.sales24,
            "2025": vals.sales25,
          }))
          .sort((a, b) => (b["2025"] as number) - (a["2025"] as number))
          .slice(0, 10)
      },
      limit: 10,
    },
    {
      id: "department-trend",
      label: "Department Trend",
      description: "Sales trend by department",
      type: "bar",
      dataKey: "sales",
      prepareData: (data) => {
        const grouped: Record<string, { sales24: number; sales25: number }> = {}

        data.forEach((row) => {
          const dept = row.department || "Unknown"
          grouped[dept] = {
            sales24: (grouped[dept]?.sales24 || 0) + (row.sales2024 || 0),
            sales25: (grouped[dept]?.sales25 || 0) + (row.sales2025 || 0),
          }
        })

        return Object.entries(grouped)
          .map(([dept, vals]) => ({
            name: dept,
            "2024": vals.sales24,
            "2025": vals.sales25,
          }))
          .sort((a, b) => (b["2025"] as number) - (a["2025"] as number))
      },
    },
    {
      id: "growth-distribution",
      label: "Growth Distribution",
      description: "Distribution of growth percentages",
      type: "bar",
      dataKey: "percentage",
      prepareData: (data) => {
        // Create growth buckets
        const buckets: Record<string, number> = {
          "< -50%": 0,
          "-50% to -25%": 0,
          "-25% to 0%": 0,
          "0% to 25%": 0,
          "25% to 50%": 0,
          "50% to 100%": 0,
          "> 100%": 0,
        }

        data.forEach((row) => {
          const sales24 = row.sales2024 || 0
          if (sales24 === 0) return

          const growth = ((row.sales2025 - sales24) / sales24) * 100
          if (growth < -50) buckets["< -50%"]++
          else if (growth < -25) buckets["-50% to -25%"]++
          else if (growth < 0) buckets["-25% to 0%"]++
          else if (growth < 25) buckets["0% to 25%"]++
          else if (growth < 50) buckets["25% to 50%"]++
          else if (growth < 100) buckets["50% to 100%"]++
          else buckets["> 100%"]++
        })

        return Object.entries(buckets).map(([range, count]) => ({
          name: range,
          count,
        }))
      },
    },
  ],
  defaultCharts: ["brand-comparison", "vendor-performance", "department-trend"],
  colors: {
    primary: "#3b82f6",
    secondary: "#10b981",
    positive: "#10b981",
    negative: "#ef4444",
  },
}

/**
 * Get chart configuration by ID
 */
export function getChartById(config: ChartConfig, id: string): ChartDataConfig | undefined {
  return config.charts.find((chart) => chart.id === id)
}

/**
 * Get all available charts
 */
export function getAllCharts(config: ChartConfig): ChartDataConfig[] {
  return config.charts
}

/**
 * Sample data for large datasets
 */
export function sampleDataForCharts(data: any[], maxSize: number = 5000): any[] {
  if (data.length <= maxSize) {
    return data
  }
  const sampleRate = Math.ceil(data.length / maxSize)
  return data.filter((_, idx) => idx % sampleRate === 0)
}
