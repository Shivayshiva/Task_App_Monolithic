'use client'

import { Task } from '@/lib/types'
import { TaskCard } from './task-card'
import { Card } from '@/components/ui/card'
import { AlertCircle } from 'lucide-react'

interface TaskListProps {
  tasks: Task[]
  onComplete: (id: string) => void
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onSubtaskToggle?: (taskId: string, subtaskId: string) => void
}

export function TaskList({
  tasks,
  onComplete,
  onEdit,
  onDelete,
  onSubtaskToggle,
}: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <Card className="p-12 text-center bg-card/50 backdrop-blur-sm">
        <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
        <p className="text-muted-foreground">No tasks found. Create one to get started!</p>
      </Card>
    )
  }

  return (
    <div className="space-y-2">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onComplete={onComplete}
          onEdit={onEdit}
          onDelete={onDelete}
          onSubtaskToggle={onSubtaskToggle}
        />
      ))}
    </div>
  )
}
