import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/get-session'
import connectDB from '@/lib/db'
import Task from '@/lib/models/Task'
import { Task as TaskType } from '@/lib/types'
import mongoose from 'mongoose'

// GET /api/tasks - Get all tasks for the authenticated user
export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Connect to database
    await connectDB()

    // Get query parameters for filtering
    const searchParams = request.nextUrl.searchParams
    const completed = searchParams.get('completed')
    const priority = searchParams.get('priority')
    const tag = searchParams.get('tag')

    // Build query
    const query: any = {
      userId: new mongoose.Types.ObjectId(session.user.id),
    }

    if (completed !== null && completed !== undefined) {
      query.completed = completed === 'true'
    }

    if (priority && ['low', 'medium', 'high'].includes(priority)) {
      query.priority = priority
    }

    if (tag) {
      query.tags = { $in: [tag] }
    }

    // Fetch tasks
    const tasks = await Task?.find(query)?.sort({ dueDate: 1, createdAt: -1 })

    console.log('tasks_task_task', tasks)

    // Convert to Task type format
    // Ensure we always return an array, even if tasks is null/undefined or empty

    const formattedTasks: TaskType[] = (tasks || [])?.map((task) => ({
      id: task?._id?.toString(),
      title: task?.title,
      description: task?.description,
      dueDate: task?.dueDate,
      completed: task?.completed,
      priority: task?.priority,
      tags: task?.tags,
      repeatType: task?.repeatType,
      customPattern: task?.customPattern,
      googleCalendarEventId: task?.googleCalendarEventId,
      createdAt: task?.createdAt,
      updatedAt: task?.updatedAt,
      nextOccurrence: task?.nextOccurrence,
      subtasks: task?.subtasks || [],
      parentTaskId: task?.parentTaskId?.toString(),
    }))

    // Always return 200 success with tasks array (empty if no tasks found)
    return NextResponse.json({ tasks: formattedTasks }, { status: 200 })
  } catch (error) {
    console.error('Error fetching tasks:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tasks' },
      { status: 500 }
    )
  }
}

// POST /api/tasks - Create a new task
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Parse request body
    const body = await request.json()
    const {
      title,
      description,
      dueDate,
      priority = 'medium',
      tags = [],
      repeatType = 'once',
      customPattern,
      googleCalendarEventId,
      nextOccurrence,
      subtasks = [],
      parentTaskId,
    } = body

    // Validate required fields
    if (!title || !dueDate) {
      return NextResponse.json(
        { error: 'Title and due date are required' },
        { status: 400 }
      )
    }

    // Validate priority
    if (!['low', 'medium', 'high'].includes(priority)) {
      return NextResponse.json(
        { error: 'Invalid priority value' },
        { status: 400 }
      )
    }

    // Validate repeatType
    if (!['once', 'daily', 'alternate', 'custom'].includes(repeatType)) {
      return NextResponse.json(
        { error: 'Invalid repeat type' },
        { status: 400 }
      )
    }

    // Connect to database
    await connectDB()

    // Create new task
    const task = new Task({
      userId: new mongoose.Types.ObjectId(session.user.id),
      title,
      description,
      dueDate: new Date(dueDate),
      completed: false,
      priority,
      tags: Array.isArray(tags) ? tags : [],
      repeatType,
      customPattern,
      googleCalendarEventId,
      nextOccurrence: nextOccurrence ? new Date(nextOccurrence) : undefined,
      subtasks: Array.isArray(subtasks) ? subtasks : [],
      parentTaskId: parentTaskId ? new mongoose.Types.ObjectId(parentTaskId) : undefined,
    })

    // Save task
    const savedTask = await task.save()

    // Convert to Task type format
    const formattedTask: TaskType = {
      id: savedTask._id.toString(),
      title: savedTask.title,
      description: savedTask.description,
      dueDate: savedTask.dueDate,
      completed: savedTask.completed,
      priority: savedTask.priority,
      tags: savedTask.tags,
      repeatType: savedTask.repeatType,
      customPattern: savedTask.customPattern,
      googleCalendarEventId: savedTask.googleCalendarEventId,
      createdAt: savedTask.createdAt,
      updatedAt: savedTask.updatedAt,
      nextOccurrence: savedTask.nextOccurrence,
      subtasks: savedTask.subtasks || [],
      parentTaskId: savedTask.parentTaskId?.toString(),
    }

    return NextResponse.json(
      { task: formattedTask, message: 'Task created successfully' },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating task:', error)
    return NextResponse.json(
      { error: 'Failed to create task' },
      { status: 500 }
    )
  }
}

