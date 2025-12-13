# Architecture Abstraction Guide

This document describes the abstraction layers created to make the Sales Performance Dashboard highly reusable and configurable.

## Overview

The application has been abstracted into configuration-driven components and utilities that separate **business logic** from **presentation**. This allows you to:

- Create new dashboards by just changing configuration files
- Add new KPIs, filters, or charts without modifying components
- Reuse components across different data domains
- Deploy the same codebase for different sales scenarios

## Architecture Layers

### Layer 1: Configuration (`lib/config/`)

Configuration files define what your dashboard should contain, without any UI logic.

#### `kpi-config.ts`
Defines all Key Performance Indicators in a declarative format.

```typescript
// Add a new KPI
{
  id: "custom-metric",
  label: "Custom Metric",
  icon: MyIcon,
  format: "currency",
  calculate: (data) => {
    // Your calculation logic
    return value
  }
}
```

**Features:**
- Icon support (Lucide icons)
- Multiple format types: `number`, `percentage`, `currency`, `text`
- Custom calculation functions
- Fully typed with TypeScript

#### `filter-config.ts`
Defines all available filters and their behavior.

```typescript
{
  key: "myFilter",
  label: "My Filter",
  type: "multi-select" | "numeric-range" | "search",
  hierarchyLevel?: 0,  // For cascading filters
  dependsOn?: ["department"], // Dependencies
}
```

**Features:**
- Hierarchical filter support (department → L2 → L3 cascading)
- Three filter types: multi-select, numeric range, search
- Filter grouping into sections
- Dependencies for conditional filtering

#### `chart-config.ts`
Defines all available charts and their data preparation.

```typescript
{
  id: "my-chart",
  label: "My Chart",
  type: "bar" | "line" | "area",
  prepareData: (data) => {
    // Transform raw data into chart format
    return chartData
  },
  limit?: 10, // Limit results
}
```

**Features:**
- Automatic data sampling for large datasets
- Chart type support: bar, line, area
- Custom data aggregation per chart
- Consistent color scheme

### Layer 2: Utilities (`lib/`)

Reusable functions for common data operations.

#### `aggregation.ts`
Common data aggregation patterns:
- `groupAndSum()` - Group by field and sum values
- `groupByHierarchy()` - Multi-level grouping
- `addDerivedMetrics()` - Calculate diff, growth %
- `sortBy()` - Sort by field
- `calculateStats()` - Min, max, avg, median
- `createPivotTable()` - Pivot data for crosstab analysis

#### `filter-utils.ts`
Reusable filter logic:
- `applyFilter()` - Apply single filter
- `applyFilters()` - Apply multiple filters
- `getUniqueValues()` - Get field options
- `getHierarchicalUniqueValues()` - Get filtered options based on dependencies
- `isValidFilterValue()` - Validate filter input

### Layer 3: Generic Components (`components/`)

Reusable UI components that consume configuration.

#### `generic-kpi-cards.tsx`
Displays KPI cards based on configuration.

```tsx
<GenericKPICards
  data={filteredData}
  config={defaultSalesKPIConfig}
  layout={["sales2024", "sales2025", "yoyGrowth"]} // Customize order
/>
```

#### `generic-filter-panel.tsx`
Renders filter UI based on configuration.

```tsx
<GenericFilterPanel
  data={data}
  config={defaultSalesFilterConfig}
  filters={activeFilters}
  onFiltersChange={setActiveFilters}
  hierarchyFields={["department", "l2", "l3"]} // Define hierarchy
/>
```

#### `generic-chart.tsx`
Renders individual chart based on configuration.

```tsx
<GenericChart
  data={filteredData}
  config={defaultSalesChartConfig}
  chartId="brand-comparison"
/>
```

## How to Extend

### Adding a New KPI

1. Edit `lib/config/kpi-config.ts`:

```typescript
export const defaultSalesKPIConfig: KPIConfig = {
  kpis: [
    // ... existing KPIs
    {
      id: "my-new-kpi",
      label: "My New KPI",
      icon: MyLucideIcon,
      format: "currency",
      calculate: (data) => {
        const result = data.reduce(/* your logic */)
        return formatCurrency(result)
      },
    },
  ],
  defaultLayout: ["sales2024", ..., "my-new-kpi"], // Add to layout
}
```

2. Use in component:

```tsx
<GenericKPICards data={filteredData} config={defaultSalesKPIConfig} />
```

### Adding a New Filter

1. Edit `lib/config/filter-config.ts`:

```typescript
{
  key: "myNewFilter",
  label: "My New Filter",
  type: "multi-select",
  description: "Filter by something",
  // hierarchyLevel: 1, // if hierarchical
  // dependsOn: ["department"], // if dependent
}
```

2. Add to section:

```typescript
{
  name: "My Section",
  fields: ["myNewFilter"],
  defaultExpanded: true,
}
```

3. Filter logic is automatic via `filter-utils.ts`

### Adding a New Chart

1. Edit `lib/config/chart-config.ts`:

```typescript
{
  id: "my-chart",
  label: "My Chart",
  description: "Chart description",
  type: "bar",
  dataKey: "sales",
  prepareData: (data) => {
    // Group and transform data
    const grouped = {}
    data.forEach(row => {
      // your aggregation logic
    })
    return Object.entries(grouped).map(([name, vals]) => ({
      name,
      value1: vals.val1,
      value2: vals.val2,
    }))
  },
  limit: 10, // Show top 10
}
```

2. Update default charts:

```typescript
defaultCharts: ["brand-comparison", "my-chart", ...],
```

3. Use in dashboard:

```tsx
<GenericChart data={filteredData} config={defaultSalesChartConfig} chartId="my-chart" />
```

## Creating a New Dashboard

To create a completely different dashboard (e.g., for inventory, marketing, etc.):

1. Create new config files in `lib/config/`:
   - `inventory-kpi-config.ts`
   - `inventory-filter-config.ts`
   - `inventory-chart-config.ts`

2. Create a new view component:

```tsx
// components/inventory-view.tsx
import { GenericKPICards } from "@/components/generic-kpi-cards"
import { GenericFilterPanel } from "@/components/generic-filter-panel"
import { GenericChart } from "@/components/generic-chart"
import { inventoryKPIConfig } from "@/lib/config/inventory-kpi-config"
import { inventoryFilterConfig } from "@/lib/config/inventory-filter-config"
import { inventoryChartConfig } from "@/lib/config/inventory-chart-config"

export default function InventoryView({ data, columns, onNewUpload }) {
  const [filters, setFilters] = useState({})
  const filteredData = useMemo(() => applyFilters(data, filters), [data, filters])

  return (
    <div className="space-y-8">
      <GenericKPICards data={filteredData} config={inventoryKPIConfig} />
      <GenericFilterPanel
        data={data}
        config={inventoryFilterConfig}
        filters={filters}
        onFiltersChange={setFilters}
      />
      <GenericChart data={filteredData} config={inventoryChartConfig} chartId="inventory-levels" />
    </div>
  )
}
```

3. Use in `app/page.tsx`:

```tsx
import { InventoryView } from "@/components/inventory-view"

// Route based on dataset or user selection
```

## Configuration Best Practices

### 1. Keep Calculations Pure
Calculations in configs should have no side effects:

```typescript
// ✅ Good
calculate: (data) => data.reduce((sum, row) => sum + row.value, 0)

// ❌ Bad
calculate: (data) => {
  database.log(data) // Side effect
  return data.length
}
```

### 2. Use Consistent Data Shapes
Ensure your data transformations return consistent structures:

```typescript
// ✅ Good - consistent shape
prepareData: (data) => data.map(row => ({
  name: row.brand,
  sales24: row.sales2024,
  sales25: row.sales2025,
}))

// ❌ Bad - inconsistent shape
prepareData: (data) => data.map(row => ({
  ...row,
  sales24: row.sales2024, // Sometimes missing
}))
```

### 3. Handle Empty Data
Always handle edge cases:

```typescript
// ✅ Good
calculate: (data) => {
  if (data.length === 0) return 0
  return data.reduce(...)
}

// ❌ Bad
calculate: (data) => data.reduce(...) // Crashes on empty
```

### 4. Optimize Large Datasets
Use sampling for charts with large data:

```typescript
prepareData: (data) => {
  const sampled = sampleDataForCharts(data, 5000)
  return sampled.map(...)
}
```

### 5. Type Your Configurations
Always provide full types:

```typescript
// ✅ Good
const config: KPIConfig = { ... }

// ❌ Bad
const config = { ... } // Inferred type
```

## Performance Considerations

1. **Memoization**: All generic components use `useMemo` for calculations
2. **Data Sampling**: Charts automatically sample large datasets
3. **Lazy Filtering**: Hierarchical filters only compute options based on current selections
4. **Caching**: Unique value caches are regenerated only when data changes

## Migration Path

To migrate existing sales components to use generic ones:

1. Keep old components unchanged (for now)
2. Create new view using generic components
3. Route to new view based on user preference or feature flag
4. Gradually deprecate old components
5. Keep old configs for reference in `lib/config/archived/`

## Directory Structure

```
lib/
  config/
    kpi-config.ts           # KPI definitions
    filter-config.ts        # Filter definitions
    chart-config.ts         # Chart definitions
  aggregation.ts            # Data grouping utilities
  filter-utils.ts           # Filter logic
  csv-parser.ts             # Existing CSV parser

components/
  generic-kpi-cards.tsx     # Generic KPI card renderer
  generic-filter-panel.tsx  # Generic filter renderer
  generic-chart.tsx         # Generic chart renderer
  sales-data-view.tsx       # Existing view (can be refactored)
  # ... other components
```

## Example: Adding Marketing Metrics Dashboard

```typescript
// lib/config/marketing-kpi-config.ts
export const marketingKPIConfig: KPIConfig = {
  kpis: [
    {
      id: "impressions",
      label: "Total Impressions",
      icon: Eye,
      format: "number",
      calculate: (data) => {
        const total = data.reduce((sum, row) => sum + (row.impressions || 0), 0)
        return formatNumber(total)
      },
    },
    {
      id: "conversion_rate",
      label: "Conversion Rate",
      icon: TrendingUp,
      format: "percentage",
      calculate: (data) => {
        const conversions = data.reduce((sum, row) => sum + (row.conversions || 0), 0)
        const impressions = data.reduce((sum, row) => sum + (row.impressions || 0), 0)
        return impressions > 0 ? (conversions / impressions) * 100 : 0
      },
    },
    // ... more KPIs
  ],
  defaultLayout: ["impressions", "conversion_rate", ...],
}

// Use in component
<GenericKPICards data={filteredData} config={marketingKPIConfig} />
```

This architecture makes it trivial to create new dashboards by just configuring what metrics and filters you want to show, without touching component code.
