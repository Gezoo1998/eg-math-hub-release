import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

interface SEOAnalysis {
  score: number
  issues: SEOIssue[]
  suggestions: string[]
  keywords: KeywordAnalysis[]
}

interface SEOIssue {
  type: 'error' | 'warning' | 'info'
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
}

interface KeywordAnalysis {
  keyword: string
  density: number
  count: number
  recommended: boolean
}

export async function POST(request: NextRequest) {
  try {
    const { articleSlug } = await request.json()
    
    if (!articleSlug) {
      return NextResponse.json(
        { success: false, error: 'Article slug is required' },
        { status: 400 }
      )
    }

    // Find the article file
    const contentDir = path.join(process.cwd(), 'content')
    let articlePath = ''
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
                articlePath = itemPath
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

    // Perform SEO analysis
    const analysis = performSEOAnalysis(frontMatter, articleContent)

    return NextResponse.json(analysis)

  } catch (error) {
    console.error('Error analyzing SEO:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to analyze SEO' },
      { status: 500 }
    )
  }
}

const performSEOAnalysis = (frontMatter: any, content: string): SEOAnalysis => {
  const issues: SEOIssue[] = []
  const suggestions: string[] = []
  const keywords: KeywordAnalysis[] = []
  
  const title = frontMatter.title || ''
  const description = frontMatter.description || ''
  const tags = frontMatter.tags || []
  
  // Remove markdown formatting for analysis
  const plainContent = content
    .replace(/#{1,6}\s+/g, '') // Remove headers
    .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold
    .replace(/\*(.*?)\*/g, '$1') // Remove italic
    .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Remove links
    .replace(/```[\s\S]*?```/g, '') // Remove code blocks
    .replace(/`(.*?)`/g, '$1') // Remove inline code
    .replace(/\n+/g, ' ') // Replace newlines with spaces
    .trim()

  const wordCount = plainContent.split(/\s+/).filter(word => word.length > 0).length
  const readingTime = Math.ceil(wordCount / 200) // Average reading speed

  let score = 100

  // Title analysis
  if (!title) {
    issues.push({
      type: 'error',
      title: 'Missing Title',
      description: 'Article must have a title for SEO',
      impact: 'high'
    })
    score -= 20
  } else {
    if (title.length < 30) {
      issues.push({
        type: 'warning',
        title: 'Title Too Short',
        description: 'Title should be at least 30 characters for better SEO',
        impact: 'medium'
      })
      score -= 10
    }
    if (title.length > 60) {
      issues.push({
        type: 'warning',
        title: 'Title Too Long',
        description: 'Title should be under 60 characters to avoid truncation in search results',
        impact: 'medium'
      })
      score -= 10
    }
  }

  // Meta description analysis
  if (!description) {
    issues.push({
      type: 'error',
      title: 'Missing Meta Description',
      description: 'Meta description is crucial for search engine snippets',
      impact: 'high'
    })
    score -= 15
  } else {
    if (description.length < 120) {
      issues.push({
        type: 'warning',
        title: 'Meta Description Too Short',
        description: 'Meta description should be 120-160 characters for optimal display',
        impact: 'medium'
      })
      score -= 8
    }
    if (description.length > 160) {
      issues.push({
        type: 'warning',
        title: 'Meta Description Too Long',
        description: 'Meta description may be truncated in search results',
        impact: 'medium'
      })
      score -= 8
    }
  }

  // Content length analysis
  if (wordCount < 300) {
    issues.push({
      type: 'warning',
      title: 'Content Too Short',
      description: 'Articles should have at least 300 words for better SEO ranking',
      impact: 'medium'
    })
    score -= 10
  }

  // Header structure analysis
  const headers = content.match(/#{1,6}\s+.+/g) || []
  if (headers.length === 0) {
    issues.push({
      type: 'warning',
      title: 'No Headers Found',
      description: 'Use headers (H1-H6) to structure your content for better readability and SEO',
      impact: 'medium'
    })
    score -= 8
  }

  // Image analysis
  const images = content.match(/!\[.*?\]\(.*?\)/g) || []
  const imagesWithoutAlt = content.match(/!\[\]\(.*?\)/g) || []
  
  if (imagesWithoutAlt.length > 0) {
    issues.push({
      type: 'warning',
      title: 'Images Missing Alt Text',
      description: `${imagesWithoutAlt.length} image(s) are missing alt text for accessibility and SEO`,
      impact: 'medium'
    })
    score -= 5
  }

  // Keyword analysis
  if (tags.length > 0) {
    for (const tag of tags) {
      const keyword = tag.toLowerCase()
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi')
      const matches = plainContent.match(regex) || []
      const count = matches.length
      const density = (count / wordCount) * 100

      keywords.push({
        keyword: tag,
        count,
        density,
        recommended: density >= 0.5 && density <= 3.0
      })

      if (density < 0.5) {
        suggestions.push(`Consider using the keyword "${tag}" more frequently in your content`)
      } else if (density > 3.0) {
        suggestions.push(`The keyword "${tag}" might be overused. Consider reducing its frequency`)
      }
    }
  } else {
    issues.push({
      type: 'info',
      title: 'No Tags/Keywords',
      description: 'Adding relevant tags can help with content categorization and SEO',
      impact: 'low'
    })
    score -= 5
  }

  // Generate suggestions
  if (wordCount < 500) {
    suggestions.push('Consider expanding your content to at least 500 words for better search engine ranking')
  }

  if (headers.length < 3 && wordCount > 500) {
    suggestions.push('Add more headers to break up your content and improve readability')
  }

  if (images.length === 0 && wordCount > 300) {
    suggestions.push('Consider adding relevant images to make your content more engaging')
  }

  if (!content.includes('http') && wordCount > 400) {
    suggestions.push('Consider adding relevant internal or external links to provide additional value')
  }

  suggestions.push(`Reading time: approximately ${readingTime} minute${readingTime !== 1 ? 's' : ''}`)

  // Ensure score doesn't go below 0
  score = Math.max(0, score)

  return {
    score: Math.round(score),
    issues,
    suggestions,
    keywords
  }
}