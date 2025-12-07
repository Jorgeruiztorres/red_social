"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Trophy, CheckCircle2, Lightbulb, ThumbsUp } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface AchievementCardProps {
  achievement: any
  isUnlocked: boolean
  userId: string
}

const difficultyColors = {
  easy: "bg-green-500/20 text-green-400 border-green-500/30",
  medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  hard: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  very_hard: "bg-red-500/20 text-red-400 border-red-500/30",
}

const difficultyLabels = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  very_hard: "Very Hard",
}

export function AchievementCard({ achievement, isUnlocked, userId }: AchievementCardProps) {
  const [showTipForm, setShowTipForm] = useState(false)
  const [tipContent, setTipContent] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [tips, setTips] = useState(achievement.achievement_tips || [])

  const handleUnlock = async () => {
    const supabase = createClient()

    try {
      await supabase.from("user_achievements").insert({
        user_id: userId,
        achievement_id: achievement.id,
      })
      window.location.reload()
    } catch (error) {
      console.error("[v0] Error unlocking achievement:", error)
    }
  }

  const handleSubmitTip = async () => {
    if (!tipContent.trim()) return

    setIsSubmitting(true)
    const supabase = createClient()

    try {
      const { data } = await supabase
        .from("achievement_tips")
        .insert({
          achievement_id: achievement.id,
          user_id: userId,
          tip_content: tipContent,
        })
        .select(
          `
          *,
          profiles (username)
        `,
        )
        .single()

      if (data) {
        setTips([...tips, data])
        setTipContent("")
        setShowTipForm(false)
      }
    } catch (error) {
      console.error("[v0] Error submitting tip:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleHelpful = async (tipId: string) => {
    const supabase = createClient()

    try {
      const tip = tips.find((t: any) => t.id === tipId)
      if (!tip) return

      await supabase
        .from("achievement_tips")
        .update({ helpful_count: (tip.helpful_count || 0) + 1 })
        .eq("id", tipId)

      setTips(tips.map((t: any) => (t.id === tipId ? { ...t, helpful_count: (t.helpful_count || 0) + 1 } : t)))
    } catch (error) {
      console.error("[v0] Error marking tip as helpful:", error)
    }
  }

  return (
    <Card
      className={`border-border/40 backdrop-blur transition-all ${isUnlocked ? "bg-card/50 border-green-500/30" : "bg-card/30"}`}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex gap-3 flex-1">
            <div
              className={`rounded-lg p-3 ${isUnlocked ? "bg-gradient-to-br from-cyan-500 to-purple-500" : "bg-muted"}`}
            >
              {isUnlocked ? <CheckCircle2 className="h-6 w-6 text-white" /> : <Trophy className="h-6 w-6" />}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <CardTitle className="text-xl">{achievement.title}</CardTitle>
                <Badge className={difficultyColors[achievement.difficulty as keyof typeof difficultyColors]}>
                  {difficultyLabels[achievement.difficulty as keyof typeof difficultyLabels]}
                </Badge>
                {achievement.points > 0 && (
                  <Badge variant="outline" className="border-yellow-500/30 text-yellow-400">
                    {achievement.points}pts
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">{achievement.description}</p>
              <p className="text-xs text-muted-foreground mt-1">Game: {achievement.games?.title}</p>
            </div>
          </div>
          {!isUnlocked && (
            <Button
              onClick={handleUnlock}
              size="sm"
              className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
            >
              Mark Unlocked
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Tips Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-yellow-400" />
              Community Tips
            </h4>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowTipForm(!showTipForm)}
              className="border-cyan-500/20 hover:bg-cyan-500/10 bg-transparent"
            >
              {showTipForm ? "Cancel" : "Add Tip"}
            </Button>
          </div>

          {showTipForm && (
            <div className="space-y-2">
              <Textarea
                placeholder="Share your strategy or tip for unlocking this achievement..."
                value={tipContent}
                onChange={(e) => setTipContent(e.target.value)}
                className="min-h-24 border-muted focus:border-cyan-500"
              />
              <Button
                onClick={handleSubmitTip}
                disabled={isSubmitting || !tipContent.trim()}
                className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
              >
                {isSubmitting ? "Submitting..." : "Submit Tip"}
              </Button>
            </div>
          )}

          {tips.length > 0 ? (
            <div className="space-y-2">
              {tips.map((tip: any) => (
                <Card key={tip.id} className="bg-muted/50 border-border/40">
                  <CardContent className="p-4">
                    <p className="text-sm mb-2">{tip.tip_content}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">by {tip.profiles?.username || "Anonymous"}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleHelpful(tip.id)}
                        className="gap-1 h-7 text-xs"
                      >
                        <ThumbsUp className="h-3 w-3" />
                        {tip.helpful_count || 0}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No tips yet. Be the first to share your strategy!
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
