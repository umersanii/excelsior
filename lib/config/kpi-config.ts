/**
 * KPI Configuration - Defines all KPIs in a declarative format
 * This allows easy addition of new KPIs without modifying component code
 */

import { LucideIcon, ShoppingCart, TrendingUp, TrendingDown, Package, Barcode, Code } from "lucide-react"

export interface KPIDefinition {
  id: string
  label: string
  icon: LucideIcon
  format: "number" | "percentage" | "currency" | "text"
  description?: string
  color?: string
  calculate: (data: any[]) => number | string
}

export interface KPIConfig {
  kpis: KPIDefinition[]
  defaultLayout: string[] // Order of KPIs to display
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

const formatPercentage = (value: number) => {
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`
}

const formatNumber = (value: number) => {
  return value.toLocaleString("en-US", { maximumFractionDigits: 0 })
}

/**
 * Default Sales KPI Configuration
 */
export const defaultSalesKPIConfig: KPIConfig = {
  kpis: [
    {
      id: "sales2024",
      label: "Total Sales 2024",
      icon: ShoppingCart,
      format: "currency",
      description: "Total sales value for 2024",
      calculate: (data) => {
        const value = data.reduce((sum, row) => sum + (row.sales2024 || 0), 0)
        return formatCurrency(value)
      },
    },
    {
      id: "sales2025",
      label: "Total Sales 2025",
      icon: ShoppingCart,
      format: "currency",
      description: "Total sales value for 2025",
      calculate: (data) => {
        const value = data.reduce((sum, row) => sum + (row.sales2025 || 0), 0)
        return formatCurrency(value)
      },
    },
    {
      id: "yoyGrowth",
      label: "YoY Growth %",
      icon: TrendingUp,
      format: "percentage",
      description: "Year-over-year growth percentage",
      calculate: (data) => {
        if (data.length === 0) return 0
        const sales2024 = data.reduce((sum, row) => sum + (row.sales2024 || 0), 0)
        const sales2025 = data.reduce((sum, row) => sum + (row.sales2025 || 0), 0)
        const growth = sales2024 > 0 ? ((sales2025 - sales2024) / sales2024) * 100 : 0
        return growth
      },
    },
    {
      id: "totalDifference",
      label: "Total Difference",
      icon: TrendingUp,
      format: "currency",
      description: "Absolute difference in sales",
      calculate: (data) => {
        const sales2024 = data.reduce((sum, row) => sum + (row.sales2024 || 0), 0)
        const sales2025 = data.reduce((sum, row) => sum + (row.sales2025 || 0), 0)
        return formatCurrency(sales2025 - sales2024)
      },
    },
    {
      id: "topBrand",
      label: "Top Brand",
      icon: Package,
      format: "text",
      description: "Top performing brand by 2025 sales",
      calculate: (data) => {
        const brandSales: Record<string, number> = {}
        data.forEach((row) => {
          const brand = row.brand || "Unknown"
          const sales = row.sales2025 || 0
          brandSales[brand] = (brandSales[brand] || 0) + sales
        })
        return Object.entries(brandSales).sort(([, a], [, b]) => b - a)[0]?.[0] || "N/A"
      },
    },
    {
      id: "barcodes",
      label: "Barcodes",
      icon: Barcode,
      format: "number",
      description: "Unique barcode count",
      calculate: (data) => {
        const count = new Set(data.map((row) => row.barcode).filter(Boolean)).size
        return formatNumber(count)
      },
    },
    {
      id: "sapCodes",
      label: "SAP Codes",
      icon: Code,
      format: "number",
      description: "Unique SAP code count",
      calculate: (data) => {
        const count = new Set(data.map((row) => row.sapCode).filter(Boolean)).size
        return formatNumber(count)
      },
    },
  ],
  defaultLayout: ["sales2024", "sales2025", "yoyGrowth", "totalDifference", "topBrand", "barcodes", "sapCodes"],
}

/**
 * Get KPI definition by ID
 */
export function getKPIById(config: KPIConfig, id: string): KPIDefinition | undefined {
  return config.kpis.find((kpi) => kpi.id === id)
}

/**
 * Calculate all KPIs for given data
 */
export function calculateAllKPIs(
  config: KPIConfig,
  data: any[]
): Record<string, number | string> {
  const results: Record<string, number | string> = {}
  config.kpis.forEach((kpi) => {
    results[kpi.id] = kpi.calculate(data)
  })
  return results
}
