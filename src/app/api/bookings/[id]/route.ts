import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const existing = await db.booking.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      )
    }

    // Validate status if provided
    if (body.status) {
      const validStatuses = ['confirmed', 'cancelled', 'completed']
      if (!validStatuses.includes(body.status)) {
        return NextResponse.json(
          { error: 'Invalid status. Must be confirmed, cancelled, or completed' },
          { status: 400 }
        )
      }
    }

    // If cancelling a confirmed booking, decrement the schedule's currentBooked
    if (body.status === 'cancelled' && existing.status === 'confirmed') {
      await db.$transaction(async (tx) => {
        await tx.booking.update({
          where: { id },
          data: { status: 'cancelled' },
        })

        await tx.schedule.update({
          where: { id: existing.scheduleId },
          data: { currentBooked: { decrement: 1 } },
        })
      })

      const updatedBooking = await db.booking.findUnique({
        where: { id },
        include: {
          schedule: {
            include: {
              program: true,
              instructor: true,
            },
          },
        },
      })

      return NextResponse.json(updatedBooking)
    }

    const booking = await db.booking.update({
      where: { id },
      data: {
        ...(body.status !== undefined && { status: body.status }),
        ...(body.notes !== undefined && { notes: body.notes }),
      },
      include: {
        schedule: {
          include: {
            program: true,
            instructor: true,
          },
        },
      },
    })

    return NextResponse.json(booking)
  } catch (error) {
    console.error('Error updating booking:', error)
    return NextResponse.json(
      { error: 'Failed to update booking' },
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

    const existing = await db.booking.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      )
    }

    // If the booking is confirmed, decrement the schedule's currentBooked
    if (existing.status === 'confirmed') {
      await db.$transaction(async (tx) => {
        await tx.booking.delete({ where: { id } })
        await tx.schedule.update({
          where: { id: existing.scheduleId },
          data: { currentBooked: { decrement: 1 } },
        })
      })
    } else {
      await db.booking.delete({ where: { id } })
    }

    return NextResponse.json({ message: 'Booking deleted successfully' })
  } catch (error) {
    console.error('Error deleting booking:', error)
    return NextResponse.json(
      { error: 'Failed to delete booking' },
      { status: 500 }
    )
  }
}
