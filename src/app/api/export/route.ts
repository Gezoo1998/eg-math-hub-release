import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import archiver from 'archiver'

interface ExportOptions {
  includeArticles: boolean
  includeMedia: boolean
  includeCategories: boolean
  format: 'json' | 'markdown' | 'zip'
  dateRange?: {
    start: string
    end: string
  }
}

export async function POST(request: NextRequest) {
  try {
    const options: ExportOptions = await request.json()
    
    if (!options.includeArticles && !options.includeMedia && !options.includeCategories) {
      return NextResponse.json(
        { success: false, error: 'At least one content type must be selected' },
        { status: 400 }
      )
    }

    const exportData: any = {
      exportedAt: new Date().toISOString(),
      format: options.format,
      options
    }

    // Export articles
    if (options.includeArticles) {
      const contentDir = path.join(process.cwd(), 'content')
      const articles: any[] = []

      const scanForArticles = (dir: string, relativePath = '') => {
        if (!fs.existsSync(dir)) return
        
        const items = fs.readdirSync(dir)
        for (const item of items) {
          const itemPath = path.join(dir, item)
          const stat = fs.statSync(itemPath)
          
          if (stat.isDirectory()) {
            scanForArticles(itemPath, path.join(relativePath, item))
          } else if (item.endsWith('.md')) {
            try {
              // Check date range if specified
              if (options.dateRange) {
                const startDate = new Date(options.dateRange.start)
                const endDate = new Date(options.dateRange.end)
                if (stat.mtime < startDate || stat.mtime > endDate) {
                  return
                }
              }

              const content = fs.readFileSync(itemPath, 'utf-8')
              
              // Parse front matter
              const lines = content.split('\n')
              let frontMatter: any = {}
              let articleContent = content
              
              if (lines[0] === '---') {
                let endIndex = -1
                for (let i = 1; i < lines.length; i++) {
                  if (lines[i] === '---') {
                    endIndex = i
                    break
                  }
                }
                
                if (endIndex > 0) {
                  const frontMatterLines = lines.slice(1, endIndex)
                  for (const line of frontMatterLines) {
                    const [key, ...valueParts] = line.split(':')
                    if (key && valueParts.length > 0) {
                      const value = valueParts.join(':').trim().replace(/^["']|["']$/g, '')
                      frontMatter[key.trim()] = value
                    }
                  }
                  articleContent = lines.slice(endIndex + 1).join('\n')
                }
              }

              articles.push({
                filename: item,
                path: path.join(relativePath, item),
                frontMatter,
                content: articleContent,
                fullContent: content,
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
      exportData.articles = articles
    }

    // Export media files (metadata only for JSON/Markdown, actual files for ZIP)
    if (options.includeMedia) {
      const mediaDir = path.join(process.cwd(), 'public', 'images')
      const media: any[] = []

      if (fs.existsSync(mediaDir)) {
        const files = fs.readdirSync(mediaDir)
        for (const file of files) {
          const filePath = path.join(mediaDir, file)
          const stat = fs.statSync(filePath)
          
          if (stat.isFile()) {
            try {
              media.push({
                filename: file,
                path: `/images/${file}`,
                size: stat.size,
                lastModified: stat.mtime.toISOString(),
                mimeType: getMimeType(file)
              })
            } catch (error) {
              console.error(`Error reading media file ${filePath}:`, error)
            }
          }
        }
      }

      exportData.media = media
    }

    // Export categories
    if (options.includeCategories) {
      const categoriesPath = path.join(process.cwd(), 'categories.json')
      if (fs.existsSync(categoriesPath)) {
        try {
          const categoriesContent = fs.readFileSync(categoriesPath, 'utf-8')
          exportData.categories = JSON.parse(categoriesContent)
        } catch (error) {
          console.error('Error reading categories:', error)
          exportData.categories = []
        }
      } else {
        exportData.categories = []
      }
    }

    // Handle different export formats
    if (options.format === 'json') {
      const jsonContent = JSON.stringify(exportData, null, 2)
      
      return new NextResponse(jsonContent, {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="export-${new Date().toISOString().split('T')[0]}.json"`
        }
      })
    }

    if (options.format === 'markdown') {
      // Create a tar.gz with markdown files
      const { Readable } = require('stream')
      
      let markdownContent = '# Content Export\n\n'
      markdownContent += `Exported on: ${new Date().toISOString()}\n\n`
      
      if (exportData.articles) {
        markdownContent += '## Articles\n\n'
        for (const article of exportData.articles) {
          markdownContent += `### ${article.frontMatter.title || article.filename}\n\n`
          markdownContent += `**File:** ${article.path}\n`
          markdownContent += `**Last Modified:** ${article.lastModified}\n\n`
          markdownContent += article.content + '\n\n---\n\n'
        }
      }
      
      if (exportData.categories) {
        markdownContent += '## Categories\n\n'
        for (const category of exportData.categories) {
          markdownContent += `- ${category.name}: ${category.description || 'No description'}\n`
        }
        markdownContent += '\n'
      }
      
      if (exportData.media) {
        markdownContent += '## Media Files\n\n'
        for (const mediaFile of exportData.media) {
          markdownContent += `- ${mediaFile.filename} (${formatFileSize(mediaFile.size)})\n`
        }
      }

      return new NextResponse(markdownContent, {
        headers: {
          'Content-Type': 'text/markdown',
          'Content-Disposition': `attachment; filename="export-${new Date().toISOString().split('T')[0]}.md"`
        }
      })
    }

    if (options.format === 'zip') {
      // Create ZIP archive
      const archive = archiver('zip', { zlib: { level: 9 } })
      
      // Add articles
      if (exportData.articles) {
        for (const article of exportData.articles) {
          archive.append(article.fullContent, { name: `articles/${article.path}` })
        }
      }
      
      // Add media files
      if (exportData.media) {
        const mediaDir = path.join(process.cwd(), 'public', 'images')
        for (const mediaFile of exportData.media) {
          const filePath = path.join(mediaDir, mediaFile.filename)
          if (fs.existsSync(filePath)) {
            archive.file(filePath, { name: `media/${mediaFile.filename}` })
          }
        }
      }
      
      // Add categories
      if (exportData.categories) {
        archive.append(JSON.stringify(exportData.categories, null, 2), { name: 'categories.json' })
      }
      
      // Add export metadata
      archive.append(JSON.stringify({
        exportedAt: exportData.exportedAt,
        options: exportData.options,
        summary: {
          articles: exportData.articles?.length || 0,
          media: exportData.media?.length || 0,
          categories: exportData.categories?.length || 0
        }
      }, null, 2), { name: 'export-info.json' })

      archive.finalize()

      return new NextResponse(archive as any, {
        headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': `attachment; filename="export-${new Date().toISOString().split('T')[0]}.zip"`
        }
      })
    }

    return NextResponse.json(
      { success: false, error: 'Invalid export format' },
      { status: 400 }
    )

  } catch (error) {
    console.error('Error exporting content:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to export content' },
      { status: 500 }
    )
  }
}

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

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}