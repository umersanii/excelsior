# Excel-sior Architecture Documentation

## System Overview

Excel-sior is a client-side sales analytics dashboard built with Next.js 16 App Router. The application processes pivot table CSV data, normalizes it into a flat structure, and provides interactive visualizations comparing 2024 vs 2025 sales performance.

**Key Characteristics:**
- Fully client-side (no backend APIs)
- Single-page application with state-based routing
- Supports custom pivot table format with normalization

## Technology Stack

### Core Framework
- **Next.js 16** — App Router with React 19
- **TypeScript** — Strict mode with absolute imports (@/*)
- **pnpm** — Package management

### UI & Styling
- **Tailwind CSS 4** — Utility-first styling with semantic tokens
- **shadcn/ui** — Radix UI component library
- **Recharts** — Data visualization library
- **Lucide React** — Icon system

### Data Processing
- **XLSX** — Excel file parsing
- **jsPDF + autotable** — PDF export generation
- **Custom parser** — Pivot table normalization

## Application Architecture

### Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         app/page.tsx                            │
│                      (Authentication Gate)                      │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    components/dashboard.tsx                     │
│                   (State Container: data, columns)              │
│                                                                 │
│  ┌──────────────────────┐         ┌─────────────────────────┐ │
│  │  data-upload.tsx     │────────▶│    data-view.tsx        │ │
│  │  (File Processing)   │         │  (Route Dispatcher)     │ │
│  └──────────────────────┘         └──────────┬──────────────┘ │
│                                               │                 │
│                              Auto-detect sales columns?         │
│                              (sales2024, sales2025, sapCode)    │
│                                               │                 │
│                         ┌────────────────────┴─────────────┐   │
│                         │                                  │   │
│                         ▼ YES                              ▼ NO│
│              ┌─────────────────────┐          ┌────────────────┤
│              │ sales-data-view.tsx │          │ Generic View   │
│              │  (Sales Dashboard)  │          │ (Charts/Table) │
│              └──────────┬──────────┘          └────────────────┘
│                         │                                       │
└─────────────────────────┼───────────────────────────────────────┘
                          │
        ┌─────────────────┴──────────────────────┐
        │                                        │
        ▼                                        ▼
┌───────────────────┐                  ┌──────────────────┐
│ Sales Components  │                  │  Shared Utils    │
│                   │                  │                  │
│ • Filter Panel    │                  │ • CSV Parser     │
│ • KPI Cards       │                  │ • Export Panel   │
│ • Charts          │                  │ • Data Table     │
│ • Data Table      │                  │ • UI Components  │
└───────────────────┘                  └──────────────────┘
```

### Component Hierarchy

```
app/
├── layout.tsx              # Root layout, fonts, analytics
└── page.tsx                # Auth gate (username/password)

components/
├── dashboard.tsx           # Main container (data/columns state)
├── data-upload.tsx         # File upload & parsing orchestration
├── data-view.tsx           # Router (sales vs generic data)
│
├── sales-data-view.tsx     # Sales dashboard layout
│   ├── sales-filter-panel.tsx      # Hierarchical filters
│   ├── sales-kpi-cards.tsx         # Aggregated metrics
│   ├── sales-comparison-charts.tsx # Recharts visualizations
│   └── sales-data-table.tsx        # Sortable table
│
├── export-panel.tsx        # CSV/PDF/JSON export logic
└── ui/                     # shadcn/ui component library
    ├── card.tsx, button.tsx, input.tsx, etc.
    └── [60+ Radix UI components]

lib/
├── csv-parser.ts           # Custom pivot table parser
└── utils.ts                # Tailwind class merging (cn)
```

## Core Design Patterns

### 1. State Management Pattern

**Filters + useMemo Computation:**
```typescript
const [filters, setFilters] = useState<Record<string, any>>({})

const filteredData = useMemo(() => {
  return data.filter(row =>
    Object.entries(filters).every(([key, filterValue]) => {
      // Range filters: key_range (e.g., sales2024_range)
      if (key.endsWith('_range')) {
        const columnName = key.replace('_range', '')
        const value = row[columnName]
        return value >= filterValue.min && value <= filterValue.max
      }

      // Array filters: key: [value1, value2, ...]
      if (Array.isArray(filterValue)) {
        return filterValue.includes(row[key])
      }

      // Single value filter
      return row[key] === filterValue
    })
  )
}, [data, filters])
```

**Applied in:**
- `sales-data-view.tsx` — Main filtering
- `sales-kpi-cards.tsx` — KPI calculations
- `sales-comparison-charts.tsx` — Chart aggregations
- `sales-filter-panel.tsx` — Hierarchical value extraction

### 2. CSV Parsing Strategy

**Two-tier parser in `lib/csv-parser.ts`:**

**Primary: Pivot Table Parser**
```
Input Structure:
Row 0: Empty cells (commas)
Row 1: Outlet names (first 17 empty, then outlet repeated 4x)
Row 2: Column headers (SAP, Brand, etc. + Sales 2024, Sales 2025, Diff, Diff %)
Row 3+: Data rows

Processing:
1. Find "YTD Total" row (outlet names)
2. Extract outlet names (every 4th column starting at column 17)
3. Parse 17 product columns
4. Normalize: 1 input row × N outlets = N output rows
```

**Fallback: Simple CSV Parser**
- Triggered if pivot parser fails
- Standard comma-separated parsing
- First row = headers, remaining rows = data

**Output:** `SalesDataRow[]` interface (27 fields)

### 3. Hierarchical Filtering

**Department Cascade (6 levels):**
```typescript
// In sales-filter-panel.tsx
const hierarchy = ['department', 'l2', 'l3', 'l4', 'l5', 'l6']

const getHierarchicalValues = (column: string) => {
  const currentIndex = hierarchy.indexOf(column)

  // Filter data based on all previous level selections
  let filteredData = [...data]
  for (let i = 0; i < currentIndex; i++) {
    const levelColumn = hierarchy[i]
    if (filters[levelColumn]?.length > 0) {
      filteredData = filteredData.filter(row =>
        filters[levelColumn].includes(row[levelColumn])
      )
    }
  }

  return [...new Set(filteredData.map(row => row[column]))]
}
```

**Behavior:**
- Department (L1) selection enables L2 options
- L2 selection filters L3 options, and so on
- Clearing parent level resets all child levels

### 4. Auto-Detection Routing

**In `data-view.tsx`:**
```typescript
const isSalesData = columns.includes('sales2024')
  && columns.includes('sales2025')
  && columns.includes('sapCode')

if (isSalesData) {
  return <SalesDataView data={data} columns={columns} onNewUpload={onNewUpload} />
}

// Fallback to generic dashboard
return <GenericDataView ... />
```

**Benefits:**
- Automatic component selection
- Same upload flow for all data types
- Extensible for future data formats

## Data Models

### Primary Interface: SalesDataRow

```typescript
export interface SalesDataRow {
  // Product Identification
  sapCode: string
  barcode: string
  description: string

  // Product Specifications
  baseUOM: string           // Base unit of measure
  orderUOM: string          // Order unit of measure
  packSize: string
  promotionSKU: string      // "Yes" | "No"

  // Categorization (6-level hierarchy)
  department: string        // L1
  l2: string
  l3: string
  l4: string
  l5: string
  l6: string

  // Vendor Information
  regularVendor: string
  consignment: string
  creationDate: string

  // Outlet Assignment
  outletCode: string
  outletName: string

  // Sales Metrics (normalized from pivot)
  sales2024: number
  sales2025: number
  difference: number        // sales2025 - sales2024
  differencePercent: number // ((sales2025 - sales2024) / sales2024) * 100
  performance: "Positive" | "Negative" | "Neutral"
}
```

## Performance Optimizations

### 1. Memoization Strategy
- All expensive calculations wrapped in `useMemo`
- Dependency arrays limited to `[data, filters]`
- Chart aggregations compute once per filter change

### 2. Data Slicing
- Charts limit to top 10 items (`.slice(0, 10)`)
- Prevents rendering thousands of data points
- Maintains performance with large datasets

### 3. Lazy Loading States
```typescript
const [isExporting, setIsExporting] = useState(false)

const exportToCSV = () => {
  setIsExporting(true)
  try {
    // Export logic
  } finally {
    setIsExporting(false)
  }
}
```

### 4. Conditional Rendering
- Hide/show filter panel on mobile
- Tab-based content switching (Overview/Table)
- Reduce DOM nodes for inactive sections

## Styling Architecture

### Tailwind Configuration
- **Version:** 4.x with `@tailwindcss/postcss`
- **Theme:** Semantic color tokens
- **Utilities:** Custom animations via `tw-animate-css`

### Design Tokens
```css
/* Semantic colors (CSS variables) */
--foreground       /* Primary text */
--background       /* Page background */
--card             /* Card backgrounds */
--muted            /* Secondary text/backgrounds */
--accent           /* Highlight color */
--border           /* Dividers, outlines */
```

### Visual Patterns

**Glass Morphism:**
```tsx
className="bg-card/50 backdrop-blur-xl border border-border"
```

**Gradient Accents:**
```tsx
className="bg-gradient-to-r from-accent via-accent to-transparent"
```

**Responsive Breakpoints:**
- Mobile-first approach
- `md:` breakpoint for desktop/tablet split
- Collapsible sidebar on mobile

## Export System

### Format Support

**CSV Export:**
1. Generate header row from columns
2. Escape commas and quotes in values
3. Create Blob with UTF-8 encoding
4. Trigger download via temporary `<a>` element

**PDF Export:**
1. Initialize jsPDF instance
2. Use autotable plugin for table rendering
3. Include all columns with auto-sizing
4. Download with date-stamped filename

**JSON Export:**
1. `JSON.stringify(data, null, 2)` for formatting
2. Create Blob with application/json MIME type
3. Download with .json extension

### File Naming Convention
```
sales-data-YYYY-MM-DD.{csv|pdf|json}
```
Example: `sales-data-2025-12-13.csv`

## Security Considerations

### Client-Side Only
- No sensitive data transmitted to servers
- All processing happens in browser
- Data never leaves user's machine

### Authentication
- Simple UI gate (not production-ready)
- Username/password check in `app/page.tsx`
- State-based access control via `isAuthenticated`

**Note:** Current auth is placeholder. Implement proper authentication for production use.

## Extensibility Points

### Adding New Data Formats
1. Create parser in `lib/csv-parser.ts`
2. Define TypeScript interface for data structure
3. Add detection logic in `data-view.tsx`
4. Build specialized view component (e.g., `inventory-data-view.tsx`)

### Adding New Visualizations
1. Create component in `components/`
2. Use `useMemo` for data aggregation
3. Leverage Recharts for consistency
4. Follow color scheme conventions

### Adding New Filters
1. Update `sales-filter-panel.tsx` UI
2. Add filter logic in `sales-data-view.tsx`
3. Handle special cases (_range suffix, arrays)
4. Test cascading behavior if hierarchical

## Build & Deployment

### Production Build
```bash
pnpm build
```
Generates optimized static export in `.next/`

### Environment
- No environment variables required
- No API keys needed
- Fully static deployment compatible

### Deployment Targets
- Vercel (recommended, auto-detected)
- Netlify
- Any static hosting service
- GitHub Pages (with base path configuration)

## Future Enhancements

### Potential Improvements
- Server-side data persistence (database)
- User authentication with sessions
- Multi-file comparison (2024 vs 2025 as separate uploads)
- Advanced chart interactions (drill-down, tooltips)
- Configurable KPI thresholds
- Real-time data refresh
- Collaborative features (sharing, comments)

### Performance Scaling
- Web Workers for CSV parsing
- Virtual scrolling for large tables
- Incremental data loading
- IndexedDB caching
