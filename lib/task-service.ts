// import { Task, RepeatType, CustomRepeatPattern } from './types'
import { Task } from '@/lib/types'

export class TaskService {
  static generateNextOccurrence(task: Task): Date | null {
    const baseDate = new Date(task.dueDate)
    
    switch (task.repeatType) {
      case 'once':
        return null
      
      case 'daily':
        return new Date(baseDate.setDate(baseDate.getDate() + 1))
      
      case 'alternate':
        return new Date(baseDate.setDate(baseDate.getDate() + 2))
      
      case 'custom':
        if (!task.customPattern) return null
        return this.getNextCustomDate(task, baseDate)
      
      default:
        return null
    }
  }

  private static getNextCustomDate(task: Task, baseDate: Date): Date | null {
    const pattern = task.customPattern
    if (!pattern || pattern.days.length === 0) return null

    const currentDate = new Date(baseDate)
    const lastDay = Math.max(...pattern.days)

    // Find next occurrence
    let nextDate = new Date(currentDate)
    nextDate.setDate(nextDate.getDate() + 1)

    while (true) {
      const dayOfMonth = nextDate.getDate()
      
      if (pattern.days.includes(dayOfMonth)) {
        return nextDate
      }

      if (dayOfMonth > lastDay && pattern.repeatEveryNDays) {
        nextDate.setDate(1)
        nextDate.setMonth(nextDate.getMonth() + 1)
        if (pattern.days.includes(nextDate.getDate())) {
          return nextDate
        }
      }

      nextDate.setDate(nextDate.getDate() + 1)

      if (nextDate.getTime() - currentDate.getTime() > 365 * 24 * 60 * 60 * 1000) {
        break
      }
    }

    return null
  }

  static getTodaysTasks(tasks: Task[]): Task[] {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    return tasks?.filter(task => {
      const dueDate = new Date(task?.dueDate)
      dueDate?.setHours(0, 0, 0, 0)
      return dueDate?.getTime() === today?.getTime()
    })
  }

  static getUpcomingTasks(tasks: Task[], days: number = 7): Task[] {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const endDate = new Date(today)
    endDate.setDate(endDate.getDate() + days)

    return tasks.filter(task => {
      const dueDate = new Date(task.dueDate)
      dueDate.setHours(0, 0, 0, 0)
      return dueDate >= today && dueDate < endDate
    }).sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
  }

  static generateGoogleCalendarLink(task: Task): string {
    const startDate = this.formatDateForGoogle(task.dueDate)
    const endDate = this.formatDateForGoogle(new Date(task.dueDate.getTime() + 60 * 60 * 1000))
    
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: task.title,
      details: task.description || '',
      dates: `${startDate}/${endDate}`,
    })

    return `https://calendar.google.com/calendar/render?${params.toString()}`
  }

  private static formatDateForGoogle(date: Date): string {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    
    return `${year}${month}${day}T${hours}${minutes}00`
  }
}
