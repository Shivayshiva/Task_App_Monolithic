export type RepeatType = 'once' | 'daily' | 'alternate' | 'custom'

export interface CustomRepeatPattern {
  days: number[]
  repeatEveryNDays?: number
}

export interface Subtask {
  id: string
  title: string
  completed: boolean
}

export interface Task {
  id: string
  title: string
  description?: string
  dueDate: Date
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  tags: string[]
  repeatType: RepeatType
  customPattern?: CustomRepeatPattern
  googleCalendarEventId?: string
  createdAt: Date
  updatedAt: Date
  nextOccurrence?: Date
  subtasks?: Subtask[]
  parentTaskId?: string
}

export interface TaskTemplate {
  id: string
  name: string
  title: string
  description?: string
  priority: 'low' | 'medium' | 'high'
  tags: string[]
  repeatType: RepeatType
  customPattern?: CustomRepeatPattern
  createdAt: Date
}

export interface TaskFilter {
  status?: 'all' | 'completed' | 'pending'
  priority?: 'all' | 'low' | 'medium' | 'high'
  tags?: string[]
  dateRange?: {
    start: Date
    end: Date
  }
}

export interface Analytics {
  totalTasksCreated: number
  totalTasksCompleted: number
  completionRate: number
  averageCompletionTime: number
  tasksByPriority: Record<string, number>
  tasksByTag: Record<string, number>
  completionTrend: Array<{ date: string; count: number }>
  longestStreak: number
  currentStreak: number
  bestProductiveHour: number
}

export interface HabitTracker {
  taskId: string
  completionDates: Date[]
  currentStreak: number
  longestStreak: number
  totalCompletions: number
}
