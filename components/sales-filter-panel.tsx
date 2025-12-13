"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { ChevronDown } from "lucide-react"

interface SalesFilterPanelProps {
  data: any[]
  filters: Record<string, any>
  onFiltersChange: (filters: Record<string, any>) => void
}

export default function SalesFilterPanel({ data, filters, onFiltersChange }: SalesFilterPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    general: true,
    vendor: true,
    levels: false,
    products: true,
    performance: false,
    ranges: false,
  })
  const [numericRanges, setNumericRanges] = useState<Record<string, { min: string; max: string }>>({})
  const [searchTerms, setSearchTerms] = useState<Record<string, string>>({})

  // Pre-compute vendor list with both name and ID for fast lookups
  const vendorList = useMemo(() => {
    const vendors = new Map<string, { name: string; id: string }>();
    const seen = new Set<string>();

    data.forEach((row) => {
      if (row.regularVendor && !seen.has(row.regularVendor)) {
        vendors.set(row.regularVendor.toLowerCase(), {
          name: row.regularVendor,
          id: row.vendorId || "",
        });
        seen.add(row.regularVendor);
      }
    });

    return Array.from(vendors.values());
  }, [data])

  // Memoize unique values extraction to prevent recalculation
  const uniqueValueCache = useMemo(() => {
    const cache: Record<string, any[]> = {}
    const columns = ["brand", "regularVendor", "department", "l2", "l3", "l4", "l5", "l6",
                     "promotionSKU", "sapCode", "packSize", "baseUOM", "performance"]

    columns.forEach(column => {
      cache[column] = [...new Set(data.map((row) => row[column]))]
        .filter((v) => v !== "" && v !== null && v !== undefined)
        .sort()
    })

    return cache
  }, [data])

  const getUniqueValues = (column: string) => {
    return uniqueValueCache[column] || []
  }

  // Get unique values for hierarchical levels based on previous level selections
  const getHierarchicalValues = (column: string) => {
    // Define the hierarchy order
    const hierarchy = ["department", "l2", "l3", "l4", "l5", "l6"]
    const currentIndex = hierarchy.indexOf(column)

    if (currentIndex === -1) {
      return getUniqueValues(column)
    }

    // Filter data based on all previous level selections
    let filteredData = [...data]
    for (let i = 0; i < currentIndex; i++) {
      const levelColumn = hierarchy[i]
      if (filters[levelColumn] && filters[levelColumn].length > 0) {
        filteredData = filteredData.filter((row) => filters[levelColumn].includes(row[levelColumn]))
      }
    }

    return [...new Set(filteredData.map((row) => row[column]))]
      .filter((v) => v !== "" && v !== null && v !== undefined)
      .sort()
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

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }))
  }

  const filterSections = [
    {
      id: "general",
      title: "General Filters",
      filters: [
        { label: "Brand", column: "brand" },
        { label: "Department", column: "department" },
      ],
    },
    {
      id: "vendor",
      title: "Vendor Search",
      isVendorSearch: true,
    },
    {
      id: "levels",
      title: "Level Filters",
      filters: [
        { label: "Level 1", column: "department" },
        { label: "Level 2", column: "l2" },
        { label: "Level 3", column: "l3" },
        { label: "Level 4", column: "l4" },
        { label: "Level 5", column: "l5" },
        { label: "Level 6", column: "l6" },
      ],
    },
    {
      id: "products",
      title: "Product Filters",
      filters: [
        { label: "Promotion SKU", column: "promotionSKU" },
        { label: "Product (SAP Code)", column: "sapCode" },
        { label: "Pack Size", column: "packSize" },
        { label: "Base UOM", column: "baseUOM" },
      ],
    },
    {
      id: "performance",
      title: "Performance Filters",
      filters: [
        { label: "Performance", column: "performance" },
      ],
    },
    {
      id: "ranges",
      title: "Numeric Ranges",
      ranges: [
        { label: "Sales 2024", column: "sales2024" },
        { label: "Sales 2025", column: "sales2025" },
        { label: "Difference", column: "difference" },
        { label: "Difference %", column: "differencePercent" },
      ],
    },
  ]

  const activeFilterCount = Object.keys(filters).filter((k) => !k.endsWith("_range")).length

  return (
    <Card className="bg-card border border-border p-0 sticky top-32 max-h-[calc(100vh-160px)] overflow-hidden flex flex-col">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between w-full px-5 py-4 border-b border-border hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-foreground text-sm uppercase tracking-wide">Filters</h3>
          {activeFilterCount > 0 && (
            <span className="px-2 py-0.5 bg-accent text-accent-foreground text-xs font-bold rounded-full">
              {activeFilterCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {Object.keys(filters).length > 0 && (
            <Button
              onClick={(e) => {
                e.stopPropagation()
                onFiltersChange({})
                setNumericRanges({})
              }}
              variant="outline"
              className="h-6 px-2 bg-transparent hover:bg-destructive/10 text-foreground border-border/50 text-xs font-semibold"
            >
              Clear
            </Button>
          )}
          <ChevronDown
            className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${isExpanded ? "" : "-rotate-90"}`}
          />
        </div>
      </button>

      {isExpanded && (
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {filterSections.map((section) => (
            <div key={section.id}>
              <button
                onClick={() => toggleSection(section.id)}
                className="flex items-center gap-2 w-full text-xs font-semibold text-foreground uppercase tracking-wider mb-3 hover:text-accent transition-colors"
              >
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-200 ${expandedSections[section.id] ? "" : "-rotate-90"}`}
                />
                {section.title}
              </button>

              {expandedSections[section.id] && (
                <div className="space-y-3 ml-1">
                  {/* Special Vendor Search */}
                  {"isVendorSearch" in section && section.isVendorSearch && (
                    <div className="space-y-3">
                      <div className="p-3 bg-muted/30 rounded border border-border/50 space-y-3">
                        <div>
                          <label className="text-xs font-medium text-foreground mb-2 block">Search by Name or ID</label>
                          <Input
                            type="text"
                            placeholder="Enter vendor name or ID..."
                            value={searchTerms["vendor"] || ""}
                            onChange={(e) => {
                              setSearchTerms({ ...searchTerms, vendor: e.target.value });
                            }}
                            className="h-8 text-xs bg-background/50"
                          />
                        </div>

                        {(() => {
                          const searchValue = searchTerms["vendor"]?.toLowerCase().trim() || "";
                          const matchingVendors = searchValue
                            ? vendorList.filter(vendor =>
                                vendor.name.toLowerCase().includes(searchValue) ||
                                vendor.id.toLowerCase().includes(searchValue)
                              )
                            : vendorList.slice(0, 8); // Show first 8 by default

                          return (
                            <div>
                              {matchingVendors.length > 0 ? (
                                <div className="space-y-2">
                                  <div className="text-xs text-muted-foreground font-medium">
                                    {searchValue ? `${matchingVendors.length} vendor${matchingVendors.length > 1 ? "s" : ""} found` : `Showing 8 of ${vendorList.length} vendors`}
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {matchingVendors.map((vendor) => (
                                      <button
                                        key={vendor.name}
                                        onClick={() => {
                                          const current = filters.regularVendor || [];
                                          const newValues = current.includes(vendor.name)
                                            ? current.filter((v: any) => v !== vendor.name)
                                            : [...current, vendor.name];

                                          const newFilters = { ...filters };
                                          if (newValues.length === 0) {
                                            delete newFilters.regularVendor;
                                          } else {
                                            newFilters.regularVendor = newValues;
                                          }
                                          onFiltersChange(newFilters);
                                        }}
                                        className={`px-2.5 py-1.5 rounded text-xs font-medium transition-all duration-200 ${
                                          filters.regularVendor?.includes(vendor.name)
                                            ? "bg-accent text-accent-foreground shadow-md"
                                            : "bg-muted text-muted-foreground hover:bg-muted/80 border border-transparent hover:border-border"
                                        }`}
                                        title={vendor.id ? `ID: ${vendor.id}` : "No ID"}
                                      >
                                        {vendor.name.substring(0, 20)}
                                      </button>
                                    ))}
                                  </div>
                                  {searchValue && matchingVendors.length > 8 && (
                                    <div className="text-xs text-muted-foreground">
                                      +{matchingVendors.length - 8} more
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="text-xs text-destructive">
                                  No vendors found matching "{searchValue}"
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )}                  {"filters" in section &&
                    section.filters &&
                    section.filters.map((filter) => {
                      const columnExists = data.some((row) => row[filter.column] !== undefined)
                      if (!columnExists) return null

                      // Check if this is a hierarchical level filter
                      const isHierarchicalLevel = ["department", "l2", "l3", "l4", "l5", "l6"].includes(filter.column)
                      const hierarchy = ["department", "l2", "l3", "l4", "l5", "l6"]
                      const currentIndex = hierarchy.indexOf(filter.column)

                      // For hierarchical levels, check if previous level is selected
                      if (isHierarchicalLevel && currentIndex > 0) {
                        const previousLevel = hierarchy[currentIndex - 1]
                        const hasPreviousSelection = filters[previousLevel] && filters[previousLevel].length > 0

                        if (!hasPreviousSelection) {
                          return (
                            <div key={filter.column} className="opacity-50">
                              <label className="text-xs text-muted-foreground mb-2 block font-medium">
                                {filter.label}
                              </label>
                              <p className="text-xs text-muted-foreground italic">
                                Select {hierarchy[currentIndex - 1] === "department" ? "Level 1" : `Level ${currentIndex}`} first
                              </p>
                            </div>
                          )
                        }
                      }

                      const uniqueValues = isHierarchicalLevel
                        ? getHierarchicalValues(filter.column)
                        : getUniqueValues(filter.column)

                      const searchTerm = searchTerms[filter.column] || ""
                      const filtered = uniqueValues.filter((v) =>
                        String(v).toLowerCase().includes(searchTerm.toLowerCase()),
                      )

                      // Don't show if no values available
                      if (filtered.length === 0) return null

                      return (
                        <div key={filter.column}>
                          <label className="text-xs text-muted-foreground mb-2 block font-medium">{filter.label}</label>
                          <Input
                            type="text"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerms({ ...searchTerms, [filter.column]: e.target.value })}
                            className="h-7 text-xs mb-2 bg-background/50"
                          />
                          <div className="flex flex-wrap gap-2">
                            {(filtered as string[]).slice(0, 8).map((value) => (
                              <button
                                key={value}
                                onClick={() => {
                                  const current = filters[filter.column] || []
                                  const newValues = current.includes(value)
                                    ? current.filter((v: any) => v !== value)
                                    : [...current, value]
                                  handleFilterChange(filter.column, newValues)
                                }}
                                className={`px-2.5 py-1.5 rounded text-xs font-medium transition-all duration-200 ${
                                  filters[filter.column]?.includes(value)
                                    ? "bg-accent text-accent-foreground shadow-md"
                                    : "bg-muted text-muted-foreground hover:bg-muted/80 border border-transparent hover:border-border"
                                }`}
                              >
                                {String(value).substring(0, 14)}
                              </button>
                            ))}
                            {filtered.length > 8 && (
                              <span className="text-xs text-muted-foreground px-2 py-1">
                                +{filtered.length - 8} more
                              </span>
                            )}
                          </div>
                        </div>
                      )
                    })}

                  {"ranges" in section &&
                    section.ranges &&
                    section.ranges.map((range) => {
                      const columnExists = data.some((row) => row[range.column] !== undefined)
                      if (!columnExists) return null

                      return (
                        <div key={range.column} className="p-3 bg-muted/30 rounded border border-border/50">
                          <label className="text-xs font-medium text-foreground mb-2 block">{range.label}</label>
                          <div className="flex gap-2 items-center">
                            <Input
                              type="number"
                              placeholder="Min"
                              value={numericRanges[range.column]?.min || ""}
                              onChange={(e) => handleRangeChange(range.column, "min", e.target.value)}
                              className="h-7 text-xs bg-background/50"
                            />
                            <span className="text-xs text-muted-foreground">–</span>
                            <Input
                              type="number"
                              placeholder="Max"
                              value={numericRanges[range.column]?.max || ""}
                              onChange={(e) => handleRangeChange(range.column, "max", e.target.value)}
                              className="h-7 text-xs bg-background/50"
                            />
                          </div>
                        </div>
                      )
                    })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
