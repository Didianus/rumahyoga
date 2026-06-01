import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const specialty = searchParams.get('specialty')

    const where = specialty ? { specialty } : {}

    const instructors = await db.instructor.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        schedules: {
          include: {
            program: true,
          },
        },
      },
    })

    return NextResponse.json(instructors)
  } catch (error) {
    console.error('Error fetching instructors:', error)
    return NextResponse.json(
      { error: 'Failed to fetch instructors' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, specialty, bio, image, experience, certifications, rating } = body

    if (!name || !specialty || !bio) {
      return NextResponse.json(
        { error: 'Missing required fields: name, specialty, bio' },
        { status: 400 }
      )
    }

    const instructor = await db.instructor.create({
      data: {
        name,
        specialty,
        bio,
        image: image || '',
        experience: experience || 0,
        certifications: certifications || '',
        rating: rating || 0,
      },
    })

    return NextResponse.json(instructor, { status: 201 })
  } catch (error) {
    console.error('Error creating instructor:', error)
    return NextResponse.json(
      { error: 'Failed to create instructor' },
      { status: 500 }
    )
  }
}
