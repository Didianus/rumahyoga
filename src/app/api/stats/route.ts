import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Total members
    const totalMembers = await db.member.count()

    // Total bookings
    const totalBookings = await db.booking.count()

    // Active members
    const activeMembers = await db.member.count({
      where: { status: 'active' },
    })

    // Bookings by program
    const bookings = await db.booking.findMany({
      include: {
        schedule: {
          include: {
            program: true,
          },
        },
      },
    })

    const bookingsByProgram: Record<string, number> = {}
    bookings.forEach((booking) => {
      const programName = booking.schedule?.program?.name || 'Unknown'
      bookingsByProgram[programName] = (bookingsByProgram[programName] || 0) + 1
    })

    // Members by plan
    const members = await db.member.findMany({
      select: { membershipPlan: true },
    })

    const membersByPlan: Record<string, number> = {}
    members.forEach((member) => {
      membersByPlan[member.membershipPlan] = (membersByPlan[member.membershipPlan] || 0) + 1
    })

    // Recent bookings (last 10)
    const recentBookings = await db.booking.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        schedule: {
          include: {
            program: true,
            instructor: true,
          },
        },
      },
    })

    // Popular classes (by currentBooked)
    const popularClasses = await db.schedule.findMany({
      orderBy: { currentBooked: 'desc' },
      take: 5,
      include: {
        program: true,
        instructor: true,
      },
    })

    // Booking status breakdown
    const confirmedBookings = await db.booking.count({ where: { status: 'confirmed' } })
    const cancelledBookings = await db.booking.count({ where: { status: 'cancelled' } })
    const completedBookings = await db.booking.count({ where: { status: 'completed' } })

    // Total programs, instructors, schedules
    const totalPrograms = await db.program.count()
    const totalInstructors = await db.instructor.count()
    const totalSchedules = await db.schedule.count()

    return NextResponse.json({
      totalMembers,
      totalBookings,
      activeMembers,
      inactiveMembers: totalMembers - activeMembers,
      bookingsByProgram,
      membersByPlan,
      recentBookings,
      popularClasses,
      bookingStatusBreakdown: {
        confirmed: confirmedBookings,
        cancelled: cancelledBookings,
        completed: completedBookings,
      },
      totalPrograms,
      totalInstructors,
      totalSchedules,
    })
  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard statistics' },
      { status: 500 }
    )
  }
}
