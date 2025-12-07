import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { NavBar } from "@/components/nav-bar"
import { GameCard } from "@/components/game-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Clock, CheckCircle2, BookmarkPlus, Heart } from "lucide-react"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  // Fetch all games
  const { data: allGames } = await supabase.from("games").select("*").order("title")

  // Fetch user's games with status
  const { data: userGames } = await supabase.from("user_games").select("*").eq("user_id", user.id)

  // Create a map for quick lookup
  const userGamesMap = new Map(userGames?.map((ug) => [ug.game_id, ug]) || [])

  // Group games by status
  const gamesByStatus = {
    playing: allGames?.filter((g) => userGamesMap.get(g.id)?.status === "playing") || [],
    backlog: allGames?.filter((g) => userGamesMap.get(g.id)?.status === "backlog") || [],
    completed: allGames?.filter((g) => userGamesMap.get(g.id)?.status === "completed") || [],
    dropped: allGames?.filter((g) => userGamesMap.get(g.id)?.status === "dropped") || [],
    wishlist: allGames?.filter((g) => userGamesMap.get(g.id)?.status === "wishlist") || [],
  }

  // Calculate stats
  const stats = {
    playing: gamesByStatus.playing.length,
    completed: gamesByStatus.completed.length,
    backlog: gamesByStatus.backlog.length,
    total: userGames?.length || 0,
  }

  return (
    <div className="min-h-screen">
      <NavBar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Your Game Library
          </h1>
          <p className="text-muted-foreground">Track your gaming journey and discover new titles</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-cyan-500/20 bg-card/50 backdrop-blur">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Currently Playing</CardTitle>
              <Clock className="h-4 w-4 text-cyan-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-cyan-400">{stats.playing}</div>
            </CardContent>
          </Card>
          <Card className="border-green-500/20 bg-card/50 backdrop-blur">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">{stats.completed}</div>
            </CardContent>
          </Card>
          <Card className="border-purple-500/20 bg-card/50 backdrop-blur">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Backlog</CardTitle>
              <BookmarkPlus className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-400">{stats.backlog}</div>
            </CardContent>
          </Card>
          <Card className="border-pink-500/20 bg-card/50 backdrop-blur">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Games</CardTitle>
              <Heart className="h-4 w-4 text-pink-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-pink-400">{stats.total}</div>
            </CardContent>
          </Card>
        </div>

        {/* Games Tabs */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="all">All Games</TabsTrigger>
            <TabsTrigger value="playing">Playing</TabsTrigger>
            <TabsTrigger value="backlog">Backlog</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
            <TabsTrigger value="wishlist">Wishlist</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {allGames?.map((game) => (
                <GameCard key={game.id} game={game} userGame={userGamesMap.get(game.id)} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="playing" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {gamesByStatus.playing.map((game) => (
                <GameCard key={game.id} game={game} userGame={userGamesMap.get(game.id)} />
              ))}
            </div>
            {gamesByStatus.playing.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No games currently playing. Start a game from your library!
              </div>
            )}
          </TabsContent>

          <TabsContent value="backlog" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {gamesByStatus.backlog.map((game) => (
                <GameCard key={game.id} game={game} userGame={userGamesMap.get(game.id)} />
              ))}
            </div>
            {gamesByStatus.backlog.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                Your backlog is empty. Add some games you want to play later!
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {gamesByStatus.completed.map((game) => (
                <GameCard key={game.id} game={game} userGame={userGamesMap.get(game.id)} />
              ))}
            </div>
            {gamesByStatus.completed.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No completed games yet. Finish a game to see it here!
              </div>
            )}
          </TabsContent>

          <TabsContent value="wishlist" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {gamesByStatus.wishlist.map((game) => (
                <GameCard key={game.id} game={game} userGame={userGamesMap.get(game.id)} />
              ))}
            </div>
            {gamesByStatus.wishlist.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                Your wishlist is empty. Add games you want to buy or play in the future!
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
