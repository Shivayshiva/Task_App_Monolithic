'use client'

import { Button } from '@/components/ui/button'
import { Filter } from 'lucide-react'

interface TaskFiltersProps {
  filter: 'all' | 'today' | 'upcoming'
  setFilter: (filter: 'all' | 'today' | 'upcoming') => void
}

export function TaskFilters({ filter, setFilter }: TaskFiltersProps) {
  return (
    <div className="flex gap-2">
      <Button
        variant={filter === 'all' ? 'default' : 'outline'}
        size="sm"
        onClick={() => setFilter('all')}
      >
        All
      </Button>
      <Button
        variant={filter === 'today' ? 'default' : 'outline'}
        size="sm"
        onClick={() => setFilter('today')}
      >
        Today
      </Button>
      <Button
        variant={filter === 'upcoming' ? 'default' : 'outline'}
        size="sm"
        onClick={() => setFilter('upcoming')}
      >
        Upcoming
      </Button>
    </div>
  )
}
