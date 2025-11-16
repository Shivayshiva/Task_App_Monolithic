'use client'

import { Task, Subtask } from '@/lib/types'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Check, Trash2, Edit2, Calendar, Clock, ChevronDown, ChevronRight } from 'lucide-react'
import { TaskService } from '@/lib/task-service'
import { useState } from 'react'

interface TaskCardProps {
  task: Task
  onComplete: (id: string) => void
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onSubtaskToggle?: (taskId: string, subtaskId: string) => void
}

const PRIORITY_COLORS = {
  low: 'bg-blue-50 text-blue-700 border-l-4 border-l-blue-400 dark:bg-blue-950/40 dark:text-blue-300',
  medium: 'bg-amber-50 text-amber-700 border-l-4 border-l-amber-400 dark:bg-amber-950/40 dark:text-amber-300',
  high: 'bg-red-50 text-red-700 border-l-4 border-l-red-500 dark:bg-red-950/40 dark:text-red-300',
}

const PRIORITY_BADGE = {
  low: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
  high: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
}

const REPEAT_LABELS = {
  once: 'One-time',
  daily: 'Daily',
  alternate: 'Every 2 days',
  custom: 'Custom',
}

export function TaskCard({
  task,
  onComplete,
  onEdit,
  onDelete,
  onSubtaskToggle,
}: TaskCardProps) {
  const [showSubtasks, setShowSubtasks] = useState(false)
  const isOverdue = new Date() > new Date(task.dueDate) && !task.completed
  const isToday = new Date().toDateString() === new Date(task.dueDate).toDateString()

  const formatTime = (date: Date) => {
    const hours = date.getHours()
    const minutes = date.getMinutes()
    const ampm = hours >= 12 ? 'PM' : 'AM'
    const displayHours = hours % 12 || 12
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`
  }

  const taskDate = new Date(task.dueDate)
  const taskTime = formatTime(taskDate)

  // Calculate completion percentage based on subtasks
  const getCompletionPercentage = () => {
    if (!task.subtasks || task.subtasks.length === 0) {
      return task.completed ? 100 : 0
    }
    const completedCount = task.subtasks.filter(st => st.completed).length
    return Math.round((completedCount / task.subtasks.length) * 100)
  }

  const completionPercentage = getCompletionPercentage()
  const hasSubtasks = task.subtasks && task.subtasks.length > 0

  return (
    <Card
      className={`transition-all duration-200 hover:shadow-md ${
        PRIORITY_COLORS[task.priority]
      } ${
        task.completed ? 'opacity-60' : ''
      }`}
    >
      <div className="p-2.5">
        <div className="flex gap-2">
          {/* Checkbox */}
          <button
            onClick={() => onComplete(task.id)}
            className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
              task.completed
                ? 'bg-primary border-primary text-primary-foreground'
                : 'border-current opacity-40 hover:opacity-100 hover:border-primary'
            }`}
          >
            {task.completed && <Check className="w-3 h-3" />}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  {hasSubtasks && (
                    <button
                      onClick={() => setShowSubtasks(!showSubtasks)}
                      className="flex-shrink-0 opacity-60 hover:opacity-100"
                    >
                      {showSubtasks ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                  <h3
                    className={`font-semibold text-sm transition-all line-clamp-1 ${
                      task.completed
                        ? 'line-through opacity-70'
                        : ''
                    }`}
                  >
                    {task.title}
                  </h3>
                </div>
                {task.description && (
                  <p className="text-xs opacity-75 mt-0.5 line-clamp-1">{task.description}</p>
                )}
              </div>
              <span className={`px-1.5 py-0.5 rounded-full text-xs font-semibold flex-shrink-0 ${PRIORITY_BADGE[task.priority]}`}>
                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
              </span>
            </div>

            {/* Completion Progress */}
            <div className="mb-1.5">
              <div className="flex items-center gap-2 mb-0.5">
                <Progress value={completionPercentage} className="h-1.5 flex-1" />
                <span className="text-xs font-medium opacity-75">{completionPercentage}%</span>
              </div>
            </div>

            {/* Subtasks */}
            {hasSubtasks && showSubtasks && (
              <div className="ml-4 mb-1.5 space-y-1">
                {task.subtasks!.map((subtask) => (
                  <div key={subtask.id} className="flex items-center gap-1.5">
                    <button
                      onClick={() => onSubtaskToggle?.(task.id, subtask.id)}
                      className={`flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-all ${
                        subtask.completed
                          ? 'bg-primary border-primary text-primary-foreground'
                          : 'border-current opacity-40 hover:opacity-100'
                      }`}
                    >
                      {subtask.completed && <Check className="w-2.5 h-2.5" />}
                    </button>
                    <span
                      className={`text-xs ${
                        subtask.completed ? 'line-through opacity-60' : 'opacity-80'
                      }`}
                    >
                      {subtask.title}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Meta Info - Compact layout */}
            <div className="flex flex-wrap gap-1.5 items-center mt-1.5 mb-1.5">
              <div className="flex items-center gap-0.5 text-xs opacity-75">
                <Calendar className="w-3 h-3 flex-shrink-0" />
                {taskDate.toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                })}
                {isToday && <span className="text-primary font-semibold ml-0.5">(Today)</span>}
                {isOverdue && <span className="text-red-500 font-semibold ml-0.5">(Overdue)</span>}
              </div>
              <div className="flex items-center gap-0.5 text-xs opacity-75">
                <Clock className="w-3 h-3 flex-shrink-0" />
                {taskTime}
              </div>
              <span className="text-xs px-1.5 py-0.5 bg-current/10 rounded-full font-medium">
                {REPEAT_LABELS[task.repeatType]}
              </span>
            </div>

            {/* Tags */}
            {task.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-1.5">
                {task.tags.slice(0, 3).map(tag => (
                  <span
                    key={tag}
                    className="text-xs px-1.5 py-0.5 bg-background/50 rounded-full opacity-70"
                  >
                    #{tag}
                  </span>
                ))}
                {task.tags.length > 3 && (
                  <span className="text-xs opacity-50">+{task.tags.length - 3}</span>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-0.5">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onEdit(task)}
                className="opacity-60 hover:opacity-100 h-7 px-2"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onDelete(task.id)}
                className="opacity-60 hover:opacity-100 hover:text-destructive h-7 px-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
              <a
                href={TaskService.generateGoogleCalendarLink(task)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  size="sm"
                  variant="ghost"
                  className="opacity-60 hover:opacity-100 h-7 px-2"
                >
                  📅
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
