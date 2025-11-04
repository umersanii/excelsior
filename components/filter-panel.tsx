"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"

interface FilterPanelProps {
  columns: string[]
  data: any[]
  filters: Record<string, any>
  onFiltersChange: (filters: Record<string, any>) => void
}

export default function FilterPanel({ columns, data, filters, onFiltersChange }: FilterPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  const [numericRanges, setNumericRanges] = useState<Record<string, { min: string; max: string }>>({})

  const getUniqueValues = (column: string) => {
    return [...new Set(data.map((row) => row[column]))].filter((v) => v !== "" && v !== null && v !== undefined).sort()
  }

  const handleFilterChange = (column: string, values: any[]) => {
    const newFilters = { ...filters }
    if (values.length === 0) {
      delete newFilters[column]
    } else {
      newFilters[column] = values
    }
    onFiltersChange(newFilters)
  }

  const handleRangeChange = (column: string, field: "min" | "max", value: string) => {
    const newRanges = { ...numericRanges }
    if (!newRanges[column]) {
      newRanges[column] = { min: "", max: "" }
    }
    newRanges[column][field] = value
    setNumericRanges(newRanges)

    // Apply range filter
    const min = newRanges[column].min ? Number.parseFloat(newRanges[column].min) : Number.NEGATIVE_INFINITY
    const max = newRanges[column].max ? Number.parseFloat(newRanges[column].max) : Number.POSITIVE_INFINITY

    const newFilters = { ...filters }
    const rangeKey = `${column}_range`

    if (min > Number.NEGATIVE_INFINITY || max < Number.POSITIVE_INFINITY) {
      newFilters[rangeKey] = { min, max }
    } else {
      delete newFilters[rangeKey]
    }

    onFiltersChange(newFilters)
  }

  const getNumericColumns = () => {
    return columns.filter((col) => {
      const sample = data.find((row) => row[col] !== null && row[col] !== undefined)?.[col]
      return typeof sample === "number"
    })
  }

  const getCategoricalColumns = () => {
    return columns.filter((col) => {
      const sample = data.find((row) => row[col] !== null && row[col] !== undefined)?.[col]
      return typeof sample !== "number"
    })
  }

  const getNumericRange = (column: string) => {
    const values = data.map((row) => row[column]).filter((v) => typeof v === "number")
    if (values.length === 0) return { min: 0, max: 0 }
    return {
      min: Math.min(...values),
      max: Math.max(...values),
    }
  }

  return (
    <Card className="bg-gradient-to-b from-card to-card/50 border border-border/50 shadow-sm hover:shadow-md transition-shadow">
      <div className="p-5">
        <button onClick={() => setIsExpanded(!isExpanded)} className="flex items-center justify-between w-full">
          <h3 className="font-semibold text-foreground text-sm uppercase tracking-wide">Filters</h3>
          <span className="text-muted-foreground text-lg transition-transform duration-200">
            {isExpanded ? "▼" : "▶"}
          </span>
        </button>

        {isExpanded && (
          <div className="mt-5 space-y-5">
            {getCategoricalColumns().length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wider">Categories</h4>
                <div className="space-y-2">
                  {getCategoricalColumns().map((column) => (
                    <div key={column}>
                      <label className="text-xs text-muted-foreground mb-2 block font-medium">{column}</label>
                      <div className="flex flex-wrap gap-2">
                        {getUniqueValues(column)
                          .slice(0, 5)
                          .map((value) => (
                            <button
                              key={value}
                              onClick={() => {
                                const current = filters[column] || []
                                const newValues = current.includes(value)
                                  ? current.filter((v: any) => v !== value)
                                  : [...current, value]
                                handleFilterChange(column, newValues)
                              }}
                              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
                                filters[column]?.includes(value)
                                  ? "bg-accent text-accent-foreground shadow-md"
                                  : "bg-muted text-muted-foreground hover:bg-muted/80 border border-transparent hover:border-border"
                              }`}
                            >
                              {String(value)}
                            </button>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {getNumericColumns().length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wider">Numeric Ranges</h4>
                <div className="space-y-3">
                  {getNumericColumns().map((column) => {
                    const range = getNumericRange(column)
                    const rangeKey = `${column}_range`
                    return (
                      <div
                        key={column}
                        className="p-3 bg-muted/30 rounded-lg border border-border/50 hover:border-border/80 transition-colors"
                      >
                        <label className="text-xs font-semibold text-foreground mb-2 block">{column}</label>
                        <div className="flex gap-2 items-center">
                          <Input
                            type="number"
                            placeholder={`Min (${range.min})`}
                            value={numericRanges[column]?.min || ""}
                            onChange={(e) => handleRangeChange(column, "min", e.target.value)}
                            className="h-8 text-xs bg-background/50"
                          />
                          <span className="text-xs text-muted-foreground">–</span>
                          <Input
                            type="number"
                            placeholder={`Max (${range.max})`}
                            value={numericRanges[column]?.max || ""}
                            onChange={(e) => handleRangeChange(column, "max", e.target.value)}
                            className="h-8 text-xs bg-background/50"
                          />
                          {(numericRanges[column]?.min || numericRanges[column]?.max) && (
                            <button
                              onClick={() => {
                                setNumericRanges((prev) => {
                                  const next = { ...prev }
                                  delete next[column]
                                  return next
                                })
                                const newFilters = { ...filters }
                                delete newFilters[rangeKey]
                                onFiltersChange(newFilters)
                              }}
                              className="text-xs px-2 py-1 bg-destructive/10 text-destructive hover:bg-destructive/20 rounded transition-colors font-medium"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {Object.keys(filters).length > 0 && (
              <Button
                onClick={() => {
                  onFiltersChange({})
                  setNumericRanges({})
                }}
                variant="outline"
                className="w-full bg-background/50 hover:bg-muted/50 text-foreground border-border/50 text-xs font-semibold"
              >
                Clear All Filters
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}
