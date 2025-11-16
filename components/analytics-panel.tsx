'use client'

import { Task, Analytics } from '@/lib/types'
import { AnalyticsService } from '@/lib/analytics-service'
import { Card } from '@/components/ui/card'
import { TrendingUp, Calendar, Zap, Clock } from 'lucide-react'
import { useEffect, useState } from 'react'

interface AnalyticsPanelProps {
  tasks: Task[]
}

export function AnalyticsPanel({ tasks }: AnalyticsPanelProps) {
  const [analytics, setAnalytics] = useState<Analytics | null>(null)

  useEffect(() => {
    setAnalytics(AnalyticsService.calculateAnalytics(tasks))
  }, [tasks])

  if (!analytics) return null

  return (
    <div className="space-y-4">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Completion Rate</p>
              <p className="text-2xl font-bold text-primary">{analytics.completionRate.toFixed(0)}%</p>
            </div>
            <TrendingUp className="w-5 h-5 text-primary opacity-50" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Current Streak</p>
              <p className="text-2xl font-bold text-accent">{analytics.currentStreak} days</p>
            </div>
            <Zap className="w-5 h-5 text-accent opacity-50" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Longest Streak</p>
              <p className="text-2xl font-bold text-secondary">{analytics.longestStreak} days</p>
            </div>
            <Calendar className="w-5 h-5 text-secondary opacity-50" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Best Hour</p>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{analytics.bestProductiveHour}:00</p>
            </div>
            <Clock className="w-5 h-5 text-purple-600 opacity-50 dark:text-purple-400" />
          </div>
        </Card>
      </div>

      {/* Task Breakdown */}
      <Card className="p-4 bg-card/50 backdrop-blur-sm">
        <h4 className="font-semibold text-foreground mb-3">Tasks by Priority</h4>
        <div className="space-y-2">
          {['high', 'medium', 'low'].map(priority => (
            <div key={priority} className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground capitalize">{priority}</span>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden max-w-xs">
                  <div
                    className={`h-full ${
                      priority === 'high' ? 'bg-red-500' :
                      priority === 'medium' ? 'bg-yellow-500' :
                      'bg-blue-500'
                    }`}
                    style={{
                      width: `${(analytics.tasksByPriority[priority] / analytics.totalTasksCreated) * 100}%`
                    }}
                  />
                </div>
                <span className="text-sm font-medium w-8 text-right">{analytics.tasksByPriority[priority]}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Completion Trend */}
      {analytics.completionTrend.length > 0 && (
        <Card className="p-4 bg-card/50 backdrop-blur-sm">
          <h4 className="font-semibold text-foreground mb-3">Completion Trend (Last 30 days)</h4>
          <div className="flex items-end gap-1 h-20">
            {analytics.completionTrend.map((point, i) => (
              <div
                key={i}
                className="flex-1 bg-primary/30 hover:bg-primary/50 rounded-t transition-colors"
                style={{
                  height: `${Math.max((point.count / Math.max(...analytics.completionTrend.map(p => p.count))) * 100, 5)}%`
                }}
                title={`${point.date}: ${point.count} tasks`}
              />
            ))}
          </div>
        </Card>
      )}

      {/* Top Tags */}
      {Object.keys(analytics.tasksByTag).length > 0 && (
        <Card className="p-4 bg-card/50 backdrop-blur-sm">
          <h4 className="font-semibold text-foreground mb-3">Top Tags</h4>
          <div className="flex flex-wrap gap-2">
            {Object.entries(analytics.tasksByTag)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5)
              .map(([tag, count]) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm"
                >
                  {tag} ({count})
                </span>
              ))}
          </div>
        </Card>
      )}
    </div>
  )
}
