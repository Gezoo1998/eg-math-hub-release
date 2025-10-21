import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const { slug } = await request.json()
    
    if (!slug) {
      return NextResponse.json({ error: 'Article slug is required' }, { status: 400 })
    }

    const viewsFilePath = path.join(process.cwd(), 'content', 'views.json')
    
    // Read current views data
    let viewsData: Record<string, number> = {}
    if (fs.existsSync(viewsFilePath)) {
      const fileContent = fs.readFileSync(viewsFilePath, 'utf-8')
      viewsData = JSON.parse(fileContent)
    }

    // Increment view count for the article
    viewsData[slug] = (viewsData[slug] || 0) + 1

    // Write updated views data back to file
    fs.writeFileSync(viewsFilePath, JSON.stringify(viewsData, null, 2))

    return NextResponse.json({ 
      success: true, 
      views: viewsData[slug],
      message: `View count for ${slug} incremented to ${viewsData[slug]}`
    })

  } catch (error) {
    console.error('Error incrementing view count:', error)
    return NextResponse.json(
      { error: 'Failed to increment view count' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const slug = searchParams.get('slug')

    const viewsFilePath = path.join(process.cwd(), 'content', 'views.json')
    
    // Read current views data
    let viewsData: Record<string, number> = {}
    if (fs.existsSync(viewsFilePath)) {
      const fileContent = fs.readFileSync(viewsFilePath, 'utf-8')
      viewsData = JSON.parse(fileContent)
    }

    if (slug) {
      // Return view count for specific article
      return NextResponse.json({ 
        slug,
        views: viewsData[slug] || 0
      })
    } else {
      // Return all view counts
      return NextResponse.json(viewsData)
    }

  } catch (error) {
    console.error('Error getting view count:', error)
    return NextResponse.json(
      { error: 'Failed to get view count' },
      { status: 500 }
    )
  }
}