import { NextRequest, NextResponse } from 'next/server'
import { unlink } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

export async function DELETE(request: NextRequest) {
  try {
    const { files } = await request.json()
    
    if (!files || !Array.isArray(files)) {
      return NextResponse.json(
        { success: false, error: 'Files array is required' },
        { status: 400 }
      )
    }

    const results = []
    const publicDir = join(process.cwd(), 'public')

    for (const filePath of files) {
      try {
        // Remove leading slash and ensure it's in the images directory
        const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath
        const fullPath = join(publicDir, cleanPath)
        
        // Security check: ensure the file is within the public directory
        if (!fullPath.startsWith(publicDir)) {
          results.push({ 
            file: filePath, 
            success: false, 
            error: 'Invalid file path' 
          })
          continue
        }

        // Check if file exists
        if (!existsSync(fullPath)) {
          results.push({ 
            file: filePath, 
            success: false, 
            error: 'File not found' 
          })
          continue
        }

        // Delete the file
        await unlink(fullPath)
        results.push({ 
          file: filePath, 
          success: true 
        })
      } catch (error) {
        console.error(`Error deleting file ${filePath}:`, error)
        results.push({ 
          file: filePath, 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        })
      }
    }

    const successCount = results.filter(r => r.success).length
    const failureCount = results.length - successCount

    return NextResponse.json({
      success: failureCount === 0,
      message: `${successCount} file(s) deleted successfully${failureCount > 0 ? `, ${failureCount} failed` : ''}`,
      results
    })

  } catch (error) {
    console.error('Error in delete media API:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}