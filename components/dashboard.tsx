"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import DataUpload from "./data-upload"
import DataView from "./data-view"

interface DashboardProps {
  onLogout: () => void
}

export default function Dashboard({ onLogout }: DashboardProps) {
  const [data, setData] = useState<any[] | null>(null)
  const [columns, setColumns] = useState<string[]>([])

  const handleDataUpload = (uploadedData: any[], columnNames: string[]) => {
    setData(uploadedData)
    setColumns(columnNames)
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-40">
        <div className="px-8 py-6 flex items-center justify-between max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-accent to-accent/70 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-xl">📊</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                Excel-sior
              </h1>
              <p className="text-xs text-muted-foreground font-medium">Excel-sior — Sales Analytics Dashboard</p>
            </div>
          </div>
          <Button
            onClick={onLogout}
            variant="outline"
            className="text-sm font-medium border-border hover:bg-muted text-foreground bg-transparent"
          >
            Sign Out
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-8">
        {!data ? (
          <DataUpload onDataUpload={handleDataUpload} />
        ) : (
          <DataView
            data={data}
            columns={columns}
            onNewUpload={() => {
              setData(null)
              setColumns([])
            }}
          />
        )}
      </main>
    </div>
  )
}
