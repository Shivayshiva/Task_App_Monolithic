'use client'

import { useState } from 'react'
import { Task } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react'

interface CalendarViewProps {
  tasks: Task[]
}

export function CalendarView({ tasks }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'today'>('month')

  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay()

  const getDaysArray = () => {
    const days = []
    const firstDay = firstDayOfMonth(currentDate)
    const totalDays = daysInMonth(currentDate)

    for (let i = 0; i < firstDay; i++) {
      days.push(null)
    }
    for (let i = 1; i <= totalDays; i++) {
      days.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i))
    }
    return days
  }

  const getTasksForDate = (date: Date | null) => {
    if (!date) return []
    return tasks
      .filter(task => {
        const taskDate = new Date(task.dueDate)
        return taskDate.toDateString() === date.toDateString()
      })
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
  }

  const formatTime = (date: Date) => {
    const hours = date.getHours()
    const minutes = date.getMinutes()
    const ampm = hours >= 12 ? 'PM' : 'AM'
    const displayHours = hours % 12 || 12
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`
  }

  const getWeekDates = () => {
    const curr = new Date(currentDate)
    const first = curr.getDate() - curr.getDay()
    const weekDates = []
    for (let i = 0; i < 7; i++) {
      weekDates.push(new Date(curr.setDate(first + i)))
    }
    return weekDates
  }

  const days = getDaysArray()
  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  const prevWeek = () => {
    const prev = new Date(currentDate)
    prev.setDate(prev.getDate() - 7)
    setCurrentDate(prev)
  }
  const nextWeek = () => {
    const next = new Date(currentDate)
    next.setDate(next.getDate() + 7)
    setCurrentDate(next)
  }

  const monthYear = currentDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })

  if (viewMode === 'today') {
    const todayTasks = getTasksForDate(new Date())
    return (
      <Card className="p-6 bg-card/50 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-foreground">Today's Tasks</h3>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={viewMode === 'today' ? 'default' : 'outline'}
              onClick={() => setViewMode('today')}
            >
              Today
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'week' ? 'default' : 'outline'}
              onClick={() => setViewMode('week')}
            >
              Week
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'month' ? 'default' : 'outline'}
              onClick={() => setViewMode('month')}
            >
              Month
            </Button>
          </div>
        </div>

        {todayTasks.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">No tasks scheduled for today</p>
        ) : (
          <div className="space-y-3">
            {todayTasks.map(task => (
              <div
                key={task.id}
                className="p-4 bg-muted/30 rounded-lg border border-border/50 hover:border-primary/50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-1 h-1 rounded-full mt-2 ${
                    task.priority === 'high' ? 'bg-red-500' :
                    task.priority === 'medium' ? 'bg-amber-500' :
                    'bg-blue-500'
                  }`} />
                  <div className="flex-1">
                    <p className={`font-semibold ${task.completed ? 'line-through opacity-60' : ''}`}>
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{formatTime(new Date(task.dueDate))}</span>
                    </div>
                  </div>
                  {task.completed && <span className="text-xs px-2 py-1 bg-primary text-primary-foreground rounded">Done</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    )
  }

  if (viewMode === 'week') {
    const weekDates = getWeekDates()
    const today = new Date()
    return (
      <Card className="p-6 bg-card/50 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-foreground">
            Week of {weekDates[0].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </h3>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={prevWeek}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'today' ? 'default' : 'outline'}
              onClick={() => setViewMode('today')}
            >
              Today
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'week' ? 'default' : 'outline'}
              onClick={() => setViewMode('week')}
            >
              Week
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'month' ? 'default' : 'outline'}
              onClick={() => setViewMode('month')}
            >
              Month
            </Button>
            <Button size="sm" variant="outline" onClick={nextWeek}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {weekDates.map((date, index) => {
            const dayTasks = getTasksForDate(date)
            const isToday = date.toDateString() === today.toDateString()
            const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()]

            return (
              <div key={index} className="flex flex-col">
                <div
                  className={`p-3 rounded-lg border mb-2 text-center ${
                    isToday
                      ? 'bg-primary/20 border-primary'
                      : 'bg-muted/20 border-border hover:border-primary/50'
                  }`}
                >
                  <p className="text-xs font-semibold text-muted-foreground">{dayName}</p>
                  <p className={`text-lg font-bold ${isToday ? 'text-primary' : ''}`}>
                    {date.getDate()}
                  </p>
                </div>

                <div className="flex-1 space-y-1">
                  {dayTasks.slice(0, 3).map(task => (
                    <div
                      key={task.id}
                      className="text-xs p-1 bg-secondary/30 text-secondary rounded truncate"
                      title={`${task.title} - ${formatTime(new Date(task.dueDate))}`}
                    >
                      <span>{formatTime(new Date(task.dueDate)).split(' ')[0]}</span>
                    </div>
                  ))}
                  {dayTasks.length > 3 && (
                    <div className="text-xs text-muted-foreground px-1">
                      +{dayTasks.length - 3}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    )
  }

  // Original month view
  return (
    <Card className="p-6 bg-card/50 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-foreground">{monthYear}</h3>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={prevMonth}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'today' ? 'default' : 'outline'}
            onClick={() => setViewMode('today')}
          >
            Today
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'week' ? 'default' : 'outline'}
            onClick={() => setViewMode('week')}
          >
            Week
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'month' ? 'default' : 'outline'}
            onClick={() => setViewMode('month')}
          >
            Month
          </Button>
          <Button size="sm" variant="outline" onClick={nextMonth}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="text-center text-sm font-semibold text-muted-foreground py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-2">
        {days.map((date, index) => {
          const dayTasks = getTasksForDate(date)
          const isToday = date?.toDateString() === new Date().toDateString()

          return (
            <div
              key={index}
              className={`min-h-24 p-2 rounded-lg border transition-colors ${
                date
                  ? isToday
                    ? 'bg-primary/15 border-primary'
                    : 'bg-muted/20 border-border hover:border-primary/50'
                  : 'bg-muted/10'
              }`}
            >
              {date && (
                <>
                  <div className={`text-sm font-bold mb-2 ${isToday ? 'text-primary' : 'text-foreground'}`}>
                    {date.getDate()}
                  </div>
                  <div className="space-y-1">
                    {dayTasks.slice(0, 2).map(task => (
                      <div
                        key={task.id}
                        className="text-xs px-1 py-0.5 bg-secondary/30 text-secondary rounded truncate hover:bg-secondary/40 transition-colors"
                        title={`${task.title} - ${formatTime(new Date(task.dueDate))}`}
                      >
                        {task.title}
                      </div>
                    ))}
                    {dayTasks.length > 2 && (
                      <div className="text-xs text-muted-foreground px-1 font-medium">
                        +{dayTasks.length - 2}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
