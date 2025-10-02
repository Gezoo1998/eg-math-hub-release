import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAllArticles, getArticleBySlug, getArticlesByCategory, markdownToHtml } from '@/lib/markdown'
import { Navbar } from '@/components/Navbar'
import { ArticleContent } from '@/components/ArticleContent'
import { RelatedArticles } from '@/components/RelatedArticles'
import { Footer } from '@/components/Footer'
import StructuredData from '@/components/StructuredData'

interface ArticlePageProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const resolvedParams = await params
  const article = await getArticleBySlug(resolvedParams.slug)
  
  if (!article) {
    return {
      title: 'المقال غير موجود',
    }
  }

  return {
    title: article.title,
    description: article.excerpt || article.title,
    keywords: [article.category, 'رياضيات', 'تعليم', 'عربي', ...article.title.split(' ').slice(0, 5)],
    authors: [{ name: 'EG Math Hub Team' }],
    openGraph: {
      title: article.title,
      description: article.excerpt || article.title,
      type: 'article',
      publishedTime: article.date,
      authors: ['EG Math Hub'],
      section: article.category,
      tags: [article.category, 'رياضيات', 'تعليم'],
      images: article.image ? [
        {
          url: article.image,
          width: 1200,
          height: 630,
          alt: article.title,
        }
      ] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt || article.title,
      images: article.image ? [article.image] : undefined,
    },
    alternates: {
      canonical: `/article/${resolvedParams.slug}`,
    },
  }
}

export async function generateStaticParams() {
  const articles = await getAllArticles()
  return articles.map((article) => ({
    slug: article.slug,
  }))
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const resolvedParams = await params
  const article = await getArticleBySlug(resolvedParams.slug)

  if (!article) {
    notFound()
  }

  // Convert markdown content to HTML
  const htmlContent = await markdownToHtml(article.content)
  const processedArticle = {
    ...article,
    content: htmlContent
  }

  // Get related articles server-side
  let relatedArticles = getArticlesByCategory(article.category)
    .filter(a => a.slug !== article.slug)
    .slice(0, 3)

  // If we don't have enough articles from the same category, fill with other articles
  if (relatedArticles.length < 3) {
    const allArticles = getAllArticles()
      .filter(a => 
        a.slug !== article.slug && 
        !relatedArticles.some(r => r.slug === a.slug)
      )
      .slice(0, 3 - relatedArticles.length)
    
    relatedArticles = [...relatedArticles, ...allArticles]
  }

  return (
    <>
      <StructuredData type="article" data={article} />
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <Navbar />
        <ArticleContent article={processedArticle} />
        <RelatedArticles currentArticle={article} relatedArticles={relatedArticles} />
        <Footer />
      </div>
    </>
  )
}