"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import FilterPanel from "./filter-panel"
import ChartsView from "./charts-view"
import DataTable from "./data-table"
import ExportPanel from "./export-panel"
import SalesDataView from "./sales-data-view"

interface DataViewProps {
  data: any[]
  columns: string[]
  onNewUpload: () => void
}

export default function DataView({ data, columns, onNewUpload }: DataViewProps) {
  const [filters, setFilters] = useState<Record<string, any>>({})
  const [activeTab, setActiveTab] = useState<"overview" | "table">("overview")
  const [showFilters, setShowFilters] = useState(true)

  const filteredData = useMemo(() => {
    return data.filter((row) => {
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
  }, [data, filters])

  // Check if this is sales data by looking for our normalized column names
  const isSalesData = columns.includes("sales2024") && columns.includes("sales2025") && columns.includes("sapCode")

  if (isSalesData) {
    return <SalesDataView data={data} columns={columns} onNewUpload={onNewUpload} />
  }

  return (
    <div className="flex gap-6 min-h-[calc(100vh-200px)]">
      <aside className={`w-full md:w-72 flex-shrink-0 ${showFilters ? "" : "hidden md:block"}`}>
        <div className="sticky top-32 space-y-4">
          <div className="flex items-center justify-between md:hidden mb-4">
            <h3 className="font-semibold text-foreground">Filters</h3>
            <button onClick={() => setShowFilters(false)} className="text-muted-foreground hover:text-foreground">
              ✕
            </button>
          </div>
          <FilterPanel columns={columns} data={data} filters={filters} onFiltersChange={setFilters} />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-foreground tracking-tight">Dashboard</h2>
            <p className="text-sm text-muted-foreground mt-2">
              {filteredData.length} of {data.length} records
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden px-4 py-2 bg-muted hover:bg-muted/80 text-foreground rounded-lg text-sm font-medium transition-colors"
            >
              {showFilters ? "Hide" : "Show"} Filters
            </button>
            <ExportPanel data={filteredData} columns={columns} />
            <Button onClick={onNewUpload} variant="outline" className="text-sm font-medium bg-transparent">
              Upload New
            </Button>
          </div>
        </div>

        <div className="flex gap-1 border-b border-border">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-3 text-sm font-semibold transition-all relative ${
              activeTab === "overview" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Analytics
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
            Data
            {activeTab === "table" && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-accent via-accent to-transparent rounded-t-lg" />
            )}
          </button>
        </div>

        {/* Content */}
        {activeTab === "overview" ? (
          <ChartsView data={filteredData} columns={columns} />
        ) : (
          <DataTable data={filteredData} columns={columns} />
        )}
      </div>
    </div>
  )
}
