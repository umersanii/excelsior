/**
 * TEMPLATE: Creating a New Dashboard Domain
 * 
 * This file shows how to create a completely new dashboard for a different domain
 * (e.g., Inventory, Marketing, Customer, etc.) using the abstracted architecture.
 * 
 * Copy this file and customize for your domain.
 */

import { KPIConfig } from "@/lib/config/kpi-config"
import { FilterConfig } from "@/lib/config/filter-config"
import { ChartConfig } from "@/lib/config/chart-config"
import { ShoppingCart, TrendingUp, Package, BarChart3, AlertCircle } from "lucide-react"

// ============================================================================
// STEP 1: Define KPIs for your domain
// ============================================================================

export const myDomainKPIConfig: KPIConfig = {
  kpis: [
    {
      id: "metric-1",
      label: "Primary Metric",
      icon: ShoppingCart,
      format: "currency",
      description: "Your first KPI description",
      calculate: (data) => {
        // Extract and calculate your metric
        const total = data.reduce((sum, row) => sum + (row.field1 || 0), 0)
        // Return formatted value
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          minimumFractionDigits: 0,
        }).format(total)
      },
    },
    {
      id: "metric-2",
      label: "Growth %",
      icon: TrendingUp,
      format: "percentage",
      description: "Year-over-year growth",
      calculate: (data) => {
        if (data.length === 0) return 0
        const current = data.reduce((sum, row) => sum + (row.current || 0), 0)
        const previous = data.reduce((sum, row) => sum + (row.previous || 0), 0)
        return previous > 0 ? ((current - previous) / previous) * 100 : 0
      },
    },
    {
      id: "metric-3",
      label: "Total Items",
      icon: Package,
      format: "number",
      description: "Count of items",
      calculate: (data) => {
        const count = data.length
        return count.toLocaleString()
      },
    },
    // Add more KPIs as needed
  ],
  defaultLayout: ["metric-1", "metric-2", "metric-3"], // Order to display
}

// ============================================================================
// STEP 2: Define Filters for your domain
// ============================================================================

export const myDomainFilterConfig: FilterConfig = {
  fields: [
    {
      key: "category",
      label: "Category",
      type: "multi-select",
      description: "Filter by category",
    },
    {
      key: "status",
      label: "Status",
      type: "multi-select",
      description: "Filter by status",
    },
    {
      key: "region",
      label: "Region",
      type: "multi-select",
      description: "Filter by region",
    },
    {
      key: "dateRange",
      label: "Date Range",
      type: "numeric-range",
      description: "Filter by numeric date range",
    },
    // Add more fields as needed
  ],
  sections: [
    {
      name: "Basic Filters",
      fields: ["category", "status"],
      defaultExpanded: true,
    },
    {
      name: "Location",
      fields: ["region"],
      defaultExpanded: true,
    },
    {
      name: "Advanced",
      fields: ["dateRange"],
      defaultExpanded: false,
    },
  ],
}

// ============================================================================
// STEP 3: Define Charts for your domain
// ============================================================================

export const myDomainChartConfig: ChartConfig = {
  charts: [
    {
      id: "chart-1",
      label: "Metric by Category",
      description: "How metric-1 breaks down by category",
      type: "bar",
      dataKey: "value",
      prepareData: (data) => {
        const grouped: Record<string, number> = {}

        data.forEach((row) => {
          const category = row.category || "Unknown"
          grouped[category] = (grouped[category] || 0) + (row.metric1 || 0)
        })

        return Object.entries(grouped)
          .map(([name, value]) => ({
            name,
            value,
          }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 10)
      },
      limit: 10,
    },
    {
      id: "chart-2",
      label: "Trend Over Time",
      description: "How metrics change over time",
      type: "line",
      dataKey: "value",
      prepareData: (data) => {
        const grouped: Record<string, { value1: number; value2: number }> = {}

        data.forEach((row) => {
          const period = row.period || "Unknown"
          grouped[period] = {
            value1: (grouped[period]?.value1 || 0) + (row.current || 0),
            value2: (grouped[period]?.value2 || 0) + (row.previous || 0),
          }
        })

        return Object.entries(grouped).map(([name, vals]) => ({
          name,
          current: vals.value1,
          previous: vals.value2,
        }))
      },
    },
    {
      id: "chart-3",
      label: "Status Distribution",
      description: "Distribution across different statuses",
      type: "bar",
      dataKey: "count",
      prepareData: (data) => {
        const grouped: Record<string, number> = {}

        data.forEach((row) => {
          const status = row.status || "Unknown"
          grouped[status] = (grouped[status] || 0) + 1
        })

        return Object.entries(grouped).map(([name, count]) => ({
          name,
          count,
        }))
      },
    },
  ],
  defaultCharts: ["chart-1", "chart-2"], // Which charts to show by default
  colors: {
    primary: "#3b82f6",     // Blue
    secondary: "#10b981",   // Green
    positive: "#10b981",    // Green
    negative: "#ef4444",    // Red
  },
}

// ============================================================================
// STEP 4: Create your view component
// ============================================================================

// SEE EXAMPLE FILE: components/abstracted-sales-data-view.tsx
// That file shows exactly how to create your domain view using generic components

// ============================================================================
// USAGE GUIDE
// ============================================================================

/*
1. Fill in your domain's KPIs, filters, and charts above
2. Create the view component (uncomment STEP 4 and customize)
3. Export the configs in your lib/config/index.ts:

   export { myDomainKPIConfig, myDomainFilterConfig, myDomainChartConfig } from "./my-domain-config"

4. Route to your view in app/page.tsx or dashboard:

   import MyDomainView from "@/components/my-domain-view"

   // Route based on user selection or feature flags
   if (userDomain === "my-domain") {
     return <MyDomainView data={data} columns={columns} onNewUpload={onNewUpload} />
   }

5. That's it! Your dashboard is fully functional with:
   - Dynamic KPI cards
   - Configurable filters
   - Multiple chart types
   - Responsive design
   - Built-in data export
   - All without writing custom component logic

Key principles:
- Keep calculations pure (no side effects)
- Handle empty data gracefully
- Use consistent data shapes
- Optimize for large datasets
- Type your configurations fully
*/
