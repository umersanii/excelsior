"use client"

import { useState, useMemo } from "react"
import { Card } from "@/components/ui/card"

interface SalesDataTableProps {
  data: any[]
  columns: string[]
}

export default function SalesDataTable({ data, columns }: SalesDataTableProps) {
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" }>({
    key: "Sales 2025",
    direction: "desc",
  })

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

  const handleSort = (key: string) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }))
  }

  const displayColumns = [
    "Product (SAP Code)",
    "Brand",
    "Outlet / Customer",
    "Sales 2024",
    "Sales 2025",
    "Diff",
    "Diff%",
  ].filter((col) => columns.includes(col) || ["Diff", "Diff%"].includes(col))

  return (
    <Card className="bg-card border-border p-6 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            {displayColumns.map((col) => (
              <th
                key={col}
                onClick={() => handleSort(col)}
                className="px-4 py-3 text-left font-semibold text-foreground uppercase text-xs tracking-wider cursor-pointer hover:bg-muted/30 transition-colors"
              >
                {col} {sortConfig.key === col && (sortConfig.direction === "asc" ? "↑" : "↓")}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedData.slice(0, 50).map((row, idx) => {
            const sales24 = row["Sales 2024"] || 0
            const sales25 = row["Sales 2025"] || 0
            const diff = sales25 - sales24
            const diffPct = sales24 > 0 ? ((diff / sales24) * 100).toFixed(1) : "0"

            return (
              <tr key={idx} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                <td className="px-4 py-3 text-muted-foreground">{row["Product (SAP Code)"] || "N/A"}</td>
                <td className="px-4 py-3 font-medium text-foreground">{row["Brand"] || "N/A"}</td>
                <td className="px-4 py-3 text-muted-foreground">{row["Outlet / Customer"] || "N/A"}</td>
                <td className="px-4 py-3 text-foreground">
                  {sales24.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                </td>
                <td className="px-4 py-3 text-foreground font-medium">
                  {sales25.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                </td>
                <td className={`px-4 py-3 font-medium ${diff >= 0 ? "text-green-500" : "text-destructive"}`}>
                  {diff.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                </td>
                <td
                  className={`px-4 py-3 font-medium ${Number.parseFloat(diffPct) >= 0 ? "text-green-500" : "text-destructive"}`}
                >
                  {diffPct}%
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {sortedData.length > 50 && (
        <p className="text-xs text-muted-foreground mt-4 text-center">Showing 50 of {sortedData.length} records</p>
      )}
    </Card>
  )
}
