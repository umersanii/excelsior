"use client"

import type React from "react"
import * as XLSX from "xlsx"
import { useState, useRef } from "react"
import { Card } from "@/components/ui/card"
import { parseSalesPivotCSV } from "@/lib/csv-parser"

interface DataUploadProps {
  onDataUpload: (data: any[], columns: string[]) => void
}

export default function DataUpload({ onDataUpload }: DataUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState({ current: 0, total: 0, stage: '' })
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const parseCSV = (csvContent: string) => {
    try {
      console.log("🔍 Attempting to parse CSV with custom pivot parser...")
      setProgress({ current: 10, total: 100, stage: 'Parsing CSV structure...' })
      
      // Use custom parser for pivot table format
      const normalizedData = parseSalesPivotCSV(csvContent, (stage, current, total) => {
        setProgress({ current, total, stage })
      })
      
      console.log("✅ Custom parser succeeded!")
      console.log("📊 Sample row:", normalizedData[0])
      console.log("📈 Total rows:", normalizedData.length)
      
      if (normalizedData.length === 0) {
        throw new Error("No data found in CSV")
      }

      const headers = Object.keys(normalizedData[0])
      console.log("📋 Headers:", headers)
      
      return { headers, data: normalizedData }
    } catch (error) {
      // Fallback to simple CSV parsing
      console.warn("⚠️ Custom parser failed, falling back to simple parser:", error)
      setProgress({ current: 30, total: 100, stage: 'Using fallback parser...' })
      const lines = csvContent.trim().split("\n")
      const headers = lines[0].split(",").map((h) => h.trim())

      const data = lines
        .slice(1)
        .map((line, idx) => {
          if (idx % 1000 === 0) {
            setProgress({ current: 30 + (idx / lines.length) * 70, total: 100, stage: `Processing row ${idx}...` })
          }
          const values = line.split(",").map((v) => v.trim())
          const row: any = {}
          headers.forEach((header, i) => {
            const value = values[i]
            row[header] = isNaN(Number(value)) ? value : Number(value)
          })
          return row
        })
        .filter((row) => Object.values(row).some((v) => v !== ""))

      return { headers, data }
    }
  }

  const parseJSON = (jsonContent: string) => {
    const parsed = JSON.parse(jsonContent)
    if (!Array.isArray(parsed)) {
      throw new Error("JSON must contain an array of objects")
    }
    if (parsed.length === 0) {
      throw new Error("JSON array is empty")
    }
    const headers = Object.keys(parsed[0])
    return { headers, data: parsed }
  }

  const parseXLSX = (arrayBuffer: ArrayBuffer) => {
    setProgress({ current: 0, total: 100, stage: 'Reading Excel file...' })
    
    // Optimize XLSX parsing for large files
    const workbook = XLSX.read(new Uint8Array(arrayBuffer), { 
      type: "array",
      dense: true, // Use dense mode for better performance with large files
      cellDates: false, // Skip date parsing for speed
      cellNF: false, // Skip number format parsing
      cellStyles: false, // Skip style parsing
      sheetStubs: false, // Skip empty cells
    })
    
    setProgress({ current: 50, total: 100, stage: 'Converting to JSON...' })
    const worksheet = workbook.Sheets[workbook.SheetNames[0]]
    const jsonData = XLSX.utils.sheet_to_json(worksheet, {
      raw: true, // Keep raw values for speed
      defval: '', // Default value for empty cells
    })

    if (jsonData.length === 0) {
      throw new Error("No data found in Excel file")
    }

    setProgress({ current: 100, total: 100, stage: 'Processing complete' })
    const headers = Object.keys(jsonData[0])
    return { headers, data: jsonData }
  }

  const handleFile = async (file: File) => {
    setError(null)
    setIsLoading(true)

    try {
      let headers: string[]
      let data: any[]

      if (file.name.endsWith(".csv")) {
        const content = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = (e) => resolve(e.target?.result as string)
          reader.onerror = () => reject(new Error("Failed to read file"))
          reader.readAsText(file)
        })
        const parsed = parseCSV(content)
        headers = parsed.headers
        data = parsed.data
      } else if (file.name.endsWith(".json")) {
        const content = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = (e) => resolve(e.target?.result as string)
          reader.onerror = () => reject(new Error("Failed to read file"))
          reader.readAsText(file)
        })
        const parsed = parseJSON(content)
        headers = parsed.headers
        data = parsed.data
      } else if (file.name.endsWith(".xlsx") || file.name.endsWith(".xls")) {
        const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = (e) => resolve(e.target?.result as ArrayBuffer)
          reader.onerror = () => reject(new Error("Failed to read file"))
          reader.readAsArrayBuffer(file)
        })
        const parsed = parseXLSX(arrayBuffer)
        headers = parsed.headers
        data = parsed.data
      } else {
        throw new Error("Unsupported file format. Please use CSV, JSON, or XLSX.")
      }

      if (data.length === 0) {
        throw new Error("No data found in file")
      }

      onDataUpload(data, headers)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse file")
      setIsLoading(false)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    setError(null)
    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFile(files[0])
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto bg-card border border-border">
      <div className="p-12">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2 tracking-tight">Upload Your Data</h2>
          <p className="text-muted-foreground text-sm">Drag and drop your CSV, JSON, or XLSX file to begin analysis</p>
        </div>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-12 text-center transition-all cursor-pointer ${
            isDragging ? "border-accent bg-accent/5" : "border-border hover:border-accent/50"
          } ${isLoading ? "opacity-50 pointer-events-none" : ""}`}
          onClick={() => !isLoading && fileInputRef.current?.click()}
        >
          <div className="mb-4">
            {isLoading ? (
              <div className="space-y-3">
                <div className="w-16 h-16 mx-auto rounded-full border-2 border-border border-t-accent animate-spin" />
                {progress.total > 0 && (
                  <div className="space-y-2">
                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                      <div 
                        className="h-full bg-accent transition-all duration-300"
                        style={{ width: `${(progress.current / progress.total) * 100}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground text-center">{progress.stage}</p>
                  </div>
                )}
              </div>
            ) : (
              <svg
                className="w-16 h-16 mx-auto text-muted-foreground"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 16v-4m0 0V8m0 4h4m-4 0H8m9-11H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V5a2 2 0 00-2-2z"
                />
              </svg>
            )}
          </div>
          <p className="text-foreground font-semibold">{isLoading ? "Processing..." : "Drop your file here"}</p>
          <p className="text-muted-foreground text-sm mt-2">{isLoading ? `${Math.round((progress.current / progress.total) * 100)}% complete` : "or click to select"}</p>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded text-destructive text-sm font-medium">
            {error}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.json,.xlsx,.xls"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFile(file)
          }}
          className="hidden"
          disabled={isLoading}
        />

        <div className="mt-8 grid grid-cols-4 gap-4">
          <div className="p-3 bg-muted rounded-lg border border-border">
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">CSV Support</p>
          </div>
          <div className="p-3 bg-muted rounded-lg border border-border">
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">JSON Support</p>
          </div>
          <div className="p-3 bg-muted rounded-lg border border-border">
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">XLSX Support</p>
          </div>
          <div className="p-3 bg-muted rounded-lg border border-border">
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-semibold">Validation</p>
          </div>
        </div>
      </div>
    </Card>
  )
}
