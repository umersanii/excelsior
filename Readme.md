# Excel-sior 📊

> Modern sales analytics dashboard for comparing 2024 vs 2025 performance across brands, outlets, vendors, and SKUs.

## Features

- **Custom CSV Parser** — Handles pivot table format with automatic normalization
- **Progressive Loading** — Real-time progress updates for large file uploads
- **Interactive Filters** — Hierarchical filtering (Department → L2 → L3 → L4 → L5 → L6)
- **Visual Analytics** — KPI cards, comparison charts, trend analysis
- **High Performance** — Optimized for large datasets (10k+ rows) with virtual scrolling
- **Professional PDF Reports** — Black & white design with logo, native charts, executive summary (100 entries)
- **Multi-Format Export** — CSV and PDF with applied filters
- **Branded Experience** — Custom logo integration on login, dashboard header, and PDF exports
- **Responsive Design** — Optimized for desktop and tablet

## Quick Start

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) and login with any credentials.

## Tech Stack

- **Framework:** Next.js 16 (App Router) • React 19 • TypeScript
- **Styling:** Tailwind CSS 4 • shadcn/ui
- **Charts:** Recharts
- **Data:** Custom pivot table parser • XLSX support

## Usage

1. **Upload Data** — Drag & drop CSV/Excel file (see `sample_data/Template -Sample.csv`)
2. **Apply Filters** — Use hierarchical filters to drill down by department, brand, outlet, etc.
3. **Analyze** — View KPIs, charts comparing 2024 vs 2025 performance
4. **Export** — Download filtered results in CSV or professional PDF report format

## Project Structure

```
app/              # Next.js pages (auth gate)
components/       # React components
  ├── sales-*     # Sales-specific dashboard components
  └── ui/         # shadcn/ui component library
lib/              # Utilities
  └── csv-parser.ts  # Custom pivot table parser
docs/             # Documentation
  ├── guide.md         # User guide
  └── architecture.md  # Technical docs
```

## Data Format

**Input:** Pivot table CSV with outlets as column headers
**Output:** Normalized flat structure with `SalesDataRow` interface

See `lib/csv-parser.ts` for parsing logic and `docs/guide.md` for detailed format specifications.

## Development

```bash
pnpm dev          # Start dev server
pnpm build        # Production build
pnpm lint         # Run ESLint
```

## Documentation

- **[Quick Start Guide](docs/guide.md)** — Installation, usage, troubleshooting
- **[Architecture](docs/architecture.md)** — Technical design, patterns, extensibility

## TODO

- Add brand/department share donut comparisons (2024 vs 2025)
- Add outlet performance leaderboard with YoY delta toggle
- Add contribution vs growth scatter (share vs YoY%, bubble size = 2025 sales)
- Add difference-percent distribution histogram to spot tails

## License

MIT

