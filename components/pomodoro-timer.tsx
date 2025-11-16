'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Play, Pause, RotateCcw, Volume2, VolumeX, Settings } from 'lucide-react'

interface PomodoroTimerProps {
  workDuration?: number
  breakDuration?: number
}

export function PomodoroTimer({
  workDuration = 25,
  breakDuration = 5,
}: PomodoroTimerProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [isWorkSession, setIsWorkSession] = useState(true)
  const [timeLeft, setTimeLeft] = useState(workDuration * 60)
  const [sessionsCompleted, setSessionsCompleted] = useState(0)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [workMinutes, setWorkMinutes] = useState(workDuration)
  const [breakMinutes, setBreakMinutes] = useState(breakDuration)

  useEffect(() => {
    if (!isRunning) return

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          playSound()
          if (isWorkSession) {
            setSessionsCompleted(prev => prev + 1)
            setIsWorkSession(false)
            return breakMinutes * 60
          } else {
            setIsWorkSession(true)
            return workMinutes * 60
          }
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isRunning, isWorkSession, workMinutes, breakMinutes])

  const playSound = () => {
    if (soundEnabled) {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.value = 800
      oscillator.type = 'sine'

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.5)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  const handleReset = () => {
    setIsRunning(false)
    setIsWorkSession(true)
    setTimeLeft(workMinutes * 60)
    setSessionsCompleted(0)
  }

  const handleSaveDurations = () => {
    if (workMinutes > 0 && breakMinutes > 0) {
      setTimeLeft(workMinutes * 60)
      setIsWorkSession(true)
      setSessionsCompleted(0)
      setEditMode(false)
    }
  }

  if (editMode) {
    return (
      <Card className="p-6 bg-gradient-to-br from-primary/20 to-primary/5 border-primary/30">
        <h3 className="font-semibold text-foreground mb-6">Edit Timer Duration</h3>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Work Duration (minutes)
            </label>
            <input
              type="number"
              min="1"
              max="120"
              value={workMinutes}
              onChange={(e) => setWorkMinutes(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Break Duration (minutes)
            </label>
            <input
              type="number"
              min="1"
              max="60"
              value={breakMinutes}
              onChange={(e) => setBreakMinutes(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              onClick={handleSaveDurations}
              className="bg-primary text-primary-foreground hover:bg-primary/90 flex-1"
            >
              Save
            </Button>
            <Button
              variant="outline"
              onClick={() => setEditMode(false)}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6 bg-gradient-to-br from-primary/20 to-primary/5 border-primary/30 text-center">
      <h3 className="font-semibold text-foreground mb-4">Pomodoro Timer</h3>

      {/* Timer Display */}
      <div className="mb-6">
        <div className="text-6xl font-bold text-primary font-mono mb-2">
          {formatTime(timeLeft)}
        </div>
        <p className="text-sm text-muted-foreground">
          {isWorkSession ? '🎯 Work Session' : '☕ Break Time'} • {sessionsCompleted} sessions
        </p>
      </div>

      {/* Controls */}
      <div className="flex gap-2 justify-center mb-4">
        <Button
          size="sm"
          onClick={() => setIsRunning(!isRunning)}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4 mr-1" />
              Pause
            </>
          ) : (
            <>
              <Play className="w-4 h-4 mr-1" />
              Start
            </>
          )}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={handleReset}
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setSoundEnabled(!soundEnabled)}
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setEditMode(true)}
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  )
}
