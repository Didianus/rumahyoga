import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')

    const where = category ? { category } : {}

    const gallery = await db.gallery.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(gallery)
  } catch (error) {
    console.error('Error fetching gallery:', error)
    return NextResponse.json(
      { error: 'Failed to fetch gallery items' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, image, category } = body

    if (!title || !description || !image || !category) {
      return NextResponse.json(
        { error: 'Missing required fields: title, description, image, category' },
        { status: 400 }
      )
    }

    const galleryItem = await db.gallery.create({
      data: {
        title,
        description,
        image,
        category,
      },
    })

    return NextResponse.json(galleryItem, { status: 201 })
  } catch (error) {
    console.error('Error creating gallery item:', error)
    return NextResponse.json(
      { error: 'Failed to create gallery item' },
      { status: 500 }
    )
  }
}
