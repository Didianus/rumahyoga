import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const dayOfWeek = searchParams.get('dayOfWeek')
    const programId = searchParams.get('programId')
    const instructorId = searchParams.get('instructorId')

    const where: Record<string, string> = {}
    if (dayOfWeek) where.dayOfWeek = dayOfWeek
    if (programId) where.programId = programId
    if (instructorId) where.instructorId = instructorId

    const schedules = await db.schedule.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        program: true,
        instructor: true,
      },
    })

    return NextResponse.json(schedules)
  } catch (error) {
    console.error('Error fetching schedules:', error)
    return NextResponse.json(
      { error: 'Failed to fetch schedules' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { dayOfWeek, startTime, endTime, programId, instructorId, maxCapacity, room } = body

    if (!dayOfWeek || !startTime || !endTime || !programId || !instructorId || !room) {
      return NextResponse.json(
        { error: 'Missing required fields: dayOfWeek, startTime, endTime, programId, instructorId, room' },
        { status: 400 }
      )
    }

    // Verify program exists
    const program = await db.program.findUnique({ where: { id: programId } })
    if (!program) {
      return NextResponse.json(
        { error: 'Program not found' },
        { status: 404 }
      )
    }

    // Verify instructor exists
    const instructor = await db.instructor.findUnique({ where: { id: instructorId } })
    if (!instructor) {
      return NextResponse.json(
        { error: 'Instructor not found' },
        { status: 404 }
      )
    }

    const schedule = await db.schedule.create({
      data: {
        dayOfWeek,
        startTime,
        endTime,
        programId,
        instructorId,
        maxCapacity: maxCapacity || 30,
        currentBooked: 0,
        room,
      },
      include: {
        program: true,
        instructor: true,
      },
    })

    return NextResponse.json(schedule, { status: 201 })
  } catch (error) {
    console.error('Error creating schedule:', error)
    return NextResponse.json(
      { error: 'Failed to create schedule' },
      { status: 500 }
    )
  }
}
