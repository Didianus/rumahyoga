import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const scheduleId = searchParams.get('scheduleId')
    const memberEmail = searchParams.get('memberEmail')

    const where: Record<string, string> = {}
    if (status) where.status = status
    if (scheduleId) where.scheduleId = scheduleId
    if (memberEmail) where.memberEmail = memberEmail

    const bookings = await db.booking.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        schedule: {
          include: {
            program: true,
            instructor: true,
          },
        },
        member: true,
      },
    })

    return NextResponse.json(bookings)
  } catch (error) {
    console.error('Error fetching bookings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { memberName, memberEmail, memberPhone, scheduleId, classDate, notes } = body

    // Validate required fields
    if (!memberName || !memberEmail || !memberPhone || !scheduleId || !classDate) {
      return NextResponse.json(
        { error: 'Missing required fields: memberName, memberEmail, memberPhone, scheduleId, classDate' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(memberEmail)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Verify schedule exists and check capacity
    const schedule = await db.schedule.findUnique({
      where: { id: scheduleId },
      include: { program: true, instructor: true },
    })

    if (!schedule) {
      return NextResponse.json(
        { error: 'Schedule not found' },
        { status: 404 }
      )
    }

    if (schedule.currentBooked >= schedule.maxCapacity) {
      return NextResponse.json(
        { error: 'This class is already fully booked', currentBooked: schedule.currentBooked, maxCapacity: schedule.maxCapacity },
        { status: 409 }
      )
    }

    // Check for duplicate booking (same email, same schedule, same date, not cancelled)
    const existingBooking = await db.booking.findFirst({
      where: {
        memberEmail,
        scheduleId,
        classDate,
        status: { not: 'cancelled' },
      },
    })

    if (existingBooking) {
      return NextResponse.json(
        { error: 'You already have a booking for this class on this date' },
        { status: 409 }
      )
    }

    // Create booking and increment currentBooked in a transaction
    const booking = await db.$transaction(async (tx) => {
      const newBooking = await tx.booking.create({
        data: {
          memberName,
          memberEmail,
          memberPhone,
          scheduleId,
          classDate,
          notes: notes || null,
          status: 'confirmed',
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

      await tx.schedule.update({
        where: { id: scheduleId },
        data: { currentBooked: { increment: 1 } },
      })

      // Create Order record for booking
      const order = await tx.order.create({
        data: {
          orderType: 'booking',
          customerName: memberName,
          customerEmail: memberEmail,
          customerPhone: memberPhone,
          itemName: `${schedule.program.name} - ${schedule.dayOfWeek} ${schedule.startTime}-${schedule.endTime}`,
          amount: 0,
          paymentStatus: 'paid',
          status: 'confirmed',
          notes: notes || null,
          bookingId: newBooking.id,
        },
      })

      // Create notification for admin
      await tx.notification.create({
        data: {
          type: 'new_booking',
          title: 'Booking Kelas Baru',
          message: `${memberName} booking kelas ${schedule.program.name} (${schedule.dayOfWeek}, ${schedule.startTime}-${schedule.endTime}) tanggal ${classDate}`,
          referenceId: order.id,
        },
      })

      return newBooking
    })

    return NextResponse.json(booking, { status: 201 })
  } catch (error) {
    console.error('Error creating booking:', error)
    return NextResponse.json(
      { error: 'Failed to create booking' },
      { status: 500 }
    )
  }
}
