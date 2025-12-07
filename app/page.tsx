import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Gamepad2, Trophy, Sparkles, Library, ChevronRight } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/20">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center max-w-4xl mx-auto mb-16">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="rounded-lg bg-gradient-to-br from-cyan-500 to-purple-500 p-3">
              <Gamepad2 className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              GameVault
            </h1>
          </div>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 leading-relaxed">
            Track your gaming journey, discover new titles, and unlock achievements with personalized tips from the
            community
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/sign-up">
              <Button
                size="lg"
                className="gap-2 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-lg px-8"
              >
                Get Started
                <ChevronRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button
                size="lg"
                variant="outline"
                className="gap-2 border-cyan-500/20 hover:bg-cyan-500/10 bg-transparent text-lg px-8"
              >
                Sign In
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <Card className="p-6 border-cyan-500/20 bg-card/50 backdrop-blur hover:border-cyan-500/40 transition-all">
            <div className="rounded-lg bg-gradient-to-br from-cyan-500/20 to-cyan-500/10 p-3 w-fit mb-4">
              <Library className="h-6 w-6 text-cyan-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-cyan-400">Game Library & Backlog</h3>
            <p className="text-muted-foreground leading-relaxed">
              Organize your games by status - track what you're playing, completed, backlogs, and wishlist all in one
              place
            </p>
          </Card>

          <Card className="p-6 border-purple-500/20 bg-card/50 backdrop-blur hover:border-purple-500/40 transition-all">
            <div className="rounded-lg bg-gradient-to-br from-purple-500/20 to-purple-500/10 p-3 w-fit mb-4">
              <Trophy className="h-6 w-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-purple-400">Achievement Tips</h3>
            <p className="text-muted-foreground leading-relaxed">
              Get community-driven tips and strategies for challenging achievements. Share your own wisdom with fellow
              gamers
            </p>
          </Card>

          <Card className="p-6 border-pink-500/20 bg-card/50 backdrop-blur hover:border-pink-500/40 transition-all">
            <div className="rounded-lg bg-gradient-to-br from-pink-500/20 to-pink-500/10 p-3 w-fit mb-4">
              <Sparkles className="h-6 w-6 text-pink-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-pink-400">Smart Recommendations</h3>
            <p className="text-muted-foreground leading-relaxed">
              Discover your next favorite game with AI-powered recommendations based on your gaming preferences and
              history
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
