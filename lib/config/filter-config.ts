/**
 * Filter Configuration - Defines all available filters and their behavior
 */

export interface FilterField {
  key: string
  label: string
  type: "multi-select" | "numeric-range" | "search"
  description?: string
  hierarchyLevel?: number // For hierarchical filters (e.g., department -> l2 -> l3)
  dependsOn?: string[] // Other filter keys this depends on
}

export interface FilterConfig {
  fields: FilterField[]
  sections: {
    name: string
    fields: string[]
    defaultExpanded?: boolean
  }[]
}

/**
 * Default Sales Filter Configuration
 */
export const defaultSalesFilterConfig: FilterConfig = {
  fields: [
    {
      key: "brand",
      label: "Brand",
      type: "multi-select",
      description: "Filter by product brand",
    },
    {
      key: "regularVendor",
      label: "Vendor",
      type: "multi-select",
      description: "Filter by vendor name",
    },
    {
      key: "department",
      label: "Department",
      type: "multi-select",
      hierarchyLevel: 0,
      description: "Filter by department",
    },
    {
      key: "l2",
      label: "Category L2",
      type: "multi-select",
      hierarchyLevel: 1,
      dependsOn: ["department"],
      description: "Filter by L2 category",
    },
    {
      key: "l3",
      label: "Category L3",
      type: "multi-select",
      hierarchyLevel: 2,
      dependsOn: ["department", "l2"],
      description: "Filter by L3 category",
    },
    {
      key: "l4",
      label: "Category L4",
      type: "multi-select",
      hierarchyLevel: 3,
      dependsOn: ["department", "l2", "l3"],
      description: "Filter by L4 category",
    },
    {
      key: "l5",
      label: "Category L5",
      type: "multi-select",
      hierarchyLevel: 4,
      dependsOn: ["department", "l2", "l3", "l4"],
      description: "Filter by L5 category",
    },
    {
      key: "l6",
      label: "Category L6",
      type: "multi-select",
      hierarchyLevel: 5,
      dependsOn: ["department", "l2", "l3", "l4", "l5"],
      description: "Filter by L6 category",
    },
    {
      key: "promotionSKU",
      label: "Promotion SKU",
      type: "multi-select",
      description: "Filter by promotion SKU",
    },
    {
      key: "sapCode",
      label: "SAP Code",
      type: "search",
      description: "Filter by SAP code",
    },
    {
      key: "packSize",
      label: "Pack Size",
      type: "multi-select",
      description: "Filter by pack size",
    },
    {
      key: "baseUOM",
      label: "Base UOM",
      type: "multi-select",
      description: "Filter by unit of measurement",
    },
    {
      key: "performance",
      label: "Performance",
      type: "multi-select",
      description: "Filter by performance (Positive/Negative/Neutral)",
    },
    {
      key: "sales2024_range",
      label: "2024 Sales Range",
      type: "numeric-range",
      description: "Filter by 2024 sales value range",
    },
    {
      key: "sales2025_range",
      label: "2025 Sales Range",
      type: "numeric-range",
      description: "Filter by 2025 sales value range",
    },
  ],
  sections: [
    {
      name: "General",
      fields: ["brand", "regularVendor"],
      defaultExpanded: true,
    },
    {
      name: "Hierarchy",
      fields: ["department", "l2", "l3", "l4", "l5", "l6"],
      defaultExpanded: false,
    },
    {
      name: "Products",
      fields: ["promotionSKU", "sapCode", "packSize", "baseUOM"],
      defaultExpanded: true,
    },
    {
      name: "Performance",
      fields: ["performance"],
      defaultExpanded: false,
    },
    {
      name: "Ranges",
      fields: ["sales2024_range", "sales2025_range"],
      defaultExpanded: false,
    },
  ],
}

/**
 * Get filter field by key
 */
export function getFilterFieldByKey(config: FilterConfig, key: string): FilterField | undefined {
  return config.fields.find((field) => field.key === key)
}

/**
 * Get filters for a section
 */
export function getFiltersForSection(config: FilterConfig, sectionName: string): FilterField[] {
  const section = config.sections.find((s) => s.name === sectionName)
  if (!section) return []
  return section.fields.map((key) => getFilterFieldByKey(config, key)!).filter(Boolean)
}

/**
 * Get hierarchical filters in order
 */
export function getHierarchicalFilters(config: FilterConfig): FilterField[] {
  return config.fields
    .filter((f) => f.hierarchyLevel !== undefined)
    .sort((a, b) => (a.hierarchyLevel ?? 0) - (b.hierarchyLevel ?? 0))
}

/**
 * Check if a filter depends on another
 */
export function getFilterDependencies(config: FilterConfig, filterKey: string): string[] {
  const field = getFilterFieldByKey(config, filterKey)
  return field?.dependsOn || []
}
