'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Task } from '@/lib/types'
import { TaskForm } from '@/components/task-form'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export default function NewTaskPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const taskId = searchParams.get('id')
  const { toast } = useToast()
  
  const [tasks, setTasks] = useState<Task[]>([])
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Load tasks from localStorage (for editing existing tasks if needed)
  useEffect(() => {
    const savedTasks = localStorage.getItem('tasks')
    if (savedTasks) {
      const parsed = JSON.parse(savedTasks).map((t: any) => ({
        ...t,
        dueDate: new Date(t.dueDate),
        createdAt: new Date(t.createdAt),
        updatedAt: new Date(t.updatedAt),
        nextOccurrence: t.nextOccurrence ? new Date(t.nextOccurrence) : undefined,
      }))
      setTasks(parsed)

      if (taskId) {
        const taskToEdit = parsed.find((t: Task) => t.id === taskId)
        if (taskToEdit) {
          setEditingTask(taskToEdit)
        }
      }
    }
    setIsLoading(false)
  }, [taskId])

  const handleAddTask = async (task: Task) => {
    // If editing, keep using localStorage for now (can be updated later with PUT API)
    if (editingTask) {
      const updatedTasks = tasks.map(t => t.id === task.id ? task : t)
      localStorage.setItem('tasks', JSON.stringify(updatedTasks))
      toast({
        title: 'Task updated',
        description: 'Your task has been updated successfully.',
      })
      router.push('/')
      return
    }

    // Create new task via API
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          dueDate: task.dueDate.toISOString(),
          priority: task.priority,
          tags: task.tags,
          repeatType: task.repeatType,
          customPattern: task.customPattern,
          googleCalendarEventId: task.googleCalendarEventId,
          nextOccurrence: task.nextOccurrence ? task.nextOccurrence.toISOString() : undefined,
          subtasks: task.subtasks || [],
          parentTaskId: task.parentTaskId,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create task')
      }

      const data = await response.json()
      
      toast({
        title: 'Task created',
        description: 'Your task has been created successfully.',
      })

      router.push('/')
    } catch (error) {
      console.error('Error creating task:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create task. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push('/')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="max-w-2xl mx-auto p-4 md:p-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={handleCancel}
            className="mb-4 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Tasks
          </Button>
          <h1 className="text-4xl font-bold text-foreground mb-2">
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </h1>
          <p className="text-muted-foreground">
            {editingTask 
              ? 'Update your task details and settings'
              : 'Add a new task with custom repeat settings and Google Calendar integration'}
          </p>
        </div>

        {/* Form Card */}
        <Card className="p-8">
          <TaskForm
            task={editingTask}
            onSubmit={handleAddTask}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
          />
        </Card>
      </div>
    </div>
  )
}
