"use client"

import { useState, useMemo, useRef, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface SalesDataTableProps {
  data: any[]
  columns: string[]
}

export default function SalesDataTable({ data, columns }: SalesDataTableProps) {
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" }>({
    key: "sales2025",
    direction: "desc",
  })
  const [visibleRows, setVisibleRows] = useState(100)
  const tableContainerRef = useRef<HTMLDivElement>(null)

  const sortedData = useMemo(() => {
    const sorted = [...data].sort((a, b) => {
      const aVal = a[sortConfig.key]
      const bVal = b[sortConfig.key]

      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal
      }

      const aStr = String(aVal || "").toLowerCase()
      const bStr = String(bVal || "").toLowerCase()
      return sortConfig.direction === "asc" ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr)
    })

    return sorted
  }, [data, sortConfig])

  // Infinite scroll handler
  useEffect(() => {
    const container = tableContainerRef.current
    if (!container) return

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container
      if (scrollTop + clientHeight >= scrollHeight - 100 && visibleRows < sortedData.length) {
        setVisibleRows(prev => Math.min(prev + 100, sortedData.length))
      }
    }

    container.addEventListener('scroll', handleScroll)
    return () => container.removeEventListener('scroll', handleScroll)
  }, [visibleRows, sortedData.length])

  const handleSort = (key: string) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }))
  }

  // Map display names to actual column keys
  const displayColumns = [
    { label: "SAP Code", key: "sapCode" },
    { label: "Description", key: "description" },
    { label: "Brand", key: "brand" },
    { label: "Outlet", key: "outletName" },
    { label: "Sales 2024", key: "sales2024" },
    { label: "Sales 2025", key: "sales2025" },
    { label: "Difference", key: "difference" },
    { label: "Diff %", key: "differencePercent" },
    { label: "Performance", key: "performance" },
  ]

  return (
    <Card className="bg-card border-border p-6 overflow-hidden flex flex-col max-h-[calc(100vh-200px)]">
      <div ref={tableContainerRef} className="overflow-auto flex-1">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-card z-10">
            <tr className="border-b border-border">
              {displayColumns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  className="px-4 py-3 text-left font-semibold text-foreground uppercase text-xs tracking-wider cursor-pointer hover:bg-muted/30 transition-colors bg-card"
                >
                  {col.label} {sortConfig.key === col.key && (sortConfig.direction === "asc" ? "↑" : "↓")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.slice(0, visibleRows).map((row, idx) => {
              const sales24 = row.sales2024 || 0
              const sales25 = row.sales2025 || 0
              const diff = row.difference || 0
              const diffPct = row.differencePercent || 0
              const performance = row.performance || "Neutral"

              return (
                <tr key={idx} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{row.sapCode || "N/A"}</td>
                  <td className="px-4 py-3 text-foreground max-w-xs truncate" title={row.description}>
                    {row.description || "N/A"}
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground">{row.brand || "N/A"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{row.outletName || "N/A"}</td>
                  <td className="px-4 py-3 text-foreground">
                    {sales24.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                  </td>
                  <td className="px-4 py-3 text-foreground font-medium">
                    {sales25.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                  </td>
                  <td className={`px-4 py-3 font-medium ${diff >= 0 ? "text-green-500" : "text-destructive"}`}>
                    {diff >= 0 ? "+" : ""}
                    {diff.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                  </td>
                  <td className={`px-4 py-3 font-medium ${diffPct >= 0 ? "text-green-500" : "text-destructive"}`}>
                    {diffPct >= 0 ? "+" : ""}
                    {diffPct.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        performance === "Positive"
                          ? "bg-green-500/10 text-green-500"
                          : performance === "Negative"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {performance}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      
      <div className="border-t border-border pt-4 mt-4 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Showing {Math.min(visibleRows, sortedData.length)} of {sortedData.length} records
        </p>
        {visibleRows < sortedData.length && (
          <Button 
            onClick={() => setVisibleRows(prev => Math.min(prev + 100, sortedData.length))}
            variant="outline"
            size="sm"
          >
            Load More
          </Button>
        )}
      </div>
    </Card>
  )
}
