"use client"

import { useState, useMemo, useCallback, useRef } from "react"
import type { RefObject } from "react"
import { Button } from "@/components/ui/button"
import GenericFilterPanel from "./generic-filter-panel"
import GenericKPICards from "./generic-kpi-cards"
import GenericChart from "./generic-chart"
import SalesDataTable from "./sales-data-table"
import ExportPanel from "./export-panel"
import { defaultSalesKPIConfig } from "@/lib/config/kpi-config"
import { defaultSalesFilterConfig } from "@/lib/config/filter-config"
import { defaultSalesChartConfig } from "@/lib/config/chart-config"
import { applyFilters } from "@/lib/filter-utils"

interface AbstractedSalesDataViewProps {
  data: any[]
  columns: string[]
  onNewUpload: () => void
}

/**
 * Refactored version of SalesDataView using generic/abstracted components
 * This demonstrates how to use the new configuration-driven architecture
 */
export default function AbstractedSalesDataView({
  data,
  columns,
  onNewUpload,
}: AbstractedSalesDataViewProps) {
  const [filters, setFilters] = useState<Record<string, any>>({})
  const [showFilters, setShowFilters] = useState(true)

  // Refs for PDF export
  const chartsRef = useRef<HTMLDivElement | null>(null)
  const kpisRef = useRef<HTMLDivElement | null>(null)

  // Use utility function for filtering
  const filteredData = useMemo(() => {
    const startTime = performance.now()
    const result = applyFilters(data, filters)
    const endTime = performance.now()

    if (endTime - startTime > 100) {
      console.log(`Filter took ${(endTime - startTime).toFixed(2)}ms for ${data.length} rows`)
    }
    return result
  }, [data, filters])

  const handleFiltersChange = useCallback((newFilters: Record<string, any>) => {
    setFilters(newFilters)
  }, [])

  // Get default charts to display
  const chartsToDisplay = defaultSalesChartConfig.defaultCharts

  return (
    <div className="space-y-8 pb-12">
      {/* Header Section */}
      <div className="border-b border-border pb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-6">
          <div>
            <h1 className="text-4xl font-bold text-foreground tracking-tight mb-2">
              Sales Performance Dashboard
            </h1>
            <p className="text-muted-foreground text-sm">2024 vs 2025 year-over-year analysis</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <ExportPanel 
              data={filteredData} 
              columns={columns} 
              chartsRef={chartsRef as RefObject<HTMLDivElement>} 
              kpisRef={kpisRef as RefObject<HTMLDivElement>} 
            />
            <Button
              onClick={onNewUpload}
              variant="outline"
              className="text-sm font-medium bg-transparent"
            >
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
        {/* Sidebar Filters - Now using generic component */}
        <aside className={`w-full md:w-96 flex-shrink-0 ${showFilters ? "" : "hidden md:block"}`}>
          <GenericFilterPanel
            data={data}
            config={defaultSalesFilterConfig}
            filters={filters}
            onFiltersChange={handleFiltersChange}
            hierarchyFields={["department", "l2", "l3", "l4", "l5", "l6"]}
          />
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

          {/* KPI Cards - Now using generic component */}
          <div ref={kpisRef}>
            <GenericKPICards
              data={filteredData}
              config={defaultSalesKPIConfig}
              layout={defaultSalesKPIConfig.defaultLayout}
            />
          </div>

          {/* Data Table */}
          <SalesDataTable data={filteredData} columns={columns} />

          {/* Charts - Now using generic component */}
          <div ref={chartsRef} className="space-y-6">
            {chartsToDisplay.map((chartId) => (
              <GenericChart
                key={chartId}
                data={filteredData}
                config={defaultSalesChartConfig}
                chartId={chartId}
              />
            ))}
          </div>

          {/* Data Table */}
          <SalesDataTable data={filteredData} columns={columns} />
        </div>
      </div>
    </div>
  )
}
