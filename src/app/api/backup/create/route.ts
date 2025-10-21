import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { withAuth } from '@/lib/auth'

export const POST = withAuth(async (request: NextRequest) => {
  try {
    const { type } = await request.json()
    
    if (!type || !['full', 'articles', 'media', 'categories'].includes(type)) {
      return NextResponse.json(
        { success: false, error: 'Invalid backup type' },
        { status: 400 }
      )
    }

    const backupsDir = path.join(process.cwd(), 'backups')
    if (!fs.existsSync(backupsDir)) {
      fs.mkdirSync(backupsDir, { recursive: true })
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const filename = `backup-${type}-${timestamp}.json`
    const backupPath = path.join(backupsDir, filename)

    const backupData: any = {
      type,
      createdAt: new Date().toISOString(),
      version: '1.0'
    }

    // Backup articles
    if (type === 'full' || type === 'articles') {
      const contentDir = path.join(process.cwd(), 'content')
      const articles: any[] = []

      const scanForArticles = function(dir: string, relativePath = '') {
        if (!fs.existsSync(dir)) return
        
        const items = fs.readdirSync(dir)
        for (const item of items) {
          const itemPath = path.join(dir, item)
          const stat = fs.statSync(itemPath)
          
          if (stat.isDirectory()) {
            scanForArticles(itemPath, path.join(relativePath, item))
          } else if (item.endsWith('.md')) {
            try {
              const content = fs.readFileSync(itemPath, 'utf-8')
              articles.push({
                filename: item,
                path: path.join(relativePath, item),
                content,
                lastModified: stat.mtime.toISOString(),
                size: stat.size
              })
            } catch (error) {
              console.error(`Error reading article ${itemPath}:`, error)
            }
          }
        }
      }

      scanForArticles(contentDir)
      backupData.articles = articles
    }

    // Backup media files
    if (type === 'full' || type === 'media') {
      const mediaDir = path.join(process.cwd(), 'public', 'images')
      const media: any[] = []

      if (fs.existsSync(mediaDir)) {
        const files = fs.readdirSync(mediaDir)
        for (const file of files) {
          const filePath = path.join(mediaDir, file)
          const stat = fs.statSync(filePath)
          
          if (stat.isFile()) {
            try {
              // For backup, we'll store file metadata and base64 content for small files
              const fileSize = stat.size
              let content: string | null = null
              
              // Only include file content for small files (< 1MB) to avoid huge backup files
              if (fileSize < 1024 * 1024) {
                const buffer = fs.readFileSync(filePath)
                content = buffer.toString('base64')
              }

              media.push({
                filename: file,
                path: `/images/${file}`,
                size: fileSize,
                lastModified: stat.mtime.toISOString(),
                mimeType: getMimeType(file),
                content // null for large files
              })
            } catch (error) {
              console.error(`Error reading media file ${filePath}:`, error)
            }
          }
        }
      }

      backupData.media = media
    }

    // Backup categories
    if (type === 'full' || type === 'categories') {
      const categoriesPath = path.join(process.cwd(), 'categories.json')
      if (fs.existsSync(categoriesPath)) {
        try {
          const categoriesContent = fs.readFileSync(categoriesPath, 'utf-8')
          backupData.categories = JSON.parse(categoriesContent)
        } catch (error) {
          console.error('Error reading categories:', error)
          backupData.categories = []
        }
      } else {
        backupData.categories = []
      }
    }

    // Write backup file
    fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2))

    // Get file stats for response
    const stat = fs.statSync(backupPath)

    return NextResponse.json({
      success: true,
      filename,
      size: stat.size,
      type,
      createdAt: backupData.createdAt,
      articleCount: backupData.articles?.length,
      mediaCount: backupData.media?.length,
      categoryCount: backupData.categories?.length
    })

  } catch (error) {
    console.error('Error creating backup:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create backup' },
      { status: 500 }
    )
  }
})

function getMimeType(filename: string): string {
  const ext = path.extname(filename).toLowerCase()
  switch (ext) {
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg'
    case '.png':
      return 'image/png'
    case '.gif':
      return 'image/gif'
    case '.svg':
      return 'image/svg+xml'
    case '.webp':
      return 'image/webp'
    default:
      return 'application/octet-stream'
  }
}