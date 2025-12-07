"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Clock, CheckCircle2, BookmarkPlus, XCircle, Heart, MoreVertical, Star } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import Image from "next/image"

interface Game {
  id: string
  title: string
  description: string | null
  cover_image_url: string | null
  genre: string[]
  platform: string[]
  metacritic_score: number | null
}

interface UserGame {
  id: string
  status: string
  rating: number | null
  hours_played: number
}

interface GameCardProps {
  game: Game
  userGame?: UserGame | null
  onStatusUpdate?: () => void
}

const statusIcons = {
  playing: Clock,
  completed: CheckCircle2,
  backlog: BookmarkPlus,
  dropped: XCircle,
  wishlist: Heart,
}

const statusLabels = {
  playing: "Playing",
  completed: "Completed",
  backlog: "Backlog",
  dropped: "Dropped",
  wishlist: "Wishlist",
}

const statusColors = {
  playing: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  completed: "bg-green-500/20 text-green-400 border-green-500/30",
  backlog: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  dropped: "bg-red-500/20 text-red-400 border-red-500/30",
  wishlist: "bg-pink-500/20 text-pink-400 border-pink-500/30",
}

export function GameCard({ game, userGame, onStatusUpdate }: GameCardProps) {
  const [isLoading, setIsLoading] = useState(false)

  const updateGameStatus = async (status: string) => {
    setIsLoading(true)
    const supabase = createClient()

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      if (userGame) {
        await supabase.from("user_games").update({ status }).eq("id", userGame.id)
      } else {
        await supabase.from("user_games").insert({
          user_id: user.id,
          game_id: game.id,
          status,
        })
      }

      onStatusUpdate?.()
    } catch (error) {
      console.error("[v0] Error updating game status:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const StatusIcon = userGame?.status ? statusIcons[userGame.status as keyof typeof statusIcons] : null

  return (
    <Card className="group overflow-hidden border-border/40 bg-card/50 backdrop-blur transition-all hover:border-cyan-500/30 hover:shadow-lg hover:shadow-cyan-500/10">
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        <Image
          src={game.cover_image_url || "/placeholder.svg"}
          alt={game.title}
          fill
          className="object-cover transition-transform group-hover:scale-105"
        />
        {userGame?.status && (
          <div className="absolute top-2 right-2">
            <Badge className={statusColors[userGame.status as keyof typeof statusColors]}>
              {StatusIcon && <StatusIcon className="h-3 w-3 mr-1" />}
              {statusLabels[userGame.status as keyof typeof statusLabels]}
            </Badge>
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-lg line-clamp-1">{game.title}</h3>
          {game.metacritic_score && (
            <Badge variant="outline" className="shrink-0 border-yellow-500/30 text-yellow-400">
              <Star className="h-3 w-3 mr-1 fill-yellow-400" />
              {game.metacritic_score}
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{game.description}</p>
        <div className="flex flex-wrap gap-1 mb-3">
          {game.genre?.slice(0, 2).map((genre) => (
            <Badge key={genre} variant="secondary" className="text-xs">
              {genre}
            </Badge>
          ))}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2 border-cyan-500/20 hover:bg-cyan-500/10 bg-transparent"
              disabled={isLoading}
            >
              <MoreVertical className="h-4 w-4" />
              {isLoading ? "Updating..." : userGame ? "Change Status" : "Add to Library"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {(Object.keys(statusLabels) as Array<keyof typeof statusLabels>).map((status) => {
              const Icon = statusIcons[status]
              return (
                <DropdownMenuItem key={status} onClick={() => updateGameStatus(status)}>
                  <Icon className="h-4 w-4 mr-2" />
                  {statusLabels[status]}
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </CardContent>
    </Card>
  )
}
