"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { ChevronDown } from "lucide-react"
import { FilterConfig, FilterField } from "@/lib/config/filter-config"
import { getUniqueValues, getHierarchicalUniqueValues } from "@/lib/filter-utils"

interface GenericFilterPanelProps {
  data: any[]
  config: FilterConfig
  filters: Record<string, any>
  onFiltersChange: (filters: Record<string, any>) => void
  hierarchyFields?: string[] // For hierarchical filters (e.g., ["department", "l2", "l3", ...])
}

export default function GenericFilterPanel({
  data,
  config,
  filters,
  onFiltersChange,
  hierarchyFields = ["department", "l2", "l3", "l4", "l5", "l6"],
}: GenericFilterPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(
    Object.fromEntries(config.sections.map((s) => [s.name, s.defaultExpanded ?? true]))
  )
  const [numericRanges, setNumericRanges] = useState<Record<string, { min: string; max: string }>>({})
  const [searchTerms, setSearchTerms] = useState<Record<string, string>>({})

  // Get unique values cache
  const uniqueValueCache = useMemo(() => {
    const cache: Record<string, any[]> = {}
    config.fields.forEach((field) => {
      if (field.type === "multi-select") {
        cache[field.key] = getUniqueValues(data, field.key)
      }
    })
    return cache
  }, [data, config])

  const getFilterOptions = (field: FilterField): any[] => {
    if (field.type === "multi-select") {
      if (hierarchyFields.includes(field.key)) {
        // Use hierarchical filtering
        return getHierarchicalUniqueValues(data, field.key, hierarchyFields, filters)
      }
      const values = uniqueValueCache[field.key] || []
      const searchTerm = searchTerms[field.key] || ""
      return searchTerm
        ? values.filter((v) => String(v).toLowerCase().includes(searchTerm.toLowerCase()))
        : values
    }
    return []
  }

  const handleSelectValue = (fieldKey: string, value: any) => {
    const currentValues = filters[fieldKey] || []
    const newValues = currentValues.includes(value)
      ? currentValues.filter((v: any) => v !== value)
      : [...currentValues, value]
    onFiltersChange({ ...filters, [fieldKey]: newValues })
  }

  const handleNumericRangeChange = (fieldKey: string, minOrMax: "min" | "max", value: string) => {
    const current = numericRanges[fieldKey] || { min: "", max: "" }
    const updated = { ...current, [minOrMax]: value }
    setNumericRanges({ ...numericRanges, [fieldKey]: updated })

    if (updated.min && updated.max) {
      const min = parseFloat(updated.min)
      const max = parseFloat(updated.max)
      if (!isNaN(min) && !isNaN(max) && min <= max) {
        onFiltersChange({
          ...filters,
          [fieldKey]: { min, max },
        })
      }
    }
  }

  const handleClearFilters = () => {
    onFiltersChange({})
    setNumericRanges({})
    setSearchTerms({})
  }

  const renderFieldFilter = (field: FilterField) => {
    switch (field.type) {
      case "multi-select":
        const options = getFilterOptions(field)
        const selectedValues = filters[field.key] || []

        return (
          <div key={field.key} className="space-y-3">
            <div>
              <label className="text-sm font-medium text-foreground block mb-2">{field.label}</label>
              <Input
                placeholder="Search..."
                value={searchTerms[field.key] || ""}
                onChange={(e) =>
                  setSearchTerms({ ...searchTerms, [field.key]: e.target.value })
                }
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {options.map((option) => (
                <label key={option} className="flex items-center gap-2 cursor-pointer hover:bg-muted/50 p-2 rounded">
                  <input
                    type="checkbox"
                    checked={selectedValues.includes(option)}
                    onChange={() => handleSelectValue(field.key, option)}
                    className="rounded border-border"
                  />
                  <span className="text-sm text-foreground flex-1">{option}</span>
                </label>
              ))}
            </div>
          </div>
        )

      case "numeric-range":
        const range = numericRanges[field.key] || { min: "", max: "" }
        return (
          <div key={field.key} className="space-y-3">
            <label className="text-sm font-medium text-foreground block">{field.label}</label>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={range.min}
                onChange={(e) => handleNumericRangeChange(field.key, "min", e.target.value)}
                className="h-8 text-sm"
              />
              <Input
                type="number"
                placeholder="Max"
                value={range.max}
                onChange={(e) => handleNumericRangeChange(field.key, "max", e.target.value)}
                className="h-8 text-sm"
              />
            </div>
          </div>
        )

      case "search":
        return (
          <div key={field.key} className="space-y-2">
            <label className="text-sm font-medium text-foreground block">{field.label}</label>
            <Input
              placeholder={`Search ${field.label.toLowerCase()}...`}
              value={searchTerms[field.key] || ""}
              onChange={(e) => {
                const value = e.target.value
                setSearchTerms({ ...searchTerms, [field.key]: value })
                if (value) {
                  const filtered = data.filter((row) =>
                    String(row[field.key]).toLowerCase().includes(value.toLowerCase())
                  )
                  onFiltersChange({
                    ...filters,
                    [field.key]: filtered.map((row) => row[field.key]),
                  })
                } else {
                  const { [field.key]: _, ...rest } = filters
                  onFiltersChange(rest)
                }
              }}
              className="h-8 text-sm"
            />
          </div>
        )

      default:
        return null
    }
  }

  const activeFilterCount = Object.keys(filters).filter((key) => {
    const val = filters[key]
    return val && (Array.isArray(val) ? val.length > 0 : Object.keys(val).length > 0)
  }).length

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 font-semibold text-foreground"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform ${isExpanded ? "" : "-rotate-90"}`}
          />
          Filters
          {activeFilterCount > 0 && (
            <span className="ml-2 px-2 py-0.5 text-xs font-bold bg-accent text-white rounded-full">
              {activeFilterCount}
            </span>
          )}
        </button>
        {activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearFilters}
            className="text-xs h-6"
          >
            Clear
          </Button>
        )}
      </div>

      {isExpanded && (
        <div className="space-y-6">
          {config.sections.map((section) => (
            <Card key={section.name} className="p-4 border border-card bg-card/30">
              <button
                onClick={() =>
                  setExpandedSections({
                    ...expandedSections,
                    [section.name]: !expandedSections[section.name],
                  })
                }
                className="flex items-center gap-2 w-full font-medium text-foreground mb-3"
              >
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    expandedSections[section.name] ? "" : "-rotate-90"
                  }`}
                />
                {section.name}
              </button>

              {expandedSections[section.name] && (
                <div className="space-y-4">
                  {section.fields
                    .map((key) => config.fields.find((f) => f.key === key)!)
                    .filter(Boolean)
                    .map((field) => renderFieldFilter(field))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
