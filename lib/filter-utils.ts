/**
 * Filter utilities
 * Reusable functions for applying filters to data
 */

export interface FilterValue {
  [key: string]: any
}

/**
 * Apply single filter to data
 */
export function applyFilter(
  data: any[],
  filterKey: string,
  filterValue: any
): any[] {
  // Handle range filters
  if (filterKey.endsWith("_range")) {
    const columnName = filterKey.replace("_range", "")
    return data.filter((row) => {
      const value = row[columnName]
      if (typeof value !== "number") return true
      return value >= filterValue.min && value <= filterValue.max
    })
  }

  // Handle empty filters
  if (!filterValue || filterValue.length === 0) return data

  // Handle multi-select filters
  if (Array.isArray(filterValue)) {
    return data.filter((row) => filterValue.includes(row[filterKey]))
  }

  // Handle single value filters
  return data.filter((row) => row[filterKey] === filterValue)
}

/**
 * Apply multiple filters to data
 */
export function applyFilters(
  data: any[],
  filters: Record<string, any>
): any[] {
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
}

/**
 * Get unique values for a field, optionally filtered by other criteria
 */
export function getUniqueValues(
  data: any[],
  field: string,
  filterBy?: Record<string, any>
): any[] {
  let filtered = data
  if (filterBy) {
    filtered = applyFilters(data, filterBy)
  }

  return [
    ...new Set(
      filtered
        .map((row) => row[field])
        .filter((v) => v !== "" && v !== null && v !== undefined)
    ),
  ].sort()
}

/**
 * Get unique values for hierarchical filters
 */
export function getHierarchicalUniqueValues(
  data: any[],
  field: string,
  hierarchy: string[],
  currentFilters: Record<string, any>
): any[] {
  const currentIndex = hierarchy.indexOf(field)

  if (currentIndex === -1) {
    return getUniqueValues(data, field)
  }

  // Build filter for all previous levels
  const previousLevelFilters: Record<string, any> = {}
  for (let i = 0; i < currentIndex; i++) {
    const levelField = hierarchy[i]
    if (currentFilters[levelField] && currentFilters[levelField].length > 0) {
      previousLevelFilters[levelField] = currentFilters[levelField]
    }
  }

  return getUniqueValues(data, field, previousLevelFilters)
}

/**
 * Count filtered results
 */
export function countFiltered(
  data: any[],
  filters: Record<string, any>
): number {
  return applyFilters(data, filters).length

}

/**
 * Get filter statistics
 */
export function getFilterStats(
  data: any[],
  field: string
): { total: number; unique: number } {
  return {
    total: data.length,
    unique: getUniqueValues(data, field).length,
  }
}

/**
 * Validate if filter value is valid for field
 */
export function isValidFilterValue(
  value: any,
  fieldType: "multi-select" | "numeric-range" | "search"
): boolean {
  switch (fieldType) {
    case "multi-select":
      return Array.isArray(value) && value.length > 0
    case "numeric-range":
      return value && typeof value.min === "number" && typeof value.max === "number"
    case "search":
      return typeof value === "string" && value.length > 0
    default:
      return false
  }
}
