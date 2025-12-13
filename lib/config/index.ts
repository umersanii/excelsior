/**
 * Central export point for all configuration
 * Import from this file instead of individual config files
 */

// KPI Configurations
export {
  defaultSalesKPIConfig,
  type KPIConfig,
  type KPIDefinition,
  getKPIById,
  calculateAllKPIs,
} from "./kpi-config"

// Filter Configurations
export {
  defaultSalesFilterConfig,
  type FilterConfig,
  type FilterField,
  getFilterFieldByKey,
  getFiltersForSection,
  getHierarchicalFilters,
  getFilterDependencies,
} from "./filter-config"

// Chart Configurations
export {
  defaultSalesChartConfig,
  type ChartConfig,
  type ChartDataConfig,
  type ChartType,
  getChartById,
  getAllCharts,
  sampleDataForCharts,
} from "./chart-config"

/**
 * Example of how to use exported configs:
 *
 * import { defaultSalesKPIConfig, defaultSalesFilterConfig } from "@/lib/config"
 *
 * // Use in components
 * <GenericKPICards data={data} config={defaultSalesKPIConfig} />
 * <GenericFilterPanel data={data} config={defaultSalesFilterConfig} {...} />
 */
