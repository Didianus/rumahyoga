import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const slug = searchParams.get('slug')
    const publishedOnly = searchParams.get('published')

    const where: Record<string, unknown> = {}

    if (category) where.category = category
    if (slug) where.slug = slug
    if (publishedOnly === 'true') where.published = true

    // Default: only show published articles unless explicitly requested
    if (!publishedOnly && !slug) {
      where.published = true
    }

    const articles = await db.article.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(articles)
  } catch (error) {
    console.error('Error fetching articles:', error)
    return NextResponse.json(
      { error: 'Failed to fetch articles' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, slug, excerpt, content, category, image, author, published } = body

    if (!title || !slug || !excerpt || !content || !category || !author) {
      return NextResponse.json(
        { error: 'Missing required fields: title, slug, excerpt, content, category, author' },
        { status: 400 }
      )
    }

    // Check for duplicate slug
    const existing = await db.article.findUnique({ where: { slug } })
    if (existing) {
      return NextResponse.json(
        { error: 'Article with this slug already exists' },
        { status: 409 }
      )
    }

    const article = await db.article.create({
      data: {
        title,
        slug,
        excerpt,
        content,
        category,
        image: image || '',
        author,
        published: published !== undefined ? published : true,
      },
    })

    return NextResponse.json(article, { status: 201 })
  } catch (error) {
    console.error('Error creating article:', error)
    return NextResponse.json(
      { error: 'Failed to create article' },
      { status: 500 }
    )
  }
}
