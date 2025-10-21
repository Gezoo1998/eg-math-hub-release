import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const { filename } = await request.json()
    
    if (!filename) {
      return NextResponse.json(
        { success: false, error: 'Filename is required' },
        { status: 400 }
      )
    }

    // Validate filename to prevent directory traversal
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return NextResponse.json(
        { success: false, error: 'Invalid filename' },
        { status: 400 }
      )
    }

    const backupsDir = path.join(process.cwd(), 'backups')
    const filePath = path.join(backupsDir, filename)

    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { success: false, error: 'Backup file not found' },
        { status: 404 }
      )
    }

    // Read and parse the backup file
    const backupContent = fs.readFileSync(filePath, 'utf-8')
    const backup = JSON.parse(backupContent)

    let restoredItems = 0
    const results: string[] = []

    // Restore articles
    if (backup.articles && backup.articles.length > 0) {
      const contentDir = path.join(process.cwd(), 'content')
      
      // Ensure content directory exists
      if (!fs.existsSync(contentDir)) {
        fs.mkdirSync(contentDir, { recursive: true })
      }

      for (const article of backup.articles) {
        try {
          const articlePath = path.join(contentDir, article.path)
          const articleDir = path.dirname(articlePath)
          
          // Ensure directory exists
          if (!fs.existsSync(articleDir)) {
            fs.mkdirSync(articleDir, { recursive: true })
          }

          // Write article content
          fs.writeFileSync(articlePath, article.fullContent || article.content, 'utf-8')
          restoredItems++
          results.push(`Restored article: ${article.path}`)
        } catch (error) {
          console.error(`Error restoring article ${article.path}:`, error)
          results.push(`Failed to restore article: ${article.path}`)
        }
      }
    }

    // Restore media files (if they contain base64 content)
    if (backup.media && backup.media.length > 0) {
      const mediaDir = path.join(process.cwd(), 'public', 'images')
      
      // Ensure media directory exists
      if (!fs.existsSync(mediaDir)) {
        fs.mkdirSync(mediaDir, { recursive: true })
      }

      for (const mediaFile of backup.media) {
        try {
          if (mediaFile.content) {
            // If backup contains base64 content, restore it
            const buffer = Buffer.from(mediaFile.content, 'base64')
            const filePath = path.join(mediaDir, mediaFile.filename)
            fs.writeFileSync(filePath, buffer)
            restoredItems++
            results.push(`Restored media file: ${mediaFile.filename}`)
          } else {
            results.push(`Skipped media file (no content): ${mediaFile.filename}`)
          }
        } catch (error) {
          console.error(`Error restoring media file ${mediaFile.filename}:`, error)
          results.push(`Failed to restore media file: ${mediaFile.filename}`)
        }
      }
    }

    // Restore categories
    if (backup.categories) {
      try {
        const categoriesPath = path.join(process.cwd(), 'categories.json')
        fs.writeFileSync(categoriesPath, JSON.stringify(backup.categories, null, 2), 'utf-8')
        restoredItems++
        results.push('Restored categories')
      } catch (error) {
        console.error('Error restoring categories:', error)
        results.push('Failed to restore categories')
      }
    }

    return NextResponse.json({
      success: true,
      message: `Restore completed. ${restoredItems} items restored.`,
      details: results,
      restoredItems,
      backupInfo: {
        type: backup.type,
        createdAt: backup.createdAt,
        articlesCount: backup.articles?.length || 0,
        mediaCount: backup.media?.length || 0,
        categoriesCount: backup.categories?.length || 0
      }
    })

  } catch (error) {
    console.error('Error restoring backup:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to restore backup' },
      { status: 500 }
    )
  }
}