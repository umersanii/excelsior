/**
 * Custom CSV parser for pivot-table format sales data
 * Handles the specific structure where outlets are column headers
 * with Sales 2024, Sales 2025, Diff, and diff % metrics
 */

export interface SalesDataRow {
  sapCode: string
  barcode: string
  description: string
  baseUOM: string
  orderUOM: string
  packSize: string
  regularVendor: string
  brand: string
  promotionSKU: string
  department: string
  l2: string
  l3: string
  l4: string
  l5: string
  l6: string
  consignment: string
  creationDate: string
  outletCode: string
  outletName: string
  sales2024: number
  sales2025: number
  difference: number
  differencePercent: number
  performance: "Positive" | "Negative" | "Neutral"
}

/**
 * Parse the pivot table CSV into normalized rows
 * @param csvText The raw CSV content
 * @param onProgress Optional callback for progress updates (stage, current, total)
 */
export function parseSalesPivotCSV(
  csvText: string, 
  onProgress?: (stage: string, current: number, total: number) => void
): SalesDataRow[] {
  console.log('🔍 Starting CSV parsing...');
  const lines = csvText.split('\n').filter(line => line.trim());
  console.log(`📄 Total lines: ${lines.length}`);
  
  onProgress?.('Analyzing CSV structure...', 10, 100);

  // CSV Structure:
  // Row 0: Empty (all commas)
  // Row 1: Outlet names (first 17 cells empty for product columns, then outlet names repeated 4x each)
  // Row 2: Column headers (SAP, Description, Brand... then Sales 2024, Sales 2025, Diff, diff % for each outlet)
  // Row 3+: Data rows

  // Find the row with "YTD Total" - that's the outlet names row
  let outletRowIndex = -1;
  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const line = lines[i];
    if (line.includes('YTD Total')) {
      outletRowIndex = i;
      break;
    }
  }

  if (outletRowIndex === -1) {
    throw new Error('Could not find row with outlet names (should contain "YTD Total")');
  }

  console.log(`Found outlet names at row index: ${outletRowIndex}`);
  onProgress?.('Parsing headers...', 20, 100);

  const outletHeaderCells = parseCSVLine(lines[outletRowIndex]);
  const metricHeaderCells = parseCSVLine(lines[outletRowIndex + 1]);
  
  console.log('Total cells in outlet row:', outletHeaderCells.length);
  console.log('Total cells in metric row:', metricHeaderCells.length);

  // First 17 columns are product info (SAP, Barcode, Description, Base UOM, Order UOM, Pack Size, 
  // Regular Vendor, Brand, Promotion SKU, L1-L6, Consignment, Creation Date)
  const PRODUCT_COLUMNS = 17;
  const productHeaders = metricHeaderCells.slice(0, PRODUCT_COLUMNS);
  console.log('Product headers:', productHeaders.slice(0, 10));
  
  // Extract outlet names from the outlet header row
  // Each outlet appears once in column N, followed by 3 empty cells (N+1, N+2, N+3)
  // These 4 columns correspond to: Sales 2024, Sales 2025, Diff, diff %
  const outlets: string[] = [];
  for (let i = PRODUCT_COLUMNS; i < outletHeaderCells.length; i += 4) {
    const outletName = outletHeaderCells[i]?.trim();
    // Skip empty cells and "YTD Total"
    if (outletName && !outletName.includes('YTD Total')) {
      outlets.push(outletName);
    }
  }

  console.log(`✅ Found ${outlets.length} outlets`);
  console.log('First 5 outlets:', outlets.slice(0, 5));
  console.log('Last 5 outlets:', outlets.slice(-5));
  
  onProgress?.('Extracting outlet data...', 30, 100);

  // Parse data rows (starting from row after metric headers)
  const dataStartIndex = outletRowIndex + 2;
  const dataRows = lines.slice(dataStartIndex);
  console.log(`Processing ${dataRows.length} data rows starting from index ${dataStartIndex}...`);

  // Parse data rows
  const normalizedData: SalesDataRow[] = [];
  const batchSize = 100; // Process in batches for progress updates

  for (let rowIdx = 0; rowIdx < dataRows.length; rowIdx++) {
    const line = dataRows[rowIdx];
    if (!line || line.trim() === "") continue;
    
    // Update progress every batch
    if (rowIdx % batchSize === 0) {
      const progress = 30 + Math.floor((rowIdx / dataRows.length) * 60);
      onProgress?.(`Processing rows ${rowIdx}/${dataRows.length}...`, progress, 100);
    }

    const values = parseCSVLine(line);
    
    if (values.length < PRODUCT_COLUMNS) {
      console.warn(`Row ${rowIdx} has only ${values.length} columns, skipping`);
      continue;
    }

    // Extract product information (first 17 columns)
    const [
      sapCode,
      barcode,
      description,
      baseUOM,
      orderUOM,
      packSize,
      regularVendor,
      brand,
      promotionSKU,
      department,
      l2,
      l3,
      l4,
      l5,
      l6,
      consignment,
      creationDate,
    ] = values;

    // Log first row for debugging
    if (rowIdx === 0) {
      console.log("First data row product info:", {
        sapCode: sapCode?.substring(0, 20),
        description: description?.substring(0, 20),
        brand: brand?.substring(0, 20),
        department: department?.substring(0, 20),
        totalCells: values.length
      });
    }

    // For each outlet, create a separate row
    for (let outletIdx = 0; outletIdx < outlets.length; outletIdx++) {
      const outletName = outlets[outletIdx];
      
      // Calculate column indices for this outlet's metrics
      // Each outlet has 4 columns starting at PRODUCT_COLUMNS + (outletIdx * 4)
      const baseIdx = PRODUCT_COLUMNS + (outletIdx * 4);
      const sales2024 = parseNumber(values[baseIdx]);
      const sales2025 = parseNumber(values[baseIdx + 1]);
      
      // Skip rows with no sales data early to save processing
      if (sales2024 === 0 && sales2025 === 0) continue;
      
      const difference = parseNumber(values[baseIdx + 2]);
      const differencePercent = parseNumber(values[baseIdx + 3]);

      // Determine performance
      let performance: "Positive" | "Negative" | "Neutral" = "Neutral";
      if (differencePercent > 0) performance = "Positive";
      else if (differencePercent < 0) performance = "Negative";

      // Extract outlet code and name (format: "A001 - Outlet Name")
      const outletParts = outletName.split(' - ');
      const outletCode = outletParts[0]?.trim() || '';
      const outletDisplayName = outletParts[1]?.trim() || outletParts[0]?.trim() || '';

      normalizedData.push({
        sapCode: sapCode?.toString().trim() || "",
        barcode: barcode?.toString().trim() || "",
        description: description?.toString().trim() || "",
        baseUOM: baseUOM?.toString().trim() || "",
        orderUOM: orderUOM?.toString().trim() || "",
        packSize: packSize?.toString().trim() || "",
        regularVendor: regularVendor?.toString().trim() || "",
        brand: brand?.toString().trim() || "",
        promotionSKU: promotionSKU?.toString().trim() || "",
        department: department?.toString().trim() || "",
        l2: l2?.toString().trim() || "",
        l3: l3?.toString().trim() || "",
        l4: l4?.toString().trim() || "",
        l5: l5?.toString().trim() || "",
        l6: l6?.toString().trim() || "",
        consignment: consignment?.toString().trim() || "",
        creationDate: creationDate?.toString().trim() || "",
        outletCode,
        outletName: outletDisplayName,
        sales2024,
        sales2025,
        difference,
        differencePercent,
        performance,
      });
    }
  }

  console.log(`✅ Created ${normalizedData.length} normalized rows from ${dataRows.length} data rows and ${outlets.length} outlets`);
  onProgress?.('Finalizing data...', 100, 100);

  return normalizedData;
}

/**
 * Parse a CSV line handling quoted values
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ""
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]

    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === "," && !inQuotes) {
      result.push(current.trim())
      current = ""
    } else {
      current += char
    }
  }

  result.push(current.trim())
  return result
}

/**
 * Parse string to number, handling empty values and formatting
 */
function parseNumber(value: any): number {
  if (value === null || value === undefined || value === "") return 0
  
  const str = value.toString().trim()
  if (str === "") return 0
  
  const num = Number.parseFloat(str)
  return Number.isNaN(num) ? 0 : num
}

/**
 * Get unique values for filter options
 */
export function getUniqueValues<T extends keyof SalesDataRow>(
  data: SalesDataRow[],
  field: T
): string[] {
  const values = new Set(data.map(row => String(row[field])).filter(v => v && v !== ""))
  return Array.from(values).sort()
}

/**
 * Get aggregated metrics from normalized data
 */
export function getAggregatedMetrics(data: SalesDataRow[]) {
  const totalSales2024 = data.reduce((sum, row) => sum + row.sales2024, 0)
  const totalSales2025 = data.reduce((sum, row) => sum + row.sales2025, 0)
  const totalDifference = totalSales2025 - totalSales2024
  const yoyGrowth = totalSales2024 > 0 ? (totalDifference / totalSales2024) * 100 : 0

  return {
    totalSales2024,
    totalSales2025,
    totalDifference,
    yoyGrowth,
    activeSKUs: new Set(data.map(r => r.sapCode)).size,
    activeOutlets: new Set(data.map(r => r.outletCode)).size,
    activeBrands: new Set(data.map(r => r.brand)).size,
  }
}
