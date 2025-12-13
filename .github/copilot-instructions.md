# Excel-sior — Sales Performance Dashboard

## Communication Guidelines
1. **Keep responses short and concise** — avoid lengthy explanations unless asked
2. **Ask questions if requirements are unclear** before implementing
3. **Only update documentation** in `docs/` folder and root `Readme.md`

## Project Overview
Sales analytics dashboard comparing 2024 vs 2025 performance across brands, outlets, vendors, and SKUs. Supports CSV/Excel upload with custom pivot table parser.

**Tech Stack:** Next.js 16 (App Router) • React 19 • TypeScript • Tailwind CSS 4 • shadcn/ui • Recharts • pnpm

## Critical Architecture Patterns

### Data Flow (3-Layer Pattern)
```
app/page.tsx → components/dashboard.tsx → components/data-view.tsx → Sales Components
     ↓                    ↓                         ↓
 Auth Gate          Upload Handler         Auto-detect Sales Data
```

**Key: `data-view.tsx` routes to `SalesDataView` when detecting `sales2024`, `sales2025`, `sapCode` columns**

### State Management Pattern
Every component uses this exact pattern:
```tsx
const [filters, setFilters] = useState<Record<string, any>>({})
const filteredData = useMemo(() => {
  return data.filter(row =>
    Object.entries(filters).every(([key, value]) => /* filter logic */)
  )
}, [data, filters])
```
**Always wrap expensive calculations in `useMemo` with proper dependencies**

### Custom CSV Parser (`lib/csv-parser.ts`)
Handles **pivot table format** where outlets are column headers:
- First 17 columns: Product metadata (SAP, Brand, Vendor, etc.)
- Remaining columns: 4 metrics per outlet (Sales 2024, Sales 2025, Diff, Diff %)
- **Normalizes into flat rows** with `SalesDataRow` interface
- Proper CSV line parsing handles multiline quoted headers (e.g., from Excel exports)
- Fallback parsers ensure compatibility with multiple CSV formats

**Supported Formats:**
1. **Pivot Table** (Template-Sample.csv) — Outlets as column headers, 1 product row × N outlets → N normalized rows
2. **Flat Format** (Big.csv, Big_small.csv) — Standard columns, 1 row per product
3. **Simple CSV** — Fallback for any valid CSV format

**Important:** See `parseSalesPivotCSV()` before modifying upload logic. The parser automatically detects format and uses proper CSV line splitting to handle multiline fields.

### Filter Hierarchy Pattern
Department-driven cascade filtering in `sales-filter-panel.tsx`:
```
department → l2 → l3 → l4 → l5 → l6
```
Each level filters options for the next based on previous selections. See `getHierarchicalValues()`.

### Component Composition
```
sales-data-view.tsx (layout orchestrator)
├── sales-filter-panel.tsx (sidebar, hierarchical filters)
├── sales-kpi-cards.tsx (aggregated metrics)
├── sales-comparison-charts.tsx (recharts visualizations)
├── sales-data-table.tsx (sortable table)
└── export-panel.tsx (CSV/PDF/JSON export via jsPDF)
```

## Development Commands
```bash
pnpm dev          # Start dev server (Next.js 16)
pnpm build        # Production build
pnpm lint         # ESLint check
```

## TypeScript Conventions
- **Absolute imports:** `@/components/*`, `@/lib/*`
- **Type all props:** Use `interface ComponentProps` pattern
- **Main data type:** `SalesDataRow` in `lib/csv-parser.ts`
- **Strict mode enabled** — no implicit `any`

## Styling Standards
- **Tailwind 4** with `@tailwindcss/postcss`
- **Theme variables:** Use semantic tokens (`foreground`, `muted`, `accent`, etc.)
- **Responsive:** `md:` breakpoint for desktop/tablet split
- **Glass morphism pattern:** `bg-card/50 backdrop-blur-xl` for headers

## Key Files to Reference
- `lib/csv-parser.ts` — Pivot table parsing logic
- `components/sales-data-view.tsx` — Main dashboard layout
- `components/sales-filter-panel.tsx` — Hierarchical filter implementation
- `app/page.tsx` — Simple auth gate (username/password only)

## Common Tasks

### Adding New Filter Type
1. Add state in `sales-filter-panel.tsx` (see `expandedSections` pattern)
2. Update filter logic in `sales-data-view.tsx` `useMemo`
3. Handle `_range` suffix for numeric ranges

### Adding New Chart
1. Create aggregation in `useMemo` (see `sales-comparison-charts.tsx`)
2. Use Recharts components: `<ResponsiveContainer>` → `<BarChart>` → `<Bar>`, etc.
3. Apply consistent color scheme: `#3b82f6` (2024), `#10b981` (2025)

### Modifying CSV Upload
1. Check `data-upload.tsx` `handleFile()` method
2. Update `parseSalesPivotCSV()` for structure changes
3. Test with `sample_data/Template -Sample.csv`

## Data Schema (Normalized Output)
From `SalesDataRow` interface:
- **Product:** sapCode, description, brand, baseUOM, packSize, promotionSKU
- **Hierarchy:** department, l2-l6 (6 classification levels)
- **Vendor:** regularVendor, consignment
- **Outlet:** outletCode, outletName
- **Metrics:** sales2024, sales2025, difference, differencePercent, performance

## Performance Optimization
- **All data operations use `useMemo`** to prevent re-renders
- **Filters compute once** per data/filter change
- **Charts slice to top N** (e.g., `.slice(0, 10)`) before rendering
- **Export operations** show loading state (`setIsExporting(true)`)

## Export Functionality
Supports 3 formats via `export-panel.tsx`:
- **CSV:** Escaped commas/quotes, uses current date in filename
- **PDF:** jsPDF + autotable, includes all columns
- **JSON:** Stringified array of objects

---
**Note:** This is a client-side only app ("use client" everywhere). No server components or API routes.
