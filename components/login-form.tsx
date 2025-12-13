"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"

interface LoginFormProps {
  onLogin: (success: boolean) => void
}

export default function LoginForm({ onLogin }: LoginFormProps) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    setTimeout(() => {
      if (username === "mummarmajid" && password === "mummarmajid1") {
        onLogin(true)
      } else {
        setError("Invalid username or password")
        setIsLoading(false)
      }
    }, 300)
  }

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md bg-card border border-border shadow-2xl">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="w-10 h-10 bg-primary rounded flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">📊</span>
              </div>
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2 tracking-tight">Excel-sior</h1>
            <p className="text-muted-foreground text-sm">Access your sales insights</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-2 uppercase tracking-wide">
                Username
              </label>
              <Input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="bg-input border border-border text-foreground placeholder:text-muted-foreground focus:border-accent"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-2 uppercase tracking-wide">
                Password
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="bg-input border border-border text-foreground placeholder:text-muted-foreground focus:border-accent"
                disabled={isLoading}
              />
            </div>

            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded text-destructive text-sm font-medium">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded transition-colors"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              <span className="font-semibold text-foreground">Demo Account</span>
              <br className="mt-1" />
              Username: <span className="font-mono text-foreground">mummarmajid</span>
              <br />
              Password: <span className="font-mono text-foreground">mummarmajid1</span>
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
