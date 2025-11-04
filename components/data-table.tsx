"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"

interface DataTableProps {
  data: any[]
  columns: string[]
}

export default function DataTable({ data, columns }: DataTableProps) {
  const [sortConfig, setSortConfig] = useState<{
    key: string
    direction: "asc" | "desc"
  } | null>(null)

  const sortedData = [...data].sort((a, b) => {
    if (!sortConfig) return 0
    const aVal = a[sortConfig.key]
    const bVal = b[sortConfig.key]

    const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0
    return sortConfig.direction === "asc" ? comparison : -comparison
  })

  const handleSort = (key: string) => {
    setSortConfig((current) => {
      if (current?.key === key) {
        return {
          key,
          direction: current.direction === "asc" ? "desc" : "asc",
        }
      }
      return { key, direction: "asc" }
    })
  }

  return (
    <Card className="bg-card border-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-border bg-muted/50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  onClick={() => handleSort(col)}
                  className="px-4 py-3 text-left text-sm font-semibold text-foreground cursor-pointer hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-2">
                    {col}
                    {sortConfig?.key === col && (
                      <span className="text-xs">{sortConfig.direction === "asc" ? "↑" : "↓"}</span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row, idx) => (
              <tr key={idx} className="border-b border-border hover:bg-muted/30 transition-colors">
                {columns.map((col) => (
                  <td key={`${idx}-${col}`} className="px-4 py-3 text-sm text-foreground">
                    {typeof row[col] === "number"
                      ? row[col].toLocaleString("en-US", { maximumFractionDigits: 2 })
                      : String(row[col])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
