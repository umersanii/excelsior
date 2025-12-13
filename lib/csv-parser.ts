/**
 * Custom CSV parser for sales data
 * Handles both pivot-table format (outlets as columns) and flat format (single row per product)
 */

export interface SalesDataRow {
  sapCode: string
  barcode: string
  description: string
  baseUOM: string
  orderUOM: string
  packSize: string
  vendorId: string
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
 * Parse CSV rows properly handling multiline quoted fields
 */
function parseCSVRows(csvText: string): string[] {
  const rows: string[] = [];
  let currentRow = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      inQuotes = !inQuotes;
      currentRow += char;
    } else if (char === '\n' && !inQuotes) {
      // End of row - only if we're not inside quotes
      if (currentRow.trim()) {
        rows.push(currentRow);
      }
      currentRow = '';
    } else {
      currentRow += char;
    }
  }

  // Don't forget the last row
  if (currentRow.trim()) {
    rows.push(currentRow);
  }

  return rows;
}

/**
 * Detect CSV format and parse accordingly
 * @param csvText The raw CSV content
 * @param onProgress Optional callback for progress updates (stage, current, total)
 */
export function parseSalesPivotCSV(
  csvText: string,
  onProgress?: (stage: string, current: number, total: number) => void
): SalesDataRow[] {
  console.log('🔍 Starting CSV parsing...');
  const lines = parseCSVRows(csvText);
  console.log(`📄 Total lines: ${lines.length}`);

  onProgress?.('Analyzing CSV structure...', 10, 100);

  // Detect format by checking first few lines
  const isPivotFormat = lines.some((line, idx) => idx < 5 && line.includes('YTD Total'));

  if (isPivotFormat) {
    console.log('📊 Detected PIVOT format (outlets as columns)');
    return parsePivotFormat(csvText, lines, onProgress);
  } else {
    console.log('📊 Detected FLAT format (single row per product)');
    return parseFlatFormat(csvText, lines, onProgress);
  }
}

/**
 * Parse flat format CSV (Big_small.csv style)
 * Structure:
 * - Rows 1-3: Empty/headers
 * - Row 4: Year groupings (2025, 2024, Diff, Diff%)
 * - Row 5: Column names
 * - Rows 6+: Data
 */
function parseFlatFormat(
  csvText: string,
  lines: string[],
  onProgress?: (stage: string, current: number, total: number) => void
): SalesDataRow[] {
  // Find header row (contains "SAP" and column names)
  let headerRowIndex = -1;
  for (let i = 0; i < Math.min(10, lines.length); i++) {
    const line = lines[i];
    if (line.includes('SAP') && line.includes('Description') && line.includes('Sales 2025')) {
      headerRowIndex = i;
      break;
    }
  }

  if (headerRowIndex === -1) {
    throw new Error('Could not find header row in flat format CSV');
  }

  console.log(`Found header at row index: ${headerRowIndex}`);
  onProgress?.('Parsing flat format headers...', 20, 100);

  const headers = parseCSVLine(lines[headerRowIndex]);
  console.log('Headers:', headers.slice(0, 20));

  // Map column indices
  const colMap: Record<string, number> = {};
  headers.forEach((h, idx) => {
    const header = h.trim().toLowerCase();
    if (header === 'sap') colMap.sapCode = idx;
    else if (header === 'barcode') colMap.barcode = idx;
    else if (header === 'legacy') colMap.legacy = idx;
    else if (header === 'description') colMap.description = idx;
    else if (header === 'l1') colMap.l1 = idx;
    else if (header === 'l2') colMap.l2 = idx;
    else if (header === 'l3') colMap.l3 = idx;
    else if (header === 'l4') colMap.l4 = idx;
    else if (header === 'l5') colMap.l5 = idx;
    else if (header === 'l6') colMap.l6 = idx;
    else if (header === 'vendor #' || header === 'vendor #') colMap.vendorNum = idx;
    else if (header === 'vendor name') colMap.vendorName = idx;
    else if (header === 'brand') colMap.brand = idx;
    else if (header === 'promo') colMap.promo = idx;
    else if (header === 'parent vendor') colMap.parentVendor = idx;
    else if (header === 'sales 2025') colMap.sales2025 = idx;
    else if (header === 'sales 2024') colMap.sales2024 = idx;
    else if (header === 'sales' || header === 'sales ') {
      // Handle "Diff" section - Sales column
      if (!colMap.diffSales && idx > (colMap.sales2024 || 0)) {
        colMap.diffSales = idx;
      }
    }
  });

  console.log('Column mapping:', colMap);

  const normalizedData: SalesDataRow[] = [];
  const dataStartIndex = headerRowIndex + 1;
  const dataRows = lines.slice(dataStartIndex);

  console.log(`Processing ${dataRows.length} flat format data rows...`);

  for (let rowIdx = 0; rowIdx < dataRows.length; rowIdx++) {
    const line = dataRows[rowIdx];
    if (!line || line.trim() === "") continue;

    if (rowIdx % 100 === 0) {
      const progress = 30 + Math.floor((rowIdx / dataRows.length) * 60);
      onProgress?.(`Processing rows ${rowIdx}/${dataRows.length}...`, progress, 100);
    }

    const values = parseCSVLine(line);

    const sales2024 = parseNumber(values[colMap.sales2024]);
    const sales2025 = parseNumber(values[colMap.sales2025]);

    // Calculate difference
    const difference = sales2025 - sales2024;
    const differencePercent = sales2024 !== 0 ? (difference / sales2024) * 100 : 0;

    // Skip rows with no sales data
    if (sales2024 === 0 && sales2025 === 0) continue;

    let performance: "Positive" | "Negative" | "Neutral" = "Neutral";
    if (differencePercent > 0) performance = "Positive";
    else if (differencePercent < 0) performance = "Negative";

    normalizedData.push({
      sapCode: values[colMap.sapCode]?.toString().trim() || "",
      barcode: values[colMap.barcode]?.toString().trim() || "",
      description: values[colMap.description]?.toString().trim() || "",
      baseUOM: "", // Not in flat format
      orderUOM: "", // Not in flat format
      packSize: "", // Not in flat format
      vendorId: values[colMap.vendorNum]?.toString().trim() || "",
      regularVendor: values[colMap.vendorName]?.toString().trim() || "",
      brand: values[colMap.brand]?.toString().trim() || "",
      promotionSKU: values[colMap.promo]?.toString().trim() || "",
      department: values[colMap.l1]?.toString().trim() || "",
      l2: values[colMap.l2]?.toString().trim() || "",
      l3: values[colMap.l3]?.toString().trim() || "",
      l4: values[colMap.l4]?.toString().trim() || "",
      l5: values[colMap.l5]?.toString().trim() || "",
      l6: values[colMap.l6]?.toString().trim() || "",
      consignment: "", // Not in flat format
      creationDate: "", // Not in flat format
      outletCode: "ALL", // Flat format is aggregated across all outlets
      outletName: "All Outlets",
      sales2024,
      sales2025,
      difference,
      differencePercent,
      performance,
    });
  }

  console.log(`✅ Created ${normalizedData.length} rows from flat format`);
  onProgress?.('Finalizing data...', 100, 100);

  return normalizedData;
}

/**
 * Parse pivot format CSV (Template-Sample.csv style)
 * Structure:
 * - Row 0: Empty
 * - Row 1: Outlet names (repeated 4x)
 * - Row 2: Column headers
 * - Rows 3+: Data
 */
function parsePivotFormat(
  csvText: string,
  lines: string[],
  onProgress?: (stage: string, current: number, total: number) => void
): SalesDataRow[] {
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

  // First 18 columns are product info (SAP, Barcode, Description, Base UOM, Order UOM, Pack Size,
  // Vendor ID, Regular Vendor, Brand, Promotion SKU, L1-L6, Consignment, Creation Date)
  const PRODUCT_COLUMNS = 18;
  const productHeaders = metricHeaderCells.slice(0, PRODUCT_COLUMNS);
  console.log('Product headers:', productHeaders.slice(0, 10));

  // Extract outlet names from the outlet header row
  // Pattern: YTD Total at position 17, then outlet names at 21, 25, 29, 33, etc. (every 4 columns)
  // For some outlets, the name may be repeated across multiple cells due to CSV formatting
  const outlets: string[] = [];
  const seenOutlets = new Set<string>();

  // Start from column 21 (first outlet) and iterate every 4 columns
  for (let i = PRODUCT_COLUMNS + 4; i < outletHeaderCells.length; i += 4) {
    const outletName = outletHeaderCells[i]?.trim();
    // Skip empty cells and duplicates
    if (outletName && outletName.length > 0 && !seenOutlets.has(outletName)) {
      outlets.push(outletName);
      seenOutlets.add(outletName);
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

    // Extract product information (first 18 columns)
    const [
      sapCode,
      barcode,
      description,
      baseUOM,
      orderUOM,
      packSize,
      vendorId,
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
      // First outlet metrics are at columns 17-20 (Sales 2024 at 17)
      // Second outlet metrics are at columns 21-24 (Sales 2024 at 21)
      // Pattern: baseIdx = 17 + (outletIdx + 1) * 4
      const baseIdx = PRODUCT_COLUMNS + (outletIdx + 1) * 4;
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
        vendorId: vendorId?.toString().trim() || "",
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
