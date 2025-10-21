import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const { articleSlug, keywords = [] } = await request.json()
    
    if (!articleSlug) {
      return NextResponse.json(
        { success: false, error: 'Article slug is required' },
        { status: 400 }
      )
    }

    // Find the article file
    const contentDir = path.join(process.cwd(), 'content')
    let articleContent = ''
    let frontMatter: any = {}

    // Search for the article in subdirectories
    const findArticle = (dir: string): boolean => {
      if (!fs.existsSync(dir)) return false
      
      const items = fs.readdirSync(dir)
      for (const item of items) {
        const itemPath = path.join(dir, item)
        const stat = fs.statSync(itemPath)
        
        if (stat.isDirectory()) {
          if (findArticle(itemPath)) return true
        } else if (item.endsWith('.md')) {
          const content = fs.readFileSync(itemPath, 'utf-8')
          const lines = content.split('\n')
          
          // Parse front matter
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
              
              if (frontMatter.slug === articleSlug) {
                articleContent = lines.slice(endIndex + 1).join('\n')
                return true
              }
            }
          }
        }
      }
      return false
    }

    if (!findArticle(contentDir)) {
      return NextResponse.json(
        { success: false, error: 'Article not found' },
        { status: 404 }
      )
    }

    // Generate meta description
    const description = generateMetaDescription(frontMatter, articleContent, keywords)

    return NextResponse.json({
      success: true,
      description
    })

  } catch (error) {
    console.error('Error generating meta description:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to generate meta description' },
      { status: 500 }
    )
  }
}

function generateMetaDescription(frontMatter: any, content: string, keywords: string[]): string {
  const title = frontMatter.title || ''
  const existingDescription = frontMatter.description || ''
  
  // If there's already a good description, return it
  if (existingDescription && existingDescription.length >= 120 && existingDescription.length <= 160) {
    return existingDescription
  }

  // Remove markdown formatting and get clean content
  const plainContent = content
    .replace(/#{1,6}\s+/g, '') // Remove headers
    .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold
    .replace(/\*(.*?)\*/g, '$1') // Remove italic
    .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Remove links
    .replace(/```[\s\S]*?```/g, '') // Remove code blocks
    .replace(/`(.*?)`/g, '$1') // Remove inline code
    .replace(/\n+/g, ' ') // Replace newlines with spaces
    .trim()

  // Get the first paragraph or first 200 words
  const sentences = plainContent.split(/[.!?]+/).filter(s => s.trim().length > 0)
  let description = ''
  
  // Try to build a description from sentences
  for (const sentence of sentences) {
    const trimmedSentence = sentence.trim()
    if (trimmedSentence.length === 0) continue
    
    const testDescription = description ? `${description}. ${trimmedSentence}` : trimmedSentence
    
    if (testDescription.length <= 150) {
      description = testDescription
    } else {
      break
    }
  }

  // If description is too short, try to add more content
  if (description.length < 100) {
    const words = plainContent.split(/\s+/).filter(w => w.length > 0)
    description = words.slice(0, 25).join(' ')
    
    // Add ellipsis if we cut off mid-sentence
    if (words.length > 25) {
      description += '...'
    }
  }

  // Incorporate keywords naturally if provided
  if (keywords.length > 0) {
    const keywordString = keywords.slice(0, 2).join(', ')
    
    // Check if keywords are already in the description
    const hasKeywords = keywords.some(keyword => 
      description.toLowerCase().includes(keyword.toLowerCase())
    )
    
    if (!hasKeywords && description.length < 130) {
      description = `Learn about ${keywordString}. ${description}`
    }
  }

  // Ensure description ends with proper punctuation
  if (description && !description.match(/[.!?]$/)) {
    description += '.'
  }

  // Trim to optimal length (150-160 characters)
  if (description.length > 160) {
    description = description.substring(0, 157) + '...'
  }

  // Ensure minimum length
  if (description.length < 120) {
    const topic = title || 'this topic'
    description = `Discover comprehensive insights about ${topic}. ${description}`.substring(0, 160)
  }

  return description || 'Explore this comprehensive guide with detailed explanations and practical examples.'
}