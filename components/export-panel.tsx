"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import html2canvas from "html2canvas"

interface ExportPanelProps {
  data: any[]
  columns: string[]
  chartsRef?: React.RefObject<HTMLDivElement>
  kpisRef?: React.RefObject<HTMLDivElement>
}

export default function ExportPanel({ data, columns, chartsRef, kpisRef }: ExportPanelProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [exportFormat, setExportFormat] = useState<"csv" | "pdf" | "json" | null>(null)

  // Calculate KPI metrics for PDF
  const kpis = useMemo(() => {
    if (data.length === 0) {
      return {
        sales2024: 0,
        sales2025: 0,
        yoyGrowth: 0,
        totalDifference: 0,
        activeSKUs: 0,
        totalRecords: 0,
      }
    }

    const sales2024 = data.reduce((sum, row) => sum + (row.sales2024 || 0), 0)
    const sales2025 = data.reduce((sum, row) => sum + (row.sales2025 || 0), 0)
    const totalDifference = sales2025 - sales2024
    const yoyGrowth = sales2024 > 0 ? ((sales2025 - sales2024) / sales2024) * 100 : 0
    const activeSKUs = new Set(data.map((row) => row.sapCode)).size

    return {
      sales2024,
      sales2025,
      yoyGrowth,
      totalDifference,
      activeSKUs,
      totalRecords: data.length,
    }
  }, [data])

  const exportToCSV = () => {
    if (data.length === 0) return

    setIsExporting(true)
    try {
      // Create CSV header
      const header = columns.join(",")

      // Create CSV rows
      const rows = data.map((row) =>
        columns
          .map((col) => {
            const value = row[col]
            const stringValue = String(value)
            // Escape quotes and wrap in quotes if contains comma
            return stringValue.includes(",") || stringValue.includes('"')
              ? `"${stringValue.replace(/"/g, '""')}"`
              : stringValue
          })
          .join(","),
      )

      const csv = [header, ...rows].join("\n")

      // Create blob and download
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
      const link = document.createElement("a")
      const url = URL.createObjectURL(blob)

      link.setAttribute("href", url)
      link.setAttribute("download", `sales-data-${new Date().toISOString().split("T")[0]}.csv`)
      link.style.visibility = "hidden"

      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } finally {
      setIsExporting(false)
      setExportFormat(null)
    }
  }

  const exportToPDF = async () => {
    if (data.length === 0) return

    setIsExporting(true)
    setExportFormat("pdf")

    try {
      const doc = new jsPDF("l", "mm", "a4") // Landscape for better table fit
      const pageWidth = doc.internal.pageSize.getWidth()
      const pageHeight = doc.internal.pageSize.getHeight()

      // ===== PAGE 1: Cover & KPIs =====
      // Header with logo
      doc.setDrawColor(0, 0, 0)
      doc.setLineWidth(0.5)
      doc.line(0, 30, pageWidth, 30)

      // Add logo
      try {
        const logoPath = "/assets/logo_tagline.png"
        const logoImg = await fetch(logoPath).then(r => r.blob()).then(blob => {
          return new Promise<string>((resolve) => {
            const reader = new FileReader()
            reader.onloadend = () => resolve(reader.result as string)
            reader.readAsDataURL(blob)
          })
        })
        doc.addImage(logoImg, "PNG", 20, 8, 40, 18)
      } catch (error) {
        // Fallback to text if logo fails
        doc.setFontSize(24)
        doc.setFont("helvetica", "bold")
        doc.setTextColor(0, 0, 0)
        doc.text("Excel-sior", 20, 20)
      }

      // Title
      doc.setFontSize(20)
      doc.setFont("helvetica", "bold")
      doc.setTextColor(0, 0, 0)
      doc.text("Sales Analytics Report", pageWidth - 20, 15, { align: "right" })

      // Metadata
      doc.setFontSize(9)
      doc.setFont("helvetica", "normal")
      doc.setTextColor(80, 80, 80)
      doc.text(`Generated: ${new Date().toLocaleString("en-US")}`, pageWidth - 20, 22, { align: "right" })

      let yPosition = 40

      // KPI Summary Section
      doc.setTextColor(0, 0, 0)
      doc.setFontSize(14)
      doc.setFont("helvetica", "bold")
      doc.text("Executive Summary", 20, yPosition)

      // Underline
      doc.setDrawColor(0, 0, 0)
      doc.setLineWidth(0.8)
      doc.line(20, yPosition + 2, 80, yPosition + 2)

      yPosition += 12

      // KPI Cards Grid - minimalist black and white design
      const kpiData = [
        { label: "Total Sales 2024", value: kpis.sales2024.toLocaleString("en-US", { maximumFractionDigits: 0 }) },
        { label: "Total Sales 2025", value: kpis.sales2025.toLocaleString("en-US", { maximumFractionDigits: 0 }) },
        {
          label: "YoY Growth",
          value: `${kpis.yoyGrowth.toFixed(2)}%`,
          isNegative: kpis.yoyGrowth < 0,
        },
        {
          label: "Total Difference",
          value: kpis.totalDifference.toLocaleString("en-US", { maximumFractionDigits: 0 }),
          isNegative: kpis.totalDifference < 0,
        },
        { label: "Active SKUs", value: kpis.activeSKUs.toString() },
        { label: "Total Records", value: kpis.totalRecords.toLocaleString("en-US") },
      ]

      const cardWidth = 85
      const cardHeight = 28
      const cardMargin = 8
      const cardsPerRow = 3
      const startX = 20

      kpiData.forEach((kpi, index) => {
        const row = Math.floor(index / cardsPerRow)
        const col = index % cardsPerRow
        const x = startX + col * (cardWidth + cardMargin)
        const y = yPosition + row * (cardHeight + cardMargin)

        // Card border only (no fill for clean look)
        doc.setDrawColor(40, 40, 40)
        doc.setLineWidth(0.5)
        doc.rect(x, y, cardWidth, cardHeight)

        // Label
        doc.setFontSize(8)
        doc.setTextColor(100, 100, 100)
        doc.setFont("helvetica", "normal")
        doc.text(kpi.label.toUpperCase(), x + 4, y + 8)

        // Value
        doc.setFontSize(16)
        doc.setFont("helvetica", "bold")
        doc.setTextColor(0, 0, 0)

        const valueText = kpi.isNegative ? `(${kpi.value})` : kpi.value
        doc.text(valueText, x + 4, y + 20)
      })

      yPosition += Math.ceil(kpiData.length / cardsPerRow) * (cardHeight + cardMargin) + 15

      // ===== Native Charts (no screenshots) =====
      // Aggregate data for charts
      const brandData: Record<string, { sales24: number; sales25: number }> = {}
      const sampleData = data.slice(0, Math.min(1000, data.length))

      sampleData.forEach((row) => {
        const brand = row.brand || "Unknown"
        if (!brandData[brand]) {
          brandData[brand] = { sales24: 0, sales25: 0 }
        }
        brandData[brand].sales24 += row.sales2024 || 0
        brandData[brand].sales25 += row.sales2025 || 0
      })

      const topBrands = Object.entries(brandData)
        .map(([name, vals]) => ({ name, ...vals }))
        .sort((a, b) => b.sales25 - a.sales25)
        .slice(0, 8)

      // Draw bar chart for brand comparison
      doc.setTextColor(0, 0, 0)
      doc.setFontSize(12)
      doc.setFont("helvetica", "bold")
      doc.text("Top 8 Brands: 2024 vs 2025 Sales Comparison", 20, yPosition)
      yPosition += 8

      const chartX = 20
      const chartWidth = pageWidth - 40
      const chartHeight = 60
      const maxValue = Math.max(...topBrands.flatMap(b => [b.sales24, b.sales25]))
      const barWidth = (chartWidth - 100) / (topBrands.length * 2.5)
      const chartBottom = yPosition + chartHeight

      // Y-axis
      doc.setDrawColor(0, 0, 0)
      doc.setLineWidth(0.5)
      doc.line(chartX, yPosition, chartX, chartBottom)
      doc.line(chartX, chartBottom, chartX + chartWidth - 50, chartBottom)

      // Draw bars
      topBrands.forEach((brand, index) => {
        const barX = chartX + 15 + index * barWidth * 2.5

        // 2024 bar (light gray)
        const bar24Height = (brand.sales24 / maxValue) * (chartHeight - 10)
        doc.setFillColor(180, 180, 180)
        doc.rect(barX, chartBottom - bar24Height, barWidth * 0.9, bar24Height, "F")

        // 2025 bar (dark gray/black)
        const bar25Height = (brand.sales25 / maxValue) * (chartHeight - 10)
        doc.setFillColor(40, 40, 40)
        doc.rect(barX + barWidth, chartBottom - bar25Height, barWidth * 0.9, bar25Height, "F")

        // Brand label
        doc.setFontSize(7)
        doc.setTextColor(60, 60, 60)
        doc.text(brand.name.substring(0, 8), barX + barWidth, chartBottom + 4, { angle: 0 })
      })

      // Legend
      const legendX = chartX + chartWidth - 45
      const legendY = yPosition + 5

      doc.setFillColor(180, 180, 180)
      doc.rect(legendX, legendY, 4, 4, "F")
      doc.setFontSize(8)
      doc.setTextColor(0, 0, 0)
      doc.text("2024", legendX + 6, legendY + 3)

      doc.setFillColor(40, 40, 40)
      doc.rect(legendX, legendY + 6, 4, 4, "F")
      doc.text("2025", legendX + 6, legendY + 9)

      // ===== PAGE 2: Data Table =====
      doc.addPage()

      // Header
      doc.setDrawColor(0, 0, 0)
      doc.setLineWidth(0.5)
      doc.line(0, 25, pageWidth, 25)

      doc.setFontSize(11)
      doc.setFont("helvetica", "bold")
      doc.setTextColor(0, 0, 0)
      doc.text("Detailed Sales Data (First 100 Records)", 20, 15)

      doc.setFontSize(8)
      doc.setFont("helvetica", "normal")
      doc.setTextColor(80, 80, 80)
      doc.text(`Total Records: ${data.length.toLocaleString()}`, pageWidth - 20, 15, { align: "right" })

      // Prepare table - LIMIT TO 100 ENTRIES
      const maxRows = 100
      const priorityColumns = ["sapCode", "description", "brand", "outletName", "sales2024", "sales2025", "difference", "differencePercent"]
      const displayColumns = columns.filter(col => priorityColumns.includes(col))

      const tableData = data.slice(0, maxRows).map((row) =>
        displayColumns.map((col) => {
          const value = row[col]
          if (value === null || value === undefined) return ""
          return typeof value === "number"
            ? value.toLocaleString("en-US", { maximumFractionDigits: 2 })
            : String(value).substring(0, 45)
        }),
      )

      autoTable(doc, {
        head: [displayColumns.map(col => col.replace(/([A-Z])/g, ' $1').trim().toUpperCase())],
        body: tableData,
        startY: 30,
        theme: "plain",
        styles: {
          fontSize: 7,
          cellPadding: 2.5,
          lineColor: [200, 200, 200],
          lineWidth: 0.1,
          textColor: [0, 0, 0],
        },
        headStyles: {
          fillColor: [240, 240, 240],
          textColor: [0, 0, 0],
          fontStyle: "bold",
          fontSize: 8,
          lineWidth: 0.5,
          lineColor: [0, 0, 0],
        },
        alternateRowStyles: {
          fillColor: [250, 250, 250],
        },
        columnStyles: {
          0: { cellWidth: 22 }, // SAP Code
          1: { cellWidth: 50 }, // Description
          2: { cellWidth: 28 }, // Brand
          3: { cellWidth: 35 }, // Outlet
          4: { halign: "right" }, // Sales 2024
          5: { halign: "right" }, // Sales 2025
          6: { halign: "right" }, // Difference
          7: { halign: "right" }, // Difference %
        },
        margin: { top: 30, right: 15, bottom: 25, left: 15 },
        didDrawPage: (hookData) => {
          // Header on each page
          if (hookData.pageNumber > 1) {
            doc.setDrawColor(0, 0, 0)
            doc.setLineWidth(0.5)
            doc.line(0, 25, pageWidth, 25)

            doc.setFontSize(11)
            doc.setFont("helvetica", "bold")
            doc.setTextColor(0, 0, 0)
            doc.text("Detailed Sales Data (Continued)", 20, 15)
          }

          // Footer on each page
          doc.setFontSize(8)
          doc.setTextColor(120, 120, 120)
          const pageNum = hookData.pageNumber
          const totalPages = (doc as any).internal.getNumberOfPages()

          doc.setDrawColor(200, 200, 200)
          doc.setLineWidth(0.3)
          doc.line(20, pageHeight - 15, pageWidth - 20, pageHeight - 15)

          doc.text(
            `Page ${pageNum} of ${totalPages}`,
            pageWidth / 2,
            pageHeight - 10,
            { align: "center" },
          )
          doc.text(
            `Excel-sior Sales Report | ${new Date().toLocaleDateString("en-US")}`,
            20,
            pageHeight - 10,
          )
        },
      })

      doc.save(`excel-sior-report-${new Date().toISOString().split("T")[0]}.pdf`)
    } catch (error) {
      console.error("PDF export error:", error)
      alert("Failed to generate PDF. Please try again.")
    } finally {
      setIsExporting(false)
      setExportFormat(null)
    }
  }

  const exportToJSON = () => {
    if (data.length === 0) return

    setIsExporting(true)
    try {
      const json = JSON.stringify(data, null, 2)
      const blob = new Blob([json], { type: "application/json;charset=utf-8;" })
      const link = document.createElement("a")
      const url = URL.createObjectURL(blob)

      link.setAttribute("href", url)
      link.setAttribute("download", `sales-data-${new Date().toISOString().split("T")[0]}.json`)
      link.style.visibility = "hidden"

      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } finally {
      setIsExporting(false)
      setExportFormat(null)
    }
  }

  return (
    <div className="flex gap-2 flex-wrap items-center">
      <Button
        onClick={exportToCSV}
        disabled={isExporting || data.length === 0}
        className="bg-primary hover:bg-primary/90 text-primary-foreground"
      >
        {isExporting && exportFormat === "csv" ? "Exporting..." : "📊 Export CSV"}
      </Button>
      <Button
        onClick={exportToPDF}
        disabled={isExporting || data.length === 0}
        className="bg-accent hover:bg-accent/90 text-accent-foreground"
      >
        {isExporting && exportFormat === "pdf" ? "Generating PDF..." : "📄 Export PDF Report"}
      </Button>
      <Button
        onClick={exportToJSON}
        disabled={isExporting || data.length === 0}
        className="bg-secondary hover:bg-secondary/90 text-secondary-foreground"
      >
        {isExporting && exportFormat === "json" ? "Exporting..." : "💾 Export JSON"}
      </Button>
      {isExporting && exportFormat === "pdf" && (
        <span className="text-sm text-muted-foreground ml-2">Capturing visualizations...</span>
      )}
    </div>
  )
}
