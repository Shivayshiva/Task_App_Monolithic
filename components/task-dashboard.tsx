'use client'

import { useState, useEffect } from 'react'
import { Task } from '@/lib/types'
import { TaskTemplate } from '@/lib/types'
import { TaskService } from '@/lib/task-service'
import { TaskForm } from './task-form'
import { TaskList } from './task-list'
import { TaskFilters } from './task-filters'
import { CalendarView } from './calendar-view'
import { PomodoroTimer } from './pomodoro-timer'
import { TaskTemplates } from './task-templates'
import { Calendar, ListTodo, Settings2, BarChart3, Download, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useRouter } from 'next/navigation'

export function TaskDashboard() {
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [templates, setTemplates] = useState<TaskTemplate[]>([])
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [viewMode, setViewMode] = useState<'list' | 'calendar' | 'analytics'>('list')
  const [filter, setFilter] = useState<'all' | 'today' | 'upcoming'>('all')
  const [showCompleted, setShowCompleted] = useState(false)
  const [showSidebar, setShowSidebar] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch tasks from API
  const fetchTasks = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await fetch('/api/tasks')
      
      if (!response.ok) {
        // throw new Error('Failed to fetch tasks')
        setIsLoading(false)
        setError('Failed to fetch tasks')
      }
      
      const data = await response.json()
      
      // Convert date strings to Date objects
      const parsedTasks = data?.tasks?.map((t: any) => ({
        ...t,
        dueDate: new Date(t?.dueDate),
        createdAt: new Date(t?.createdAt),
        updatedAt: new Date(t?.updatedAt),
        nextOccurrence: t?.nextOccurrence ? new Date(t?.nextOccurrence) : undefined,
      }))
      
      setTasks(parsedTasks)
    } catch (err) {
      console.error('Error fetching tasks:', err)
      setError(err instanceof Error ? err.message : 'Failed to load tasks')
    } finally {
      setIsLoading(false)
    }
  }

  // Load tasks on mount
  useEffect(() => {
    fetchTasks()
  }, [])

  // Refresh tasks when page becomes visible (e.g., returning from another tab)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !isLoading) {
        fetchTasks()
      }
    }

    window.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [isLoading])

  // Load templates from localStorage (can be migrated to API later)
  useEffect(() => {
    const savedTemplates = localStorage.getItem('taskTemplates')
    if (savedTemplates) {
      setTemplates(JSON.parse(savedTemplates))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('taskTemplates', JSON.stringify(templates))
  }, [templates])

  const handleAddTask = (task: Task) => {
    // Refresh tasks from API after adding/editing
    fetchTasks()
    setEditingTask(null)
  }

  const handleDeleteTask = async (id: string) => {
    // Optimistically update UI
    setTasks(tasks.filter(t => t.id !== id))
    // TODO: Call DELETE API when implemented
    // For now, refresh from API
    // await fetchTasks()
  }

  const handleCompleteTask = (id: string) => {
    setTasks(tasks.map(task => {
      if (task.id === id) {
        const updated = { ...task, completed: !task.completed, updatedAt: new Date() }
        
        if (!task.completed && task.repeatType !== 'once') {
          const nextDue = TaskService.generateNextOccurrence(updated)
          if (nextDue) {
            const newTask: Task = {
              ...task,
              id: `${task.id}-${Date.now()}`,
              dueDate: nextDue,
              completed: false,
              createdAt: new Date(),
              updatedAt: new Date(),
            }
            setTasks(prev => [...prev, newTask])
          }
        }
        
        return updated
      }
      return task
    }))
  }

  const handleEditTask = (task: Task) => {
    router.push(`/tasks/new?id=${task.id}`)
  }

  const handleSaveTemplate = (template: TaskTemplate) => {
    setTemplates([...templates, template])
  }

  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates.filter(t => t.id !== id))
  }

  const handleApplyTemplate = (template: TaskTemplate) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: template.title,
      description: template.description,
      dueDate: new Date(),
      completed: false,
      priority: template.priority,
      tags: template.tags,
      repeatType: template.repeatType,
      customPattern: template.customPattern,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    setTasks([...tasks, newTask])
  }

  const handleExport = () => {
    const data = {
      tasks,
      templates,
      exportedAt: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `task-master-backup-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string
        const data = JSON.parse(content)
        
        if (data.tasks) {
          const parsed = data.tasks.map((t: any) => ({
            ...t,
            dueDate: new Date(t.dueDate),
            createdAt: new Date(t.createdAt),
            updatedAt: new Date(t.updatedAt),
          }))
          setTasks(prev => [...prev, ...parsed])
        }
        
        if (data.templates) {
          setTemplates(prev => [...prev, ...data.templates])
        }
      } catch (error) {
        console.error('Import failed:', error)
      }
    }
    reader.readAsText(file)
  }

  const getFilteredTasks = () => {
    let filtered = tasks

    // Filter by completed status
    if (!showCompleted) {
      filtered = filtered.filter(t => !t.completed)
    }

    switch (filter) {
      case 'today':
        filtered = TaskService?.getTodaysTasks(filtered)
        break
      case 'upcoming':
        filtered = TaskService?.getUpcomingTasks(filtered, 7)
        break
    }

    // Sort: completed tasks at bottom, then by priority and due date
    return filtered?.sort((a, b) => {
      // First, separate completed and incomplete tasks
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1
      }
      
      // Then sort by priority
      const priorityOrder = { high: 0, medium: 1, low: 2 }
      if (priorityOrder[a?.priority] !== priorityOrder[b?.priority]) {
        return priorityOrder[a?.priority] - priorityOrder[b?.priority]
      }
      
      // Finally, sort by due date
      return a?.dueDate?.getTime() - b?.dueDate?.getTime()
    })
  }

  const handleSubtaskToggle = async (taskId: string, subtaskId: string) => {
    const task = tasks.find(t => t.id === taskId)
    if (!task || !task.subtasks) return

    const updatedSubtasks = task.subtasks.map(st =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    )

    // Check if all subtasks are completed, then mark task as completed
    const allCompleted = updatedSubtasks.every(st => st.completed)
    const updatedTask = {
      ...task,
      subtasks: updatedSubtasks,
      completed: allCompleted,
      updatedAt: new Date(),
    }

    // Optimistically update UI
    setTasks(tasks.map(t => t.id === taskId ? updatedTask : t))

    // TODO: Update via API when PATCH endpoint is available
    // For now, we'll need to refresh or implement PATCH
  }

  const filteredTasks = getFilteredTasks()
  const todaysTasks = TaskService?.getTodaysTasks(tasks)
  const completedCount = tasks?.filter(t => t?.completed)?.length

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex items-center justify-center">
        <div className="text-center">
          <div className="text-muted-foreground mb-2">Loading tasks...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex items-center justify-center">
        <Card className="p-6 max-w-md">
          <div className="text-center">
            <div className="text-destructive mb-2">Error loading tasks</div>
            <div className="text-sm text-muted-foreground mb-4">{error}</div>
            <Button onClick={fetchTasks} variant="outline">
              Retry
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-foreground mb-2">Task Master</h1>
              <p className="text-muted-foreground">Smart task management with analytics and focus tools</p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={fetchTasks}
                variant="outline"
                size="lg"
                title="Refresh tasks"
              >
                ↻ Refresh
              </Button>
              <Button
                onClick={() => router.push('/tasks/new')}
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                + Add Task
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4">
            <Card className="p-4 bg-card/50 backdrop-blur-sm">
              <div className="text-sm text-muted-foreground mb-1">Today</div>
              <div className="text-2xl font-bold text-primary">{todaysTasks.length}</div>
            </Card>
            <Card className="p-4 bg-card/50 backdrop-blur-sm">
              <div className="text-sm text-muted-foreground mb-1">Total Tasks</div>
              <div className="text-2xl font-bold text-secondary">{tasks.length}</div>
            </Card>
            <Card className="p-4 bg-card/50 backdrop-blur-sm">
              <div className="text-sm text-muted-foreground mb-1">Completed</div>
              <div className="text-2xl font-bold text-accent">{completedCount}</div>
            </Card>
            <Card className="p-4 bg-card/50 backdrop-blur-sm">
              <div className="text-sm text-muted-foreground mb-1">Rate</div>
              <div className="text-2xl font-bold text-primary">
                {tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0}%
              </div>
            </Card>
          </div>
        </div>

        <div className="flex gap-4 mb-6 flex-wrap items-center">
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <ListTodo className="w-4 h-4 mr-2" />
              List
            </Button>
            <Button
              variant={viewMode === 'calendar' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('calendar')}
            >
              <Calendar className="w-4 h-4 mr-2" />
              Calendar
            </Button>
            <Button
              variant={viewMode === 'analytics' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('analytics')}
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </Button>
          </div>

          <TaskFilters filter={filter} setFilter={setFilter} />

          <Button
            variant={showCompleted ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowCompleted(!showCompleted)}
          >
            {showCompleted ? 'Hide' : 'Show'} Completed ({completedCount})
          </Button>

          <div className="flex gap-2 ml-auto">
            <Button
              size="sm"
              variant="outline"
              onClick={handleExport}
              title="Download backup"
            >
              <Download className="w-4 h-4" />
            </Button>
            <label>
              <Button
                size="sm"
                variant="outline"
                asChild
                title="Import from backup"
              >
                <span>
                  <Upload className="w-4 h-4" />
                </span>
              </Button>
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {viewMode === 'list' && (
              <TaskList
                tasks={filteredTasks}
                onComplete={handleCompleteTask}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
                onSubtaskToggle={handleSubtaskToggle}
              />
            )}
            {viewMode === 'calendar' && <CalendarView tasks={tasks} />}
            {/* {viewMode === 'analytics' && <AnalyticsPanel tasks={tasks} />} */}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <PomodoroTimer workDuration={25} breakDuration={5} />

            <TaskTemplates
              templates={templates}
              onSaveTemplate={handleSaveTemplate}
              onDeleteTemplate={handleDeleteTemplate}
              onApplyTemplate={handleApplyTemplate}
              currentTask={editingTask || undefined}
            />

            <Card className="p-4 bg-accent/10 border-accent/20">
              <h3 className="font-semibold text-foreground mb-2">💡 Pro Tips</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Use Pomodoro to focus for 25 mins</li>
                <li>• Save task templates for quick creation</li>
                <li>• Export your data regularly</li>
                <li>• Check analytics for productivity patterns</li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
