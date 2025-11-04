# Sales Performance Dashboard — Copilot Instructions

## Project Context
Building a **Sales Performance Dashboard** comparing **2024 vs 2025** sales data across brands, outlets, vendors, and SKUs.

## Tech Stack
- **Frontend:** Next.js + React + TypeScript
- **Charts:** Recharts (via shadcn/ui chart components)
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui

## Dataset Schema
- **SAP Code**, **Description**, **Department (L1)**, **Brand**, **Base UOM**, **Pack Size**
- **Regular Vendor Code/Name**, **Outlet Code/Name**
- **Sales 2024**, **Sales 2025**, **Difference**, **Difference %**, **Performance** (Positive/Negative/Neutral)
- **Promotion SKU** (Yes/No)

## Core Calculations
```
Difference = Sales 2025 - Sales 2024
Difference % = ((Sales 2025 - Sales 2024) / Sales 2024) * 100
Performance = Diff% > 0 ? "Positive" : Diff% < 0 ? "Negative" : "Neutral"
```

## Dashboard Structure

### KPI Cards (Top Row)
- Total Sales 2024/2025, YoY Growth %, Total Difference
- Top Brand, Worst Outlet, Active SKUs count

### Charts (Middle Rows)
- Line Chart: Sales trend 2024 vs 2025
- Grouped Bar: Sales by Brand (2024 vs 2025)
- Waterfall: Brand/outlet contribution to growth
- Bar Chart: Top 10 products by growth
- Pie/Donut: Sales share by Brand/Vendor
- Heatmap: Growth % by Brand × Outlet

### Data Table (Bottom)
- Columns: SKU, Brand, Outlet, Sales 2024, Sales 2025, Diff, Diff %
- Sortable, filterable, searchable

### Filters (Sidebar)
- Year, Brand, Vendor, Outlet, Department, Promotion SKU, Performance
- Product search (SAP Code), Top N selector (5/10/20)

## Design Principles
1. **Interactivity:** All filters cross-filter charts and tables
2. **Drilldown:** Click Brand → show SKUs and outlets
3. **Visual Cues:** Green ↑ for positive, Red ↓ for negative growth
4. **Responsive:** Desktop/tablet optimized
5. **Export:** CSV/PDF download capabilities
6. **Upload:** CSV file upload for data refresh

## Component Patterns
- Use shadcn/ui components: `Card`, `Table`, `Select`, `Chart`, `Badge`, `Button`
- Chart components should use `recharts` library
- Implement `React.useState` for filters, `useMemo` for calculations
- Use TypeScript interfaces for type safety
- Keep components modular and reusable

## Data Hierarchy
```
Year → Brand → Product (SKU) → Outlet → Vendor
```

## Code Style
- Functional components with hooks
- Type all props and data structures
- Use Tailwind utility classes
- Follow Next.js 14+ app router conventions
- Implement proper loading and error states
