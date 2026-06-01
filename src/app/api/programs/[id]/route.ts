import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const existing = await db.program.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Program not found' },
        { status: 404 }
      )
    }

    // If slug is being changed, check for duplicates
    if (body.slug && body.slug !== existing.slug) {
      const duplicate = await db.program.findUnique({ where: { slug: body.slug } })
      if (duplicate) {
        return NextResponse.json(
          { error: 'Program with this slug already exists' },
          { status: 409 }
        )
      }
    }

    const program = await db.program.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.slug !== undefined && { slug: body.slug }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.benefits !== undefined && { benefits: body.benefits }),
        ...(body.duration !== undefined && { duration: body.duration }),
        ...(body.level !== undefined && { level: body.level }),
        ...(body.image !== undefined && { image: body.image }),
        ...(body.icon !== undefined && { icon: body.icon }),
      },
    })

    return NextResponse.json(program)
  } catch (error) {
    console.error('Error updating program:', error)
    return NextResponse.json(
      { error: 'Failed to update program' },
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

    const existing = await db.program.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Program not found' },
        { status: 404 }
      )
    }

    await db.program.delete({ where: { id } })

    return NextResponse.json({ message: 'Program deleted successfully' })
  } catch (error) {
    console.error('Error deleting program:', error)
    return NextResponse.json(
      { error: 'Failed to delete program' },
      { status: 500 }
    )
  }
}
