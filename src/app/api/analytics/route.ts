import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const range = searchParams.get('range') || '30d'

    const contentDir = path.join(process.cwd(), 'content')
    const categoriesFile = path.join(contentDir, 'categories.json')
    const viewsFile = path.join(contentDir, 'views.json')
    
    // Get all categories
    let categories: string[] = []
    if (fs.existsSync(categoriesFile)) {
      const categoriesData = fs.readFileSync(categoriesFile, 'utf-8')
      categories = JSON.parse(categoriesData)
    }

    // Get real view counts
    let viewCounts: Record<string, number> = {}
    if (fs.existsSync(viewsFile)) {
      const viewsData = fs.readFileSync(viewsFile, 'utf-8')
      viewCounts = JSON.parse(viewsData)
    }

    // Get all articles
    const articles: Array<{
      title: string
      category: string
      date: Date
      slug: string
      readTime: number
      views: number
    }> = []

    // First, get articles from category directories
    for (const category of categories) {
      const categoryDir = path.join(contentDir, 'articles', category)
      if (fs.existsSync(categoryDir)) {
        const files = fs.readdirSync(categoryDir).filter(file => file.endsWith('.md'))
        
        for (const file of files) {
          const filePath = path.join(categoryDir, file)
          const fileContent = fs.readFileSync(filePath, 'utf-8')
          const { data: frontmatter, content } = matter(fileContent)
          
          // Calculate estimated read time (average 200 words per minute)
          const wordCount = content.split(/\s+/).length
          const readTime = Math.ceil(wordCount / 200)
          
          // Use real view count from views.json
          const views = viewCounts[file.replace('.md', '')] || 0
          
          articles.push({
            title: frontmatter.title || file.replace('.md', ''),
            category,
            date: new Date(frontmatter.date || Date.now()),
            slug: file.replace('.md', ''),
            readTime,
            views
          })
        }
      }
    }

    // Also get articles directly in the articles directory
    const articlesDir = path.join(contentDir, 'articles')
    if (fs.existsSync(articlesDir)) {
      const files = fs.readdirSync(articlesDir).filter(file => file.endsWith('.md'))
      
      for (const file of files) {
        const filePath = path.join(articlesDir, file)
        const fileContent = fs.readFileSync(filePath, 'utf-8')
        const { data: frontmatter, content } = matter(fileContent)
        
        // Calculate estimated read time (average 200 words per minute)
        const wordCount = content.split(/\s+/).length
        const readTime = Math.ceil(wordCount / 200)
        
        // Determine category from frontmatter or filename
        let category = frontmatter.category || 'general'
        if (file.includes('calculus')) category = 'calculus'
        else if (file.includes('algebra')) category = 'basic-math'
        else if (file.includes('geometry')) category = 'basic-math'
        else if (file.includes('probability')) category = 'basic-math'
        else if (file.includes('linear-algebra')) category = 'basic-math'
        else if (file.includes('integration')) category = 'calculus'
        
        // Use real view count from views.json
        const views = viewCounts[file.replace('.md', '')] || 0
        
        articles.push({
          title: frontmatter.title || file.replace('.md', ''),
          category,
          date: new Date(frontmatter.date || Date.now()),
          slug: file.replace('.md', ''),
          readTime,
          views
        })
      }
    }

    // Filter articles based on time range
    const now = new Date()
    const rangeDate = new Date()
    switch (range) {
      case '7d':
        rangeDate.setDate(now.getDate() - 7)
        break
      case '30d':
        rangeDate.setDate(now.getDate() - 30)
        break
      case '90d':
        rangeDate.setDate(now.getDate() - 90)
        break
    }

    const recentArticles = articles.filter(article => article.date >= rangeDate)

    // Calculate category statistics
    const categoryStats = categories.map(category => {
      const count = articles.filter(article => article.category === category).length
      return {
        name: category,
        count,
        color: getCategoryColor(category)
      }
    }).filter(stat => stat.count > 0)

    // Find most popular category
    const popularCategory = categoryStats.length > 0 
      ? categoryStats.reduce((prev, current) => 
          prev.count > current.count ? prev : current
        )?.name || 'None'
      : 'None'

    // Generate monthly trends (last 6 months)
    const monthlyTrends = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const monthName = date.toLocaleDateString('en-US', { month: 'short' })
      
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1)
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0)
      
      const monthArticles = articles.filter(article => 
        article.date >= monthStart && article.date <= monthEnd
      ).length
      
      monthlyTrends.push({
        month: monthName,
        articles: monthArticles
      })
    }

    // Get top performing articles
    const topArticles = articles
      .sort((a, b) => b.views - a.views)
      .slice(0, 5)
      .map(article => ({
        title: article.title,
        views: article.views,
        readTime: article.readTime
      }))

    const analytics = {
      totalArticles: articles.length,
      totalCategories: categories.length,
      recentArticles: recentArticles.length,
      popularCategory,
      categoryStats,
      monthlyTrends,
      topArticles
    }

    return NextResponse.json({
      success: true,
      analytics
    })

  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}

function getCategoryColor(category: string): string {
  const colors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', 
    '#8B5CF6', '#06B6D4', '#84CC16', '#F97316'
  ]
  
  // Generate consistent color based on category name
  let hash = 0
  for (let i = 0; i < category.length; i++) {
    hash = category.charCodeAt(i) + ((hash << 5) - hash)
  }
  
  return colors[Math.abs(hash) % colors.length]
}