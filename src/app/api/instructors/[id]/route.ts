import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const existing = await db.instructor.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Instructor not found' },
        { status: 404 }
      )
    }

    const instructor = await db.instructor.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.specialty !== undefined && { specialty: body.specialty }),
        ...(body.bio !== undefined && { bio: body.bio }),
        ...(body.image !== undefined && { image: body.image }),
        ...(body.experience !== undefined && { experience: body.experience }),
        ...(body.certifications !== undefined && { certifications: body.certifications }),
        ...(body.rating !== undefined && { rating: body.rating }),
      },
    })

    return NextResponse.json(instructor)
  } catch (error) {
    console.error('Error updating instructor:', error)
    return NextResponse.json(
      { error: 'Failed to update instructor' },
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

    const existing = await db.instructor.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Instructor not found' },
        { status: 404 }
      )
    }

    await db.instructor.delete({ where: { id } })

    return NextResponse.json({ message: 'Instructor deleted successfully' })
  } catch (error) {
    console.error('Error deleting instructor:', error)
    return NextResponse.json(
      { error: 'Failed to delete instructor' },
      { status: 500 }
    )
  }
}
