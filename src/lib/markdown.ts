import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { remark } from 'remark'
import html from 'remark-html'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'
import { Article, ArticleMetadata } from '@/types'

const articlesDirectory = path.join(process.cwd(), 'content/articles')

function getAllMarkdownFiles(dir: string): string[] {
  const files: string[] = []
  
  try {
    const items = fs.readdirSync(dir)
    
    for (const item of items) {
      const fullPath = path.join(dir, item)
      const stat = fs.statSync(fullPath)
      
      if (stat.isDirectory()) {
        // Recursively search subdirectories
        files.push(...getAllMarkdownFiles(fullPath))
      } else if (item.endsWith('.md')) {
        files.push(fullPath)
      }
    }
  } catch (error) {
    console.error(`Error reading directory ${dir}:`, error)
  }
  
  return files
}

export function getAllArticles(): Article[] {
  try {
    const markdownFiles = getAllMarkdownFiles(articlesDirectory)
    const allArticles = markdownFiles
      .map((filePath) => {
        const relativePath = path.relative(articlesDirectory, filePath)
        const slug = relativePath.replace(/\.md$/, '').replace(/\\/g, '/').replace(/\//g, '-')
        const fileContents = fs.readFileSync(filePath, 'utf8')
        const { data, content } = matter(fileContents)

        return {
          slug,
          title: data.title,
          date: data.date,
          category: data.category,
          image: data.image,
          excerpt: data.excerpt || content.substring(0, 150) + '...',
          content,
          readingTime: Math.ceil(content.split(' ').length / 200), // Approximate reading time
        } as Article
      })

    return allArticles.sort((a, b) => (a.date < b.date ? 1 : -1))
  } catch (error) {
    console.error('Error reading articles:', error)
    return []
  }
}

export function getArticleBySlug(slug: string): Article | null {
  try {
    // First try direct path
    let fullPath = path.join(articlesDirectory, `${slug}.md`)
    
    if (!fs.existsSync(fullPath)) {
      // If not found, search in subdirectories
      const markdownFiles = getAllMarkdownFiles(articlesDirectory)
      const matchingFile = markdownFiles.find(filePath => {
        const relativePath = path.relative(articlesDirectory, filePath)
        const fileSlug = relativePath.replace(/\.md$/, '').replace(/\\/g, '/').replace(/\//g, '-')
        return fileSlug === slug
      })
      
      if (matchingFile) {
        fullPath = matchingFile
      } else {
        return null
      }
    }
    
    const fileContents = fs.readFileSync(fullPath, 'utf8')
    const { data, content } = matter(fileContents)

    return {
      slug,
      title: data.title,
      date: data.date,
      category: data.category,
      image: data.image,
      excerpt: data.excerpt,
      content,
      readingTime: Math.ceil(content.split(' ').length / 200),
    } as Article
  } catch (error) {
    console.error(`Error reading article ${slug}:`, error)
    return null
  }
}

export async function markdownToHtml(markdown: string): Promise<string> {
  const result = await unified()
    .use(remarkParse)
    .use(remarkMath)
    .use(remarkRehype)
    .use(rehypeKatex)
    .use(rehypeStringify)
    .process(markdown)
  return result.toString()
}

export function getArticlesByCategory(category: string): Article[] {
  const allArticles = getAllArticles()
  return allArticles.filter(article => article.category === category)
}

export function searchArticles(query: string): Article[] {
  const allArticles = getAllArticles()
  const lowercaseQuery = query.toLowerCase()
  
  return allArticles.filter(article => 
    article.title.toLowerCase().includes(lowercaseQuery) ||
    article.category.toLowerCase().includes(lowercaseQuery) ||
    article.content.toLowerCase().includes(lowercaseQuery)
  )
}

export function getCategories(): string[] {
  const allArticles = getAllArticles()
  const categories = Array.from(new Set(allArticles.map(article => article.category)))
  return categories
}