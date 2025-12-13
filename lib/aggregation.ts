/**
 * Data aggregation utilities
 * Reusable functions for calculating common metrics
 */

export interface AggregationResult {
  name: string
  [key: string]: any
}

/**
 * Group data by a single field and sum numeric columns
 */
export function groupAndSum(
  data: any[],
  groupByField: string,
  sumFields: string[] = ["sales2024", "sales2025"]
): AggregationResult[] {
  const grouped: Record<string, Record<string, number>> = {}

  data.forEach((row) => {
    const key = row[groupByField] || "Unknown"
    if (!grouped[key]) {
      grouped[key] = {}
      sumFields.forEach((field) => {
        grouped[key][field] = 0
      })
    }

    sumFields.forEach((field) => {
      grouped[key][field] += row[field] || 0
    })
  })

  return Object.entries(grouped).map(([name, values]) => ({
    name,
    ...values,
  }))
}

/**
 * Group data by multiple fields (hierarchical)
 */
export function groupByHierarchy(
  data: any[],
  groupByFields: string[],
  sumFields: string[] = ["sales2024", "sales2025"]
): AggregationResult[] {
  const grouped: Record<string, Record<string, number>> = {}

  data.forEach((row) => {
    const keys = groupByFields.map((field) => row[field] || "Unknown")
    const key = keys.join(" > ")

    if (!grouped[key]) {
      grouped[key] = {}
      sumFields.forEach((field) => {
        grouped[key][field] = 0
      })
    }

    sumFields.forEach((field) => {
      grouped[key][field] += row[field] || 0
    })
  })

  return Object.entries(grouped).map(([name, values]) => ({
    name,
    ...values,
  }))
}

/**
 * Calculate derived metrics for aggregated data
 */
export function addDerivedMetrics(
  data: AggregationResult[],
  baseField1 = "sales2024",
  baseField2 = "sales2025"
): AggregationResult[] {
  return data.map((row) => ({
    ...row,
    difference: (row[baseField2] || 0) - (row[baseField1] || 0),
    differencePercent:
      (row[baseField1] || 0) > 0
        ? (((row[baseField2] || 0) - (row[baseField1] || 0)) / (row[baseField1] || 0)) * 100
        : 0,
  }))
}

/**
 * Filter data by condition
 */
export function filterByCondition(
  data: any[],
  condition: (row: any) => boolean
): any[] {
  return data.filter(condition)
}

/**
 * Sort data by field
 */
export function sortBy(
  data: any[],
  field: string,
  direction: "asc" | "desc" = "desc"
): any[] {
  const sorted = [...data].sort((a, b) => {
    const aVal = a[field] ?? 0
    const bVal = b[field] ?? 0
    return typeof aVal === "number"
      ? direction === "desc"
        ? bVal - aVal
        : aVal - bVal
      : direction === "desc"
        ? String(bVal).localeCompare(String(aVal))
        : String(aVal).localeCompare(String(bVal))
  })
  return sorted
}

/**
 * Limit results to top N
 */
export function limitResults(data: any[], limit: number): any[] {
  return data.slice(0, limit)
}

/**
 * Calculate percentile
 */
export function calculatePercentile(data: any[], field: string, percentile: number): number {
  const sorted = [...data]
    .map((row) => row[field] || 0)
    .sort((a, b) => a - b)

  const index = Math.ceil((percentile / 100) * sorted.length) - 1
  return sorted[Math.max(0, index)] || 0
}

/**
 * Calculate statistics for a numeric field
 */
export function calculateStats(data: any[], field: string) {
  const values = data.map((row) => row[field] || 0).filter((v) => typeof v === "number")

  if (values.length === 0) {
    return { min: 0, max: 0, avg: 0, median: 0, sum: 0, count: 0 }
  }

  const sum = values.reduce((a, b) => a + b, 0)
  const avg = sum / values.length
  const sorted = [...values].sort((a, b) => a - b)
  const median = sorted.length % 2 === 0
    ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    : sorted[Math.floor(sorted.length / 2)]

  return {
    min: Math.min(...values),
    max: Math.max(...values),
    avg,
    median,
    sum,
    count: values.length,
  }
}

/**
 * Create pivot table from flat data
 */
export function createPivotTable(
  data: any[],
  rowField: string,
  columnField: string,
  valueField: string = "sales2025"
): Record<string, Record<string, number>> {
  const pivot: Record<string, Record<string, number>> = {}

  data.forEach((row) => {
    const rowKey = row[rowField] || "Unknown"
    const colKey = row[columnField] || "Unknown"
    const value = row[valueField] || 0

    if (!pivot[rowKey]) {
      pivot[rowKey] = {}
    }
    pivot[rowKey][colKey] = (pivot[rowKey][colKey] || 0) + value
  })

  return pivot
}
