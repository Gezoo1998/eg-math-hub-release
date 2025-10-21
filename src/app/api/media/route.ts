import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

interface MediaFile {
  name: string
  path: string
  size: number
  type: string
  lastModified: Date
  usedIn: string[]
  dimensions?: { width: number; height: number }
}

export async function GET() {
  try {
    const publicImagesDir = path.join(process.cwd(), 'public', 'images')
    const contentDir = path.join(process.cwd(), 'content')
    
    if (!fs.existsSync(publicImagesDir)) {
      return NextResponse.json({
        success: true,
        files: [],
        stats: { totalFiles: 0, totalSize: 0, imageCount: 0, unusedFiles: 0 }
      })
    }

    // Get all files in the images directory
    const files = fs.readdirSync(publicImagesDir)
    const mediaFiles: MediaFile[] = []

    // Get all markdown files to check image usage
    const allMarkdownFiles: string[] = []
    
    const scanForMarkdownFiles = (dir: string) => {
      if (!fs.existsSync(dir)) return
      
      const items = fs.readdirSync(dir)
      for (const item of items) {
        const itemPath = path.join(dir, item)
        const stat = fs.statSync(itemPath)
        
        if (stat.isDirectory()) {
          scanForMarkdownFiles(itemPath)
        } else if (item.endsWith('.md')) {
          allMarkdownFiles.push(itemPath)
        }
      }
    }
    
    scanForMarkdownFiles(contentDir)

    // Process each media file
    for (const file of files) {
      const filePath = path.join(publicImagesDir, file)
      const stat = fs.statSync(filePath)
      
      if (stat.isFile()) {
        const webPath = `/images/${file}`
        const usedIn: string[] = []
        
        // Check which articles use this image
        for (const mdFile of allMarkdownFiles) {
          try {
            const content = fs.readFileSync(mdFile, 'utf-8')
            if (content.includes(file) || content.includes(webPath)) {
              const relativePath = path.relative(contentDir, mdFile)
              usedIn.push(relativePath)
            }
          } catch (error) {
            // Skip files that can't be read
          }
        }
        
        // Determine file type
        const ext = path.extname(file).toLowerCase()
        let mimeType = 'application/octet-stream'
        
        switch (ext) {
          case '.jpg':
          case '.jpeg':
            mimeType = 'image/jpeg'
            break
          case '.png':
            mimeType = 'image/png'
            break
          case '.gif':
            mimeType = 'image/gif'
            break
          case '.svg':
            mimeType = 'image/svg+xml'
            break
          case '.webp':
            mimeType = 'image/webp'
            break
        }

        // For SVG files, try to get dimensions from the file content
        let dimensions: { width: number; height: number } | undefined
        
        if (ext === '.svg') {
          try {
            const svgContent = fs.readFileSync(filePath, 'utf-8')
            const widthMatch = svgContent.match(/width="(\d+)"/i)
            const heightMatch = svgContent.match(/height="(\d+)"/i)
            
            if (widthMatch && heightMatch) {
              dimensions = {
                width: parseInt(widthMatch[1]),
                height: parseInt(heightMatch[1])
              }
            }
          } catch (error) {
            // Skip dimension extraction if it fails
          }
        }

        mediaFiles.push({
          name: file,
          path: webPath,
          size: stat.size,
          type: mimeType,
          lastModified: stat.mtime,
          usedIn,
          dimensions
        })
      }
    }

    // Calculate statistics
    const stats = {
      totalFiles: mediaFiles.length,
      totalSize: mediaFiles.reduce((sum, file) => sum + file.size, 0),
      imageCount: mediaFiles.filter(file => file.type.startsWith('image/')).length,
      unusedFiles: mediaFiles.filter(file => file.usedIn.length === 0).length
    }

    return NextResponse.json({
      success: true,
      files: mediaFiles,
      stats
    })

  } catch (error) {
    console.error('Error fetching media files:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch media files' },
      { status: 500 }
    )
  }
}