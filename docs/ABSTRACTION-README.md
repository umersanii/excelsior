# Dashboard Abstraction Layer

Complete abstraction of the Excelsior Sales Dashboard into reusable, configuration-driven components.

## Quick Start

### Using the Existing Sales Dashboard with Generic Components

```tsx
import { GenericKPICards } from "@/components/generic-kpi-cards"
import { GenericFilterPanel } from "@/components/generic-filter-panel"
import { GenericChart } from "@/components/generic-chart"
import { defaultSalesKPIConfig } from "@/lib/config/kpi-config"
import { defaultSalesFilterConfig } from "@/lib/config/filter-config"
import { defaultSalesChartConfig } from "@/lib/config/chart-config"

export default function Dashboard({ data }) {
  const [filters, setFilters] = useState({})
  const filteredData = useMemo(() => applyFilters(data, filters), [data, filters])

  return (
    <>
      <GenericKPICards data={filteredData} config={defaultSalesKPIConfig} />
      <GenericFilterPanel data={data} config={defaultSalesFilterConfig} filters={filters} onFiltersChange={setFilters} />
      <GenericChart data={filteredData} config={defaultSalesChartConfig} chartId="brand-comparison" />
    </>
  )
}
```

## What Was Abstracted

### Before (Hardcoded)
- KPIs defined in component state with hardcoded calculations
- Filters manually created for each component
- Charts with specific data transformations built-in
- Difficult to add new metrics, filters, or visualizations
- Copy-paste code for different dashboards

### After (Configuration-Driven)
- KPIs defined declaratively in `kpi-config.ts`
- Filters configured in `filter-config.ts` with hierarchical support
- Charts defined in `chart-config.ts` with data preparation functions
- Add new KPIs/filters/charts by editing config files only
- Reuse same components across all dashboards

## New Architecture

### Configuration Layer
```
lib/config/
├── kpi-config.ts          # KPI definitions (metrics, icons, calculations)
├── filter-config.ts       # Filter definitions (fields, hierarchy, sections)
├── chart-config.ts        # Chart definitions (type, data prep, styling)
└── TEMPLATE-domain-config.ts  # Template for new domains
```

### Utility Layer
```
lib/
├── aggregation.ts         # Reusable grouping: groupAndSum, groupByHierarchy, etc.
├── filter-utils.ts        # Reusable filtering: applyFilters, getUniqueValues, etc.
└── csv-parser.ts          # Existing parser (unchanged)
```

### Component Layer
```
components/
├── generic-kpi-cards.tsx      # Renders KPI cards from config
├── generic-filter-panel.tsx   # Renders filters from config
├── generic-chart.tsx          # Renders charts from config
└── abstracted-sales-data-view.tsx  # Example refactored view
```

## Common Tasks

### Add a New KPI

Edit `lib/config/kpi-config.ts`:

```typescript
{
  id: "my-metric",
  label: "My Metric",
  icon: TrendingUp,
  format: "currency",
  calculate: (data) => {
    const value = data.reduce((sum, row) => sum + (row.myField || 0), 0)
    return formatCurrency(value)
  }
}
```

### Add a New Filter

Edit `lib/config/filter-config.ts`:

```typescript
{
  key: "myFilter",
  label: "My Filter",
  type: "multi-select",
  description: "Filter description"
}
```

### Add a New Chart

Edit `lib/config/chart-config.ts`:

```typescript
{
  id: "my-chart",
  label: "My Chart",
  type: "bar",
  prepareData: (data) => {
    // Transform raw data to chart format
    return [...] // Array of { name, value1, value2, ... }
  }
}
```

### Create a New Dashboard

1. Copy `lib/config/TEMPLATE-domain-config.ts` → `lib/config/my-domain-config.ts`
2. Fill in your KPIs, filters, and charts
3. Create `components/my-domain-view.tsx` using generic components
4. Route to your view in `app/page.tsx`

## Key Features

### ✅ Configuration-Driven
- All UI content defined in config files
- No component logic changes needed
- Type-safe with TypeScript

### ✅ Reusable Components
- `GenericKPICards` works with any KPI config
- `GenericFilterPanel` works with any filter config
- `GenericChart` works with any chart config

### ✅ Utility Functions
- `groupAndSum()` - Group data by field
- `applyFilters()` - Apply multiple filters
- `getUniqueValues()` - Get filter options
- `calculateStats()` - Statistics on numeric fields
- `createPivotTable()` - Pivot data

### ✅ Hierarchical Filters
- Support for cascading filters (department → L2 → L3)
- Automatic dependency management
- Smart option filtering based on parent selections

### ✅ Multiple Chart Types
- Bar charts
- Line charts
- Area charts
- With automatic data sampling for large datasets

### ✅ Performance Optimized
- All calculations memoized
- Data sampled for large charts
- Lazy filter option loading
- Efficient unique value caching

## File Locations

### Existing (Unchanged)
- `lib/csv-parser.ts` - CSV/Excel parsing
- `components/sales-data-table.tsx` - Data table component
- `components/data-upload.tsx` - File upload handling
- `components/export-panel.tsx` - Data export

### New Abstraction
- `lib/config/kpi-config.ts` - KPI definitions
- `lib/config/filter-config.ts` - Filter definitions
- `lib/config/chart-config.ts` - Chart definitions
- `lib/aggregation.ts` - Aggregation utilities
- `lib/filter-utils.ts` - Filter utilities
- `components/generic-kpi-cards.tsx` - Generic KPI renderer
- `components/generic-filter-panel.tsx` - Generic filter renderer
- `components/generic-chart.tsx` - Generic chart renderer
- `components/abstracted-sales-data-view.tsx` - Refactored example view
- `docs/abstraction-guide.md` - Detailed documentation

## Migration Strategy

1. **Phase 1**: New abstractions added (current state)
2. **Phase 2**: Create alternative view using generic components
3. **Phase 3**: Feature flag to switch between old/new
4. **Phase 4**: Route based on user preference
5. **Phase 5**: Deprecate old components gradually

Old components can remain unchanged until fully replaced.

## Examples

### Creating Sales Dashboard
```tsx
<GenericKPICards data={filtered} config={defaultSalesKPIConfig} />
<GenericFilterPanel data={data} config={defaultSalesFilterConfig} {...} />
<GenericChart data={filtered} config={defaultSalesChartConfig} chartId="brand-comparison" />
```

### Creating Inventory Dashboard
```tsx
<GenericKPICards data={filtered} config={inventoryKPIConfig} />
<GenericFilterPanel data={data} config={inventoryFilterConfig} {...} />
<GenericChart data={filtered} config={inventoryChartConfig} chartId="stock-levels" />
```

### Creating Marketing Dashboard
```tsx
<GenericKPICards data={filtered} config={marketingKPIConfig} />
<GenericFilterPanel data={data} config={marketingFilterConfig} {...} />
<GenericChart data={filtered} config={marketingChartConfig} chartId="campaign-performance" />
```

Same components, different configs. That's the power of abstraction!

## Type Safety

All configs are fully typed:

```typescript
// ✅ TypeScript will catch errors
const config: KPIConfig = {
  kpis: [{
    id: "sales",
    label: "Sales",
    icon: ShoppingCart,
    format: "currency", // Type-safe: must be number|currency|percentage|text
    calculate: (data) => 0 // Type-safe: return type matches format
  }],
  defaultLayout: ["sales"] // Type-safe: must match KPI IDs
}
```

## Performance

- **Memoization**: All components use useMemo for calculations
- **Data Sampling**: Charts sample large datasets (>5000 rows)
- **Lazy Loading**: Filter options only computed on demand
- **Efficient Filtering**: Single pass through data
- **Caching**: Unique value caches refresh only on data change

## Next Steps

1. Review `docs/abstraction-guide.md` for detailed architecture
2. Check `lib/config/TEMPLATE-domain-config.ts` for domain template
3. See `components/abstracted-sales-data-view.tsx` for refactored example
4. Start creating new dashboards by copying the template config
5. Use generic components in your views

## Support

- For detailed architecture: See `docs/abstraction-guide.md`
- For domain template: See `lib/config/TEMPLATE-domain-config.ts`
- For working example: See `components/abstracted-sales-data-view.tsx`
- For utilities: See `lib/aggregation.ts` and `lib/filter-utils.ts`

---

**Goal**: Enable creating new dashboards in minutes, not hours. Just configure, don't code!
