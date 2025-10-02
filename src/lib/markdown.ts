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

export function getAllArticles(): Article[] {
  try {
    const fileNames = fs.readdirSync(articlesDirectory)
    const allArticles = fileNames
      .filter(fileName => fileName.endsWith('.md'))
      .map((fileName) => {
        const slug = fileName.replace(/\.md$/, '')
        const fullPath = path.join(articlesDirectory, fileName)
        const fileContents = fs.readFileSync(fullPath, 'utf8')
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
    const fullPath = path.join(articlesDirectory, `${slug}.md`)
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