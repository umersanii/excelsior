"use client"

import { useState, useMemo, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import SalesFilterPanel from "./sales-filter-panel"
import SalesKpiCards from "./sales-kpi-cards"
import SalesComparisonCharts from "./sales-comparison-charts"
import SalesDataTable from "./sales-data-table"
import ExportPanel from "./export-panel"

interface SalesDataViewProps {
  data: any[]
  columns: string[]
  onNewUpload: () => void
}

export default function SalesDataView({ data, columns, onNewUpload }: SalesDataViewProps) {
  const [filters, setFilters] = useState<Record<string, any>>({})
  const [activeTab, setActiveTab] = useState<"overview" | "table">("overview")
  const [showFilters, setShowFilters] = useState(true)

  // Refs for PDF export
  const chartsRef = useRef<HTMLDivElement>(null)
  const kpisRef = useRef<HTMLDivElement>(null)

  // Memoized filter function for performance
  const filteredData = useMemo(() => {
    const startTime = performance.now()
    const result = data.filter((row) => {
      return Object.entries(filters).every(([key, filterValue]) => {
        if (key.endsWith("_range")) {
          const columnName = key.replace("_range", "")
          const value = row[columnName]
          if (typeof value !== "number") return true
          return value >= filterValue.min && value <= filterValue.max
        }

        if (!filterValue || filterValue.length === 0) return true
        const rowValue = row[key]
        if (Array.isArray(filterValue)) {
          return filterValue.includes(rowValue)
        }
        return rowValue === filterValue
      })
    })
    const endTime = performance.now()
    if (endTime - startTime > 100) {
      console.log(`Filter took ${(endTime - startTime).toFixed(2)}ms for ${data.length} rows`)
    }
    return result
  }, [data, filters])

  const handleFiltersChange = useCallback((newFilters: Record<string, any>) => {
    setFilters(newFilters)
  }, [])

  return (
    <div className="space-y-8 pb-12">
      {/* Header Section */}
      <div className="border-b border-border pb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-6">
          <div>
            <h1 className="text-4xl font-bold text-foreground tracking-tight mb-2">Sales Performance Dashboard</h1>
            <p className="text-muted-foreground text-sm">2024 vs 2025 year-over-year analysis</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <ExportPanel data={filteredData} columns={columns} chartsRef={chartsRef} kpisRef={kpisRef} />
            <Button onClick={onNewUpload} variant="outline" className="text-sm font-medium bg-transparent">
              Upload New Data
            </Button>
          </div>
        </div>

        {/* Record Count */}
        <div className="text-sm text-muted-foreground font-medium">
          Displaying <span className="text-accent font-bold">{filteredData.length}</span> of{" "}
          <span className="text-accent font-bold">{data.length}</span> records
          {Object.keys(filters).length > 0 && (
            <span className="ml-2 text-foreground">
              with <span className="text-accent font-bold">{Object.keys(filters).length}</span> filter
              {Object.keys(filters).length > 1 ? "s" : ""} applied
            </span>
          )}
        </div>
      </div>

      {/* Main Layout with Sidebar */}
      <div className="flex gap-6 min-h-[calc(100vh-300px)]">
        {/* Sidebar Filters */}
        <aside className={`w-full md:w-96 flex-shrink-0 ${showFilters ? "" : "hidden md:block"}`}>
          <SalesFilterPanel data={data} filters={filters} onFiltersChange={handleFiltersChange} />
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden px-4 py-2 bg-muted hover:bg-muted/80 text-foreground rounded-lg text-sm font-medium transition-colors"
          >
            {showFilters ? "Hide" : "Show"} Filters
          </button>

          {/* Tabs */}
          <div className="flex gap-1 border-b border-border">
            <button
              onClick={() => setActiveTab("overview")}
              className={`px-4 py-3 text-sm font-semibold transition-all relative ${
                activeTab === "overview" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Overview
              {activeTab === "overview" && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-accent via-accent to-transparent rounded-t-lg" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("table")}
              className={`px-4 py-3 text-sm font-semibold transition-all relative ${
                activeTab === "table" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Data Table
              {activeTab === "table" && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-accent via-accent to-transparent rounded-t-lg" />
              )}
            </button>
          </div>

          {/* Content */}
          {activeTab === "overview" ? (
            <div className="space-y-8">
              {/* KPI Cards - Row 1 */}
              <div ref={kpisRef}>
                <SalesKpiCards data={filteredData} />
              </div>

              {/* Charts - Row 2, 3, 4 */}
              <div ref={chartsRef}>
                <SalesComparisonCharts data={filteredData} />
              </div>
            </div>
          ) : (
            <SalesDataTable data={filteredData} columns={columns} />
          )}
        </div>
      </div>
    </div>
  )
}
