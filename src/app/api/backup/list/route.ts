import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

interface BackupInfo {
  filename: string
  size: number
  createdAt: string
  type: 'full' | 'articles' | 'media' | 'categories'
  articleCount?: number
  mediaCount?: number
  categoryCount?: number
}

export async function GET() {
  try {
    const backupsDir = path.join(process.cwd(), 'backups')
    
    if (!fs.existsSync(backupsDir)) {
      fs.mkdirSync(backupsDir, { recursive: true })
      return NextResponse.json({
        success: true,
        backups: [],
        lastBackup: null
      })
    }

    const files = fs.readdirSync(backupsDir)
    const backups: BackupInfo[] = []
    let lastBackup: string | null = null

    for (const file of files) {
      if (file.endsWith('.json') || file.endsWith('.zip')) {
        const filePath = path.join(backupsDir, file)
        const stat = fs.statSync(filePath)
        
        // Parse backup type from filename
        let type: 'full' | 'articles' | 'media' | 'categories' = 'full'
        if (file.includes('articles')) type = 'articles'
        else if (file.includes('media')) type = 'media'
        else if (file.includes('categories')) type = 'categories'

        // Try to read backup metadata if it's a JSON file
        let articleCount: number | undefined
        let mediaCount: number | undefined
        let categoryCount: number | undefined

        if (file.endsWith('.json')) {
          try {
            const content = fs.readFileSync(filePath, 'utf-8')
            const data = JSON.parse(content)
            
            if (data.articles) articleCount = data.articles.length
            if (data.media) mediaCount = data.media.length
            if (data.categories) categoryCount = data.categories.length
          } catch (error) {
            // Skip metadata if file can't be parsed
          }
        }

        const backup: BackupInfo = {
          filename: file,
          size: stat.size,
          createdAt: stat.mtime.toISOString(),
          type,
          articleCount,
          mediaCount,
          categoryCount
        }

        backups.push(backup)

        // Track the most recent backup
        if (!lastBackup || stat.mtime > new Date(lastBackup)) {
          lastBackup = stat.mtime.toISOString()
        }
      }
    }

    // Sort backups by creation date (newest first)
    backups.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return NextResponse.json({
      success: true,
      backups,
      lastBackup
    })

  } catch (error) {
    console.error('Error listing backups:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to list backups' },
      { status: 500 }
    )
  }
}