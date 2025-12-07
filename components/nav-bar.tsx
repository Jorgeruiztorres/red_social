"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Gamepad2, LogOut, Trophy, Library, Sparkles } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export function NavBar() {
  const router = useRouter()

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  return (
    <nav className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="rounded-lg bg-gradient-to-br from-cyan-500 to-purple-500 p-2">
              <Gamepad2 className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              GameVault
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-2 hover:text-cyan-400">
                <Library className="h-4 w-4" />
                Library
              </Button>
            </Link>
            <Link href="/achievements">
              <Button variant="ghost" size="sm" className="gap-2 hover:text-purple-400">
                <Trophy className="h-4 w-4" />
                Achievements
              </Button>
            </Link>
            <Link href="/recommendations">
              <Button variant="ghost" size="sm" className="gap-2 hover:text-pink-400">
                <Sparkles className="h-4 w-4" />
                Discover
              </Button>
            </Link>
            <Button
              onClick={handleSignOut}
              variant="outline"
              size="sm"
              className="gap-2 border-cyan-500/20 hover:bg-cyan-500/10 bg-transparent"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
