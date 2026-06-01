import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const level = searchParams.get('level')

    const where = level ? { level } : {}

    const programs = await db.program.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        schedules: {
          include: {
            instructor: true,
          },
        },
      },
    })

    return NextResponse.json(programs)
  } catch (error) {
    console.error('Error fetching programs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch programs' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, slug, description, benefits, duration, level, image, icon } = body

    if (!name || !slug || !description || !benefits || !duration || !level) {
      return NextResponse.json(
        { error: 'Missing required fields: name, slug, description, benefits, duration, level' },
        { status: 400 }
      )
    }

    // Check for duplicate slug
    const existing = await db.program.findUnique({ where: { slug } })
    if (existing) {
      return NextResponse.json(
        { error: 'Program with this slug already exists' },
        { status: 409 }
      )
    }

    const program = await db.program.create({
      data: {
        name,
        slug,
        description,
        benefits,
        duration,
        level,
        image: image || '',
        icon: icon || '',
      },
    })

    return NextResponse.json(program, { status: 201 })
  } catch (error) {
    console.error('Error creating program:', error)
    return NextResponse.json(
      { error: 'Failed to create program' },
      { status: 500 }
    )
  }
}
