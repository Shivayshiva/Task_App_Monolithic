'use client'

import { useState } from 'react'
import { Task, TaskTemplate } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Plus, Trash2, Copy } from 'lucide-react'

interface TaskTemplatesProps {
  templates: TaskTemplate[]
  onSaveTemplate: (template: TaskTemplate) => void
  onDeleteTemplate: (id: string) => void
  onApplyTemplate: (template: TaskTemplate) => void
  currentTask?: Task
}

export function TaskTemplates({
  templates,
  onSaveTemplate,
  onDeleteTemplate,
  onApplyTemplate,
  currentTask,
}: TaskTemplatesProps) {
  const [templateName, setTemplateName] = useState('')
  const [showForm, setShowForm] = useState(false)

  const handleSaveAsTemplate = () => {
    if (!templateName || !currentTask) return

    const template: TaskTemplate = {
      id: `template-${Date.now()}`,
      name: templateName,
      title: currentTask.title,
      description: currentTask.description,
      priority: currentTask.priority,
      tags: currentTask.tags,
      repeatType: currentTask.repeatType,
      customPattern: currentTask.customPattern,
      createdAt: new Date(),
    }

    onSaveTemplate(template)
    setTemplateName('')
    setShowForm(false)
  }

  return (
    <Card className="p-4 bg-card/50 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Task Templates</h3>
        {currentTask && !showForm && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowForm(true)}
          >
            <Plus className="w-4 h-4 mr-1" />
            Save as Template
          </Button>
        )}
      </div>

      {showForm && (
        <div className="mb-4 p-3 bg-primary/5 rounded-md flex gap-2">
          <Input
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            placeholder="Template name..."
            className="bg-input text-foreground"
          />
          <Button
            size="sm"
            onClick={handleSaveAsTemplate}
            className="bg-primary text-primary-foreground"
          >
            Save
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowForm(false)}
          >
            Cancel
          </Button>
        </div>
      )}

      {templates.length === 0 ? (
        <p className="text-sm text-muted-foreground">No templates yet. Create one to get started!</p>
      ) : (
        <div className="space-y-2">
          {templates.map(template => (
            <div
              key={template.id}
              className="flex items-center justify-between p-2 bg-muted/30 rounded-md hover:bg-muted/50 transition-colors"
            >
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{template.name}</p>
                <p className="text-xs text-muted-foreground">{template.title}</p>
              </div>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onApplyTemplate(template)}
                >
                  <Copy className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onDeleteTemplate(template.id)}
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
