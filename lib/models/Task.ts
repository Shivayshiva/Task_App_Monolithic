import mongoose, { Schema, Model, Document } from 'mongoose'
import { CustomRepeatPattern, RepeatType } from '../types'
// import {RepeatType, CustomRepeatPattern } from '@/lib/types'

export interface ISubtask {
  id: string
  title: string
  completed: boolean
}

export interface ITask extends Document {
  userId: mongoose.Types.ObjectId
  title: string
  description?: string
  dueDate: Date
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  tags: string[]
  repeatType: 'once' | 'daily' | 'alternate' | 'custom'
  customPattern?: CustomRepeatPattern
  googleCalendarEventId?: string
  nextOccurrence?: Date
  subtasks?: ISubtask[]
  parentTaskId?: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const CustomRepeatPatternSchema = new Schema<CustomRepeatPattern>(
  {
    days: {
      type: [Number],
      required: true,
    },
    repeatEveryNDays: {
      type: Number,
    },
  },
  { _id: false }
)

const SubtaskSchema = new Schema<ISubtask>(
  {
    id: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
)

const TaskSchema = new Schema<ITask>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    tags: {
      type: [String],
      default: [],
    },
    repeatType: {
      type: String,
      enum: ['once', 'daily', 'alternate', 'custom'],
      default: 'once',
    },
    customPattern: {
      type: CustomRepeatPatternSchema,
    },
    googleCalendarEventId: {
      type: String,
    },
    nextOccurrence: {
      type: Date,
    },
    subtasks: {
      type: [SubtaskSchema],
      default: [],
    },
    parentTaskId: {
      type: Schema.Types.ObjectId,
      ref: 'Task',
      default: null,
    },
  },
  {
    timestamps: true, // This automatically adds createdAt and updatedAt
  }
)

// Prevent model re-compilation during development
const Task= mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema)

export default Task

