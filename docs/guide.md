# Excel-sior Quick Start Guide

## Getting Started

### Prerequisites
- Node.js 18+ installed
- pnpm package manager

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd excelsior

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

Visit `http://localhost:3000` to access the dashboard.

## Using the Dashboard

### 1. Login
- Enter any username and password (simple auth gate)
- Click "Sign In" to access the dashboard

### 2. Upload Data
- Drag and drop CSV/Excel file or click to browse
- Supports pivot table format (see sample: `sample_data/Template -Sample.csv`)
- **Progress indicator** shows real-time parsing status for large files
- System auto-detects sales data format

**File Size Recommendations:**
- Small files (<1k rows): Instant processing
- Medium files (1k-10k rows): 1-3 seconds with progress bar
- Large files (10k-50k rows): 2-5 seconds with detailed progress
- Very large files (50k+ rows): 5-15 seconds, fully optimized

**Supported Upload Formats:**
- CSV (`.csv`) — Comma-separated values
- Excel (`.xlsx`, `.xls`) — Optimized with dense parsing mode

**Note:** JSON upload support has been removed. Use CSV or Excel formats for data import.

### 3. Filter Data
**Hierarchical Filters:**
- Department → L2 → L3 → L4 → L5 → L6
- Each level filters based on previous selections

**Available Filters:**
- Brand, Vendor (search by name or ID with selectable chips)
- Promotion SKU (Yes/No)
- Performance (Positive/Negative/Neutral)
- Numeric ranges (Sales 2024, Sales 2025, Difference)
- Product search (SAP Code)

**Clear All:** Button sits next to the "Filters" heading in the panel header for quick reset.

### 4. View Analytics
**Dashboard View (single view):**
- KPI cards showing totals, growth %, top brand, barcode count, SAP count
- Charts comparing 2024 vs 2025 performance and rankings
- Sortable data table with current filters applied (no separate tab)
- Column header sorting and virtual scrolling for large datasets

### 5. Export Data
Choose format:
- **📊 CSV:** Comma-separated values with current filters applied (all records)
- **📄 PDF Report:** Professional black & white report with:
  - Excel-sior logo and executive summary
  - KPI cards showing key metrics (Sales 2024/2025, YoY Growth, Active SKUs)
  - Native bar charts (not screenshots) comparing top 8 brands
  - Detailed data table (first 100 entries for optimal size)
  - Clean, print-ready design suitable for presentations

Downloads use format: `excel-sior-report-YYYY-MM-DD.pdf` or `sales-data-YYYY-MM-DD.csv`

**PDF Report Features:**
- Multi-page landscape layout optimized for printing
- Professional typography with clear hierarchy
- Minimalist black & white design (no colors)
- Page numbers and consistent headers/footers
- Limits to 100 records for fast generation and manageable file size

## Export Technologies

**CSV:** Client-side generation with Blob API and proper escaping
**PDF:**
- jsPDF library for document generation
- Embedded logo image (PNG format)
- Native PDF primitives for charts (no screenshots)
- Auto-table plugin for data tables
- Optimized landscape A4 layout

## Branding & Assets

**Logo Files:**
- `public/logo.png` — Main logo (dashboard header, favicon, PDF export)
- `public/logo_tagline.png` — Logo with tagline (login page)

**Theme:** Forced light mode for consistent brand presentation

## Data Format

### Input CSV Structure
Pivot table with outlets as column headers:
```
Columns 1-17: Product metadata (SAP, Brand, Vendor, Department, etc.)
Columns 18+: 4 metrics per outlet
  - Sales 2024
  - Sales 2025
  - Difference
  - Difference %
```

### Normalized Output
System converts to flat structure:
```typescript
{
  sapCode, description, brand, vendor,
  department, l2, l3, l4, l5, l6,
  outletCode, outletName,
  sales2024, sales2025, difference, differencePercent,
  performance: "Positive" | "Negative" | "Neutral"
}
```

## Development

### Key Commands
```bash
pnpm dev          # Start dev server (localhost:3000)
pnpm build        # Production build
pnpm start        # Run production build
pnpm lint         # Run ESLint
```

### Project Structure
```
app/              # Next.js app router pages
components/       # React components
  ├── sales-*     # Sales-specific components
  └── ui/         # shadcn/ui components
lib/              # Utilities and parsers
  └── csv-parser.ts  # Custom pivot table parser
sample_data/      # Example CSV files
```

### Adding New Features

**New Chart:**
1. Add aggregation logic in component with `useMemo`
2. Use Recharts components from `recharts`
3. Follow color scheme: Blue (#3b82f6) for 2024, Green (#10b981) for 2025

**New Filter:**
1. Update `sales-filter-panel.tsx` with filter UI
2. Add filter logic in `sales-data-view.tsx` `filteredData` useMemo
3. Use `_range` suffix for numeric range filters

**Modify CSV Parser:**
1. Edit `lib/csv-parser.ts` → `parseSalesPivotCSV()`
2. Update `SalesDataRow` interface if adding fields
3. Test with sample data before deployment

## Troubleshooting

### Upload Fails
- Check CSV format matches template
- Verify outlet names row contains "YTD Total"
- Try fallback: Simple CSV with headers in first row

### Filters Not Working
- Clear all filters and reapply
- Check hierarchical dependencies (Department must be selected first)
- Verify data contains values for filter column

### Charts Not Displaying
- Check browser console for errors
- Verify data has numeric values for sales columns
- Ensure enough data points after filtering

### Performance Issues with Large Files
**The system is now optimized for large datasets:**
- ✅ Files up to 100k rows load smoothly
- ✅ Progressive loading shows real-time progress
- ✅ Virtual scrolling prevents table lag
- ✅ Charts auto-sample data for 10k+ row datasets
- ✅ Filters are memoized to prevent recalculation lag

**If still experiencing slowness:**
- Use Chrome/Edge for best performance (optimized JavaScript engine)
- Close other browser tabs to free up memory
- Filter data before viewing charts/tables
- Export to CSV and open in Excel for massive datasets (500k+ rows)

## Architecture & Abstraction

### What is the Abstraction Layer?

The dashboard is built on a **configuration-driven architecture**. This means:
- **KPIs** (metrics) are defined in config files, not hardcoded
- **Filters** are configured, not manually built
- **Charts** are defined with data transformation functions

### Why Does This Matter?

1. **Easy to Extend** — Add new metrics, filters, or charts by editing config files
2. **Reusable Components** — Same components work for any domain (Sales, Inventory, Marketing)
3. **Type-Safe** — Full TypeScript support catches errors early
4. **Maintainable** — Clear separation between business logic and UI

### For Developers: Creating New Dashboards

See [Abstraction Guide](abstraction-guide.md) for:
- How to add new KPIs
- How to add new filters
- How to add new charts
- How to create a completely new dashboard

**Quick Start:**
1. Copy `lib/config/TEMPLATE-domain-config.ts`
2. Fill in your KPIs, filters, and charts
3. Use generic components in your view
4. Your new dashboard is ready!

## Tips

- **File size:** Works best with datasets under 50MB
- **Browser:** Chrome/Edge recommended for best performance
- **Export:** Apply filters before exporting to reduce file size
- **Navigation:** Use breadcrumb filters to quickly drill down hierarchies
- **Extending:** See [Abstraction Guide](abstraction-guide.md) to add custom dashboards

