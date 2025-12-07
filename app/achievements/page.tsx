import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { NavBar } from "@/components/nav-bar"
import { AchievementCard } from "@/components/achievement-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trophy, Target, Award } from "lucide-react"

export default async function AchievementsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  // Fetch user's currently playing games
  const { data: playingGames } = await supabase
    .from("user_games")
    .select(
      `
      *,
      games (*)
    `,
    )
    .eq("user_id", user.id)
    .eq("status", "playing")

  // Fetch achievements for those games
  const gameIds = playingGames?.map((ug: any) => ug.game_id) || []
  const { data: achievements } = await supabase
    .from("achievements")
    .select(
      `
      *,
      games (title),
      achievement_tips (
        *,
        profiles (username)
      )
    `,
    )
    .in("game_id", gameIds)
    .order("difficulty")

  // Fetch user's unlocked achievements
  const { data: unlockedAchievements } = await supabase
    .from("user_achievements")
    .select("achievement_id")
    .eq("user_id", user.id)

  const unlockedIds = new Set(unlockedAchievements?.map((ua) => ua.achievement_id) || [])

  // Calculate stats
  const totalAchievements = achievements?.length || 0
  const totalUnlocked = unlockedIds.size
  const completionRate = totalAchievements > 0 ? Math.round((totalUnlocked / totalAchievements) * 100) : 0

  const achievementsByDifficulty = {
    easy: achievements?.filter((a) => a.difficulty === "easy") || [],
    medium: achievements?.filter((a) => a.difficulty === "medium") || [],
    hard: achievements?.filter((a) => a.difficulty === "hard") || [],
    very_hard: achievements?.filter((a) => a.difficulty === "very_hard") || [],
  }

  return (
    <div className="min-h-screen">
      <NavBar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Achievement Tracker
          </h1>
          <p className="text-muted-foreground">Track your progress and get tips for challenging achievements</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="border-cyan-500/20 bg-card/50 backdrop-blur">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Achievements</CardTitle>
              <Trophy className="h-4 w-4 text-cyan-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-cyan-400">{totalAchievements}</div>
            </CardContent>
          </Card>
          <Card className="border-purple-500/20 bg-card/50 backdrop-blur">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Unlocked</CardTitle>
              <Award className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-400">{totalUnlocked}</div>
            </CardContent>
          </Card>
          <Card className="border-pink-500/20 bg-card/50 backdrop-blur">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Completion Rate</CardTitle>
              <Target className="h-4 w-4 text-pink-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-pink-400">{completionRate}%</div>
            </CardContent>
          </Card>
        </div>

        {/* Achievements Tabs */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="easy">Easy</TabsTrigger>
            <TabsTrigger value="medium">Medium</TabsTrigger>
            <TabsTrigger value="hard">Hard</TabsTrigger>
            <TabsTrigger value="very_hard">Very Hard</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {achievements?.map((achievement: any) => (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
                isUnlocked={unlockedIds.has(achievement.id)}
                userId={user.id}
              />
            ))}
            {achievements?.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No achievements available. Start playing some games to unlock achievements!
              </div>
            )}
          </TabsContent>

          <TabsContent value="easy" className="space-y-4">
            {achievementsByDifficulty.easy.map((achievement: any) => (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
                isUnlocked={unlockedIds.has(achievement.id)}
                userId={user.id}
              />
            ))}
          </TabsContent>

          <TabsContent value="medium" className="space-y-4">
            {achievementsByDifficulty.medium.map((achievement: any) => (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
                isUnlocked={unlockedIds.has(achievement.id)}
                userId={user.id}
              />
            ))}
          </TabsContent>

          <TabsContent value="hard" className="space-y-4">
            {achievementsByDifficulty.hard.map((achievement: any) => (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
                isUnlocked={unlockedIds.has(achievement.id)}
                userId={user.id}
              />
            ))}
          </TabsContent>

          <TabsContent value="very_hard" className="space-y-4">
            {achievementsByDifficulty.very_hard.map((achievement: any) => (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
                isUnlocked={unlockedIds.has(achievement.id)}
                userId={user.id}
              />
            ))}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
