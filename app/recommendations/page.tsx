import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { NavBar } from "@/components/nav-bar"
import { GameCard } from "@/components/game-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Sparkles } from "lucide-react"

export default async function RecommendationsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  // Fetch user's game library
  const { data: userGames } = await supabase
    .from("user_games")
    .select(
      `
      *,
      games (*)
    `,
    )
    .eq("user_id", user.id)
    .in("status", ["playing", "completed"])

  // Extract genres and platforms from user's games
  const userGenres = new Set<string>()
  const userPlatforms = new Set<string>()

  userGames?.forEach((ug: any) => {
    ug.games?.genre?.forEach((g: string) => userGenres.add(g))
    ug.games?.platform?.forEach((p: string) => userPlatforms.add(p))
  })

  const userGameIds = userGames?.map((ug: any) => ug.game_id) || []

  // Fetch all games
  const { data: allGames } = await supabase.from("games").select("*")

  // Simple recommendation algorithm based on genre and platform overlap
  const recommendations = allGames
    ?.filter((game) => !userGameIds.includes(game.id))
    .map((game) => {
      let score = 0
      const matchingGenres = game.genre?.filter((g) => userGenres.has(g)).length || 0
      const matchingPlatforms = game.platform?.filter((p) => userPlatforms.has(p)).length || 0

      score += matchingGenres * 2 // Weight genres more heavily
      score += matchingPlatforms

      // Bonus for high metacritic scores
      if (game.metacritic_score && game.metacritic_score >= 90) {
        score += 3
      } else if (game.metacritic_score && game.metacritic_score >= 80) {
        score += 1
      }

      return {
        ...game,
        recommendationScore: score,
        reason: generateReason(matchingGenres, matchingPlatforms, game.metacritic_score),
      }
    })
    .filter((game) => game.recommendationScore > 0)
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, 10)

  const { data: userGamesMap } = await supabase.from("user_games").select("*").eq("user_id", user.id)

  const gamesMap = new Map(userGamesMap?.map((ug) => [ug.game_id, ug]) || [])

  return (
    <div className="min-h-screen">
      <NavBar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Discover New Games
          </h1>
          <p className="text-muted-foreground">Personalized recommendations based on your gaming preferences</p>
        </div>

        {userGames && userGames.length > 0 ? (
          <>
            {/* Preferences Card */}
            <Card className="border-purple-500/20 bg-card/50 backdrop-blur mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-purple-400" />
                  Your Gaming Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Favorite Genres</h4>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(userGenres)
                      .slice(0, 8)
                      .map((genre) => (
                        <span
                          key={genre}
                          className="px-3 py-1 text-sm rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30"
                        >
                          {genre}
                        </span>
                      ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Platforms</h4>
                  <div className="flex flex-wrap gap-2">
                    {Array.from(userPlatforms)
                      .slice(0, 6)
                      .map((platform) => (
                        <span
                          key={platform}
                          className="px-3 py-1 text-sm rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                        >
                          {platform}
                        </span>
                      ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recommendations */}
            {recommendations && recommendations.length > 0 ? (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold">Recommended For You</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {recommendations.map((game) => (
                    <div key={game.id} className="space-y-2">
                      <GameCard game={game} userGame={gamesMap.get(game.id)} />
                      <p className="text-xs text-muted-foreground px-1">{game.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <Card className="border-border/40 bg-card/50 backdrop-blur">
                <CardContent className="text-center py-12">
                  <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">
                    No recommendations available yet. Add more games to your library to get personalized suggestions!
                  </p>
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          <Card className="border-border/40 bg-card/50 backdrop-blur">
            <CardContent className="text-center py-12">
              <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">Start Your Gaming Journey</h3>
              <p className="text-muted-foreground mb-4">
                Add some games to your library to receive personalized recommendations!
              </p>
              <a
                href="/dashboard"
                className="inline-block px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white font-medium"
              >
                Go to Library
              </a>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}

function generateReason(matchingGenres: number, matchingPlatforms: number, metacriticScore: number | null): string {
  const reasons = []

  if (matchingGenres > 0) {
    reasons.push(`matches ${matchingGenres} of your favorite genre${matchingGenres > 1 ? "s" : ""}`)
  }

  if (metacriticScore && metacriticScore >= 90) {
    reasons.push("critically acclaimed")
  }

  if (matchingPlatforms > 0) {
    reasons.push("available on your platforms")
  }

  return reasons.length > 0 ? reasons.join(", ") : "recommended for you"
}
