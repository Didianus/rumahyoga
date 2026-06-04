import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const membershipPlan = searchParams.get('membershipPlan')

    const where: Record<string, string> = {}
    if (status) where.status = status
    if (membershipPlan) where.membershipPlan = membershipPlan

    const members = await db.member.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        bookings: {
          include: {
            schedule: {
              include: {
                program: true,
              },
            },
          },
        },
      },
    })

    return NextResponse.json(members)
  } catch (error) {
    console.error('Error fetching members:', error)
    return NextResponse.json(
      { error: 'Failed to fetch members' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { fullName, email, phone, address, gender, dateOfBirth, membershipPlan, notes, paymentMethod } = body

    // Validate required fields
    if (!fullName || !email || !phone || !address || !gender || !dateOfBirth || !membershipPlan) {
      return NextResponse.json(
        { error: 'Missing required fields: fullName, email, phone, address, gender, dateOfBirth, membershipPlan' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Check for duplicate email
    const existingMember = await db.member.findUnique({ where: { email } })
    if (existingMember) {
      return NextResponse.json(
        { error: 'A member with this email already exists' },
        { status: 409 }
      )
    }

    // Validate gender
    const validGenders = ['Laki-laki', 'Perempuan']
    if (!validGenders.includes(gender)) {
      return NextResponse.json(
        { error: 'Invalid gender. Must be Laki-laki or Perempuan' },
        { status: 400 }
      )
    }

    // Validate membership plan
    const validPlans = ['Basic', 'Premium', 'Unlimited']
    if (!validPlans.includes(membershipPlan)) {
      return NextResponse.json(
        { error: 'Invalid membership plan. Must be Basic, Premium, or Unlimited' },
        { status: 400 }
      )
    }

    // Get plan price for receipt
    const plan = await db.membershipPlan.findFirst({
      where: { name: membershipPlan },
    })

    const member = await db.member.create({
      data: {
        fullName,
        email,
        phone,
        address,
        gender,
        dateOfBirth,
        membershipPlan,
        notes: notes || null,
        status: 'pending',
        paymentStatus: 'unpaid',
        paymentMethod: paymentMethod || null,
      },
    })

    // Create Order record for membership purchase
    const order = await db.order.create({
      data: {
        orderType: 'membership',
        customerId: member.id,
        customerName: fullName,
        customerEmail: email,
        customerPhone: phone,
        itemName: `Paket Membership ${membershipPlan}`,
        amount: plan?.price || 0,
        paymentMethod: paymentMethod || null,
        paymentStatus: 'unpaid',
        status: 'pending',
        notes: notes || null,
        membershipPlan,
        planDuration: plan?.duration || '',
      },
    })

    // Create notification for admin
    await db.notification.create({
      data: {
        type: 'new_member',
        title: 'Pendaftaran Member Baru',
        message: `${fullName} mendaftar paket ${membershipPlan} (${paymentMethod || 'belum pilih pembayaran'}) - ${plan ? `Rp ${plan.price.toLocaleString('id-ID')}` : 'harga belum ditentukan'}`,
        referenceId: order.id,
      },
    })

    return NextResponse.json({ ...member, planPrice: plan?.price || 0, planDuration: plan?.duration || '', orderId: order.id }, { status: 201 })
  } catch (error) {
    console.error('Error creating member:', error)
    return NextResponse.json(
      { error: 'Failed to create member' },
      { status: 500 }
    )
  }
}
