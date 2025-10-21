import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/gif',
      'image/svg+xml',
      'image/webp'
    ]
    
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: 'Invalid file type. Only images are allowed.' },
        { status: 400 }
      )
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, error: 'File size too large. Maximum size is 5MB.' },
        { status: 400 }
      )
    }

    // Create images directory if it doesn't exist
    const imagesDir = path.join(process.cwd(), 'public', 'images')
    if (!fs.existsSync(imagesDir)) {
      fs.mkdirSync(imagesDir, { recursive: true })
    }

    // Generate unique filename to avoid conflicts
    const timestamp = Date.now()
    const originalName = file.name
    const extension = path.extname(originalName)
    const baseName = path.basename(originalName, extension)
    const fileName = `${baseName}_${timestamp}${extension}`
    
    const filePath = path.join(imagesDir, fileName)

    // Convert file to buffer and save
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    
    fs.writeFileSync(filePath, buffer)

    // Return success response with file info
    const webPath = `/images/${fileName}`
    
    return NextResponse.json({
      success: true,
      file: {
        name: fileName,
        originalName: originalName,
        path: webPath,
        size: file.size,
        type: file.type,
        uploadedAt: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Error uploading file:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to upload file' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const fileName = searchParams.get('file')
    
    if (!fileName) {
      return NextResponse.json(
        { success: false, error: 'No file name provided' },
        { status: 400 }
      )
    }

    const filePath = path.join(process.cwd(), 'public', 'images', fileName)
    
    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { success: false, error: 'File not found' },
        { status: 404 }
      )
    }

    // Check if file is being used in any articles
    const contentDir = path.join(process.cwd(), 'content')
    const usedIn: string[] = []
    
    const checkFileUsage = (dir: string) => {
      if (!fs.existsSync(dir)) return
      
      const items = fs.readdirSync(dir)
      for (const item of items) {
        const itemPath = path.join(dir, item)
        const stat = fs.statSync(itemPath)
        
        if (stat.isDirectory()) {
          checkFileUsage(itemPath)
        } else if (item.endsWith('.md')) {
          try {
            const content = fs.readFileSync(itemPath, 'utf-8')
            if (content.includes(fileName) || content.includes(`/images/${fileName}`)) {
              const relativePath = path.relative(contentDir, itemPath)
              usedIn.push(relativePath)
            }
          } catch (error) {
            // Skip files that can't be read
          }
        }
      }
    }
    
    checkFileUsage(contentDir)

    if (usedIn.length > 0) {
      return NextResponse.json({
        success: false,
        error: `Cannot delete file. It is being used in: ${usedIn.join(', ')}`,
        usedIn
      }, { status: 400 })
    }

    // Delete the file
    fs.unlinkSync(filePath)

    return NextResponse.json({
      success: true,
      message: 'File deleted successfully'
    })

  } catch (error) {
    console.error('Error deleting file:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete file' },
      { status: 500 }
    )
  }
}