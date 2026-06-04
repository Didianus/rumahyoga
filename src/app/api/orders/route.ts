import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const orderType = searchParams.get('orderType')

    const where: Record<string, string> = {}
    if (status) where.status = status
    if (orderType) where.orderType = orderType

    const orders = await db.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, status, paymentStatus } = body

    if (!id) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 })
    }

    const existingOrder = await db.order.findUnique({ where: { id } })
    if (!existingOrder) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const updateData: Record<string, unknown> = {}
    if (status) updateData.status = status
    if (paymentStatus) updateData.paymentStatus = paymentStatus

    // If confirming payment, set confirmedAt and update paymentStatus
    if (status === 'confirmed') {
      updateData.confirmedAt = new Date().toISOString()
      updateData.paymentStatus = 'paid'

      // Also update the member's status if it's a membership order
      if (existingOrder.orderType === 'membership' && existingOrder.customerId) {
        await db.member.update({
          where: { id: existingOrder.customerId },
          data: {
            status: 'active',
            paymentStatus: 'paid',
            confirmedAt: new Date().toISOString(),
          },
        })
      }

      // Create notification for confirmed order
      await db.notification.create({
        data: {
          type: 'payment_received',
          title: 'Pembayaran Dikonfirmasi',
          message: `Pesanan ${existingOrder.orderType === 'membership' ? 'membership' : 'booking'} dari ${existingOrder.customerName} telah dikonfirmasi`,
          referenceId: existingOrder.id,
        },
      })
    }

    // If cancelling, also update member status for membership orders
    if (status === 'cancelled' && existingOrder.orderType === 'membership' && existingOrder.customerId) {
      await db.member.update({
        where: { id: existingOrder.customerId },
        data: {
          status: 'inactive',
          paymentStatus: 'unpaid',
        },
      })
    }

    const order = await db.order.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json(order)
  } catch (error) {
    console.error('Error updating order:', error)
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    )
  }
}
