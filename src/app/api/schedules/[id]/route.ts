import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const existing = await db.schedule.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Schedule not found' },
        { status: 404 }
      )
    }

    // Verify program exists if being changed
    if (body.programId && body.programId !== existing.programId) {
      const program = await db.program.findUnique({ where: { id: body.programId } })
      if (!program) {
        return NextResponse.json(
          { error: 'Program not found' },
          { status: 404 }
        )
      }
    }

    // Verify instructor exists if being changed
    if (body.instructorId && body.instructorId !== existing.instructorId) {
      const instructor = await db.instructor.findUnique({ where: { id: body.instructorId } })
      if (!instructor) {
        return NextResponse.json(
          { error: 'Instructor not found' },
          { status: 404 }
        )
      }
    }

    // Prevent setting currentBooked above maxCapacity
    if (body.currentBooked !== undefined && body.maxCapacity !== undefined) {
      if (body.currentBooked > body.maxCapacity) {
        return NextResponse.json(
          { error: 'currentBooked cannot exceed maxCapacity' },
          { status: 400 }
        )
      }
    } else if (body.currentBooked !== undefined && body.currentBooked > existing.maxCapacity) {
      return NextResponse.json(
        { error: 'currentBooked cannot exceed maxCapacity' },
        { status: 400 }
      )
    } else if (body.maxCapacity !== undefined && existing.currentBooked > body.maxCapacity) {
      return NextResponse.json(
        { error: `Cannot set maxCapacity below current bookings (${existing.currentBooked})` },
        { status: 400 }
      )
    }

    const schedule = await db.schedule.update({
      where: { id },
      data: {
        ...(body.dayOfWeek !== undefined && { dayOfWeek: body.dayOfWeek }),
        ...(body.startTime !== undefined && { startTime: body.startTime }),
        ...(body.endTime !== undefined && { endTime: body.endTime }),
        ...(body.programId !== undefined && { programId: body.programId }),
        ...(body.instructorId !== undefined && { instructorId: body.instructorId }),
        ...(body.maxCapacity !== undefined && { maxCapacity: body.maxCapacity }),
        ...(body.currentBooked !== undefined && { currentBooked: body.currentBooked }),
        ...(body.room !== undefined && { room: body.room }),
      },
      include: {
        program: true,
        instructor: true,
      },
    })

    return NextResponse.json(schedule)
  } catch (error) {
    console.error('Error updating schedule:', error)
    return NextResponse.json(
      { error: 'Failed to update schedule' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const existing = await db.schedule.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Schedule not found' },
        { status: 404 }
      )
    }

    await db.schedule.delete({ where: { id } })

    return NextResponse.json({ message: 'Schedule deleted successfully' })
  } catch (error) {
    console.error('Error deleting schedule:', error)
    return NextResponse.json(
      { error: 'Failed to delete schedule' },
      { status: 500 }
    )
  }
}
