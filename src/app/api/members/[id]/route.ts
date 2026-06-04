import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const existing = await db.member.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Member not found' },
        { status: 404 }
      )
    }

    // If updating email, check for duplicates
    if (body.email && body.email !== existing.email) {
      const duplicate = await db.member.findUnique({ where: { email: body.email } })
      if (duplicate) {
        return NextResponse.json(
          { error: 'A member with this email already exists' },
          { status: 409 }
        )
      }
    }

    // Validate status if provided
    if (body.status) {
      const validStatuses = ['pending', 'active', 'inactive', 'expired']
      if (!validStatuses.includes(body.status)) {
        return NextResponse.json(
          { error: 'Invalid status. Must be pending, active, inactive, or expired' },
          { status: 400 }
        )
      }
    }

    // Validate membership plan if provided
    if (body.membershipPlan) {
      const validPlans = ['Basic', 'Premium', 'Unlimited']
      if (!validPlans.includes(body.membershipPlan)) {
        return NextResponse.json(
          { error: 'Invalid membership plan. Must be Basic, Premium, or Unlimited' },
          { status: 400 }
        )
      }
    }

    // If admin confirms member (status: active + paymentStatus: paid), set confirmedAt
    const confirmedAt = (body.status === 'active' && body.paymentStatus === 'paid' && existing.paymentStatus !== 'paid')
      ? new Date().toISOString()
      : body.confirmedAt !== undefined ? body.confirmedAt : undefined

    const member = await db.member.update({
      where: { id },
      data: {
        ...(body.fullName !== undefined && { fullName: body.fullName }),
        ...(body.email !== undefined && { email: body.email }),
        ...(body.phone !== undefined && { phone: body.phone }),
        ...(body.address !== undefined && { address: body.address }),
        ...(body.gender !== undefined && { gender: body.gender }),
        ...(body.dateOfBirth !== undefined && { dateOfBirth: body.dateOfBirth }),
        ...(body.membershipPlan !== undefined && { membershipPlan: body.membershipPlan }),
        ...(body.notes !== undefined && { notes: body.notes }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.paymentStatus !== undefined && { paymentStatus: body.paymentStatus }),
        ...(body.paymentMethod !== undefined && { paymentMethod: body.paymentMethod }),
        ...(confirmedAt !== undefined && { confirmedAt }),
      },
    })

    return NextResponse.json(member)
  } catch (error) {
    console.error('Error updating member:', error)
    return NextResponse.json(
      { error: 'Failed to update member' },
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

    const existing = await db.member.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Member not found' },
        { status: 404 }
      )
    }

    await db.member.delete({ where: { id } })

    return NextResponse.json({ message: 'Member deleted successfully' })
  } catch (error) {
    console.error('Error deleting member:', error)
    return NextResponse.json(
      { error: 'Failed to delete member' },
      { status: 500 }
    )
  }
}
