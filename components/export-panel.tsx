"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import jsPDF from "jspdf"
import "jspdf-autotable"

interface ExportPanelProps {
  data: any[]
  columns: string[]
}

export default function ExportPanel({ data, columns }: ExportPanelProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [exportFormat, setExportFormat] = useState<"csv" | "pdf" | "json" | null>(null)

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

  const exportToPDF = () => {
    if (data.length === 0) return

    setIsExporting(true)
    try {
      const doc = new jsPDF() as any
      const pageWidth = doc.internal.pageSize.getWidth()

      // Add title
      doc.setFontSize(16)
      doc.text("Sales Analytics Report", pageWidth / 2, 15, { align: "center" })

      // Add summary
      doc.setFontSize(10)
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 25)
      doc.text(`Total Records: ${data.length}`, 14, 32)

      // Add table
      const tableData = data.map((row) =>
        columns.map((col) => {
          const value = row[col]
          return typeof value === "number" ? value.toLocaleString("en-US", { maximumFractionDigits: 2 }) : String(value)
        }),
      )

      doc.autoTable({
        head: [columns],
        body: tableData,
        startY: 40,
        theme: "grid",
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillColor: [55, 65, 81], textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [242, 242, 242] },
        margin: { top: 10, right: 10, bottom: 10, left: 10 },
      })

      doc.save(`sales-report-${new Date().toISOString().split("T")[0]}.pdf`)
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
    <div className="flex gap-2 flex-wrap">
      <Button
        onClick={exportToCSV}
        disabled={isExporting || data.length === 0}
        className="bg-primary hover:bg-primary/90 text-primary-foreground"
      >
        {isExporting && exportFormat === "csv" ? "Exporting..." : "Export CSV"}
      </Button>
      <Button
        onClick={exportToPDF}
        disabled={isExporting || data.length === 0}
        className="bg-accent hover:bg-accent/90 text-accent-foreground"
      >
        {isExporting && exportFormat === "pdf" ? "Exporting..." : "Export PDF"}
      </Button>
      <Button
        onClick={exportToJSON}
        disabled={isExporting || data.length === 0}
        className="bg-secondary hover:bg-secondary/90 text-secondary-foreground"
      >
        {isExporting && exportFormat === "json" ? "Exporting..." : "Export JSON"}
      </Button>
    </div>
  )
}
