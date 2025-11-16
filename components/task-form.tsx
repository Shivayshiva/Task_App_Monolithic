'use client'

import { useState, useEffect } from 'react'
import { Task, RepeatType, CustomRepeatPattern, Subtask } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { TaskService } from '@/lib/task-service'
import { ChevronDown, Plus, X, Check } from 'lucide-react'

interface TaskFormProps {
  task?: Task | null
  onSubmit: (task: Task) => void
  onCancel: () => void
  isSubmitting?: boolean
}

export function TaskForm({ task, onSubmit, onCancel, isSubmitting = false }: TaskFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [repeatType, setRepeatType] = useState<RepeatType>('once')
  const [customDays, setCustomDays] = useState<number[]>([])
  const [repeatEveryN, setRepeatEveryN] = useState(14)
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [showCustomPattern, setShowCustomPattern] = useState(false)
  const [addToGoogle, setAddToGoogle] = useState(false)
  const [subtasks, setSubtasks] = useState<Subtask[]>([])
  const [subtaskInput, setSubtaskInput] = useState('')

  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description || '')
      setDueDate(task.dueDate.toISOString().split('T')[0])
      setPriority(task.priority)
      setRepeatType(task.repeatType)
      setTags(task.tags)
      if (task.customPattern) {
        setCustomDays(task.customPattern.days)
        setRepeatEveryN(task.customPattern.repeatEveryNDays || 14)
      }
      if (task.subtasks) {
        setSubtasks(task.subtasks)
      }
    } else {
      setDueDate(new Date().toISOString().split('T')[0])
    }
  }, [task])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !dueDate) return

    const customPattern: CustomRepeatPattern = {
      days: customDays,
      repeatEveryNDays: repeatEveryN,
    }

    const newTask: Task = {
      id: task?.id || `task-${Date.now()}`,
      title,
      description,
      dueDate: new Date(dueDate),
      completed: task?.completed || false,
      priority,
      tags,
      repeatType,
      customPattern: repeatType === 'custom' ? customPattern : undefined,
      googleCalendarEventId: task?.googleCalendarEventId,
      createdAt: task?.createdAt || new Date(),
      updatedAt: new Date(),
      subtasks: subtasks.length > 0 ? subtasks : undefined,
    }

    if (addToGoogle) {
      const googleLink = TaskService.generateGoogleCalendarLink(newTask)
      window.open(googleLink, '_blank')
    }

    onSubmit(newTask)
  }

  const handleAddTag = () => {
    if (tagInput && !tags.includes(tagInput)) {
      setTags([...tags, tagInput])
      setTagInput('')
    }
  }

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag))
  }

  const toggleCustomDay = (day: number) => {
    if (customDays.includes(day)) {
      setCustomDays(customDays.filter(d => d !== day))
    } else {
      setCustomDays([...customDays, day].sort((a, b) => a - b))
    }
  }

  const handleAddSubtask = () => {
    if (subtaskInput.trim() && !subtasks.some(st => st.title === subtaskInput.trim())) {
      const newSubtask: Subtask = {
        id: `subtask-${Date.now()}-${Math.random()}`,
        title: subtaskInput.trim(),
        completed: false,
      }
      setSubtasks([...subtasks, newSubtask])
      setSubtaskInput('')
    }
  }

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter(st => st.id !== id))
  }

  const handleToggleSubtask = (id: string) => {
    setSubtasks(subtasks.map(st => 
      st.id === id ? { ...st, completed: !st.completed } : st
    ))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-1">Task Title *</label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter task title"
          className="bg-input text-foreground"
          required
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-1">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add task details..."
          className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          rows={3}
        />
      </div>

      {/* Due Date */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-1">Due Date *</label>
        <Input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="bg-input text-foreground"
          required
        />
      </div>

      {/* Priority */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-1">Priority</label>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
          className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {/* Repeat Type */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-1">Repeat</label>
        <select
          value={repeatType}
          onChange={(e) => {
            setRepeatType(e.target.value as RepeatType)
            if (e.target.value === 'custom') {
              setShowCustomPattern(true)
            }
          }}
          className="w-full px-3 py-2 border border-border rounded-md bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="once">Once</option>
          <option value="daily">Daily</option>
          <option value="alternate">Alternate Days</option>
          <option value="custom">Custom Pattern</option>
        </select>
      </div>

      {/* Custom Pattern */}
      {repeatType === 'custom' && (
        <Card className="p-4 bg-primary/5 border-primary/20">
          <h4 className="font-medium text-foreground mb-3">Custom Repeat Pattern</h4>
          
          <div className="mb-4">
            <p className="text-sm text-muted-foreground mb-2">Select days of month:</p>
            <div className="grid grid-cols-7 gap-2">
              {[1, 3, 7, 14, 15, 21, 28].map(day => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleCustomDay(day)}
                  className={`p-2 rounded-md text-sm font-medium transition-colors ${
                    customDays.includes(day)
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-secondary'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
            {customDays.length > 0 && (
              <div className="mt-2 text-xs text-muted-foreground">
                Selected: {customDays.join(', ')}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Repeat every N days (after last selected day):
            </label>
            <Input
              type="number"
              value={repeatEveryN}
              onChange={(e) => setRepeatEveryN(parseInt(e.target.value))}
              min="1"
              className="bg-input text-foreground"
            />
          </div>
        </Card>
      )}

      {/* Subtasks */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-1">Subtasks</label>
        <div className="flex gap-2 mb-2">
          <Input
            value={subtaskInput}
            onChange={(e) => setSubtaskInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAddSubtask()
              }
            }}
            placeholder="Add a subtask and press Enter"
            className="bg-input text-foreground"
          />
          <Button type="button" onClick={handleAddSubtask} variant="outline" size="sm">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        {subtasks.length > 0 && (
          <div className="space-y-2 mb-2">
            {subtasks.map(subtask => (
              <div key={subtask.id} className="flex items-center gap-2 p-2 bg-muted/50 rounded-md">
                <button
                  type="button"
                  onClick={() => handleToggleSubtask(subtask.id)}
                  className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                    subtask.completed
                      ? 'bg-primary border-primary text-primary-foreground'
                      : 'border-current opacity-40 hover:opacity-100'
                  }`}
                >
                  {subtask.completed && <Check className="w-3 h-3" />}
                </button>
                <span className={`flex-1 text-sm ${subtask.completed ? 'line-through opacity-60' : ''}`}>
                  {subtask.title}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveSubtask(subtask.id)}
                  className="hover:bg-destructive/20 rounded-full p-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-1">Tags</label>
        <div className="flex gap-2 mb-2">
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAddTag()
              }
            }}
            placeholder="Add a tag and press Enter"
            className="bg-input text-foreground"
          />
          <Button type="button" onClick={handleAddTag} variant="outline" size="sm">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map(tag => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-3 py-1 bg-primary/20 text-primary rounded-full text-sm"
            >
              {tag}
              <button
                type="button"
                onClick={() => handleRemoveTag(tag)}
                className="hover:bg-primary/30 rounded-full p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Google Calendar */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={addToGoogle}
          onChange={(e) => setAddToGoogle(e.target.checked)}
          className="rounded border-border"
        />
        <span className="text-sm text-foreground">Add to Google Calendar</span>
      </label>

      {/* Actions */}
      <div className="flex gap-2 pt-4">
        <Button 
          type="submit" 
          className="flex-1 bg-primary text-primary-foreground"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating...' : task ? 'Update Task' : 'Add Task'}
        </Button>
        <Button 
          type="button" 
          onClick={onCancel} 
          variant="outline" 
          className="flex-1"
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
