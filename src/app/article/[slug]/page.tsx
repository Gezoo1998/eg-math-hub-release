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

  const baseUrl = 'https://eg-math-hub.vercel.app'
  const articleUrl = `${baseUrl}/article/${resolvedParams.slug}`

  return {
    title: `${article.title} | EG Math Hub`,
    description: article.excerpt || `اكتشف ${article.title} في ${article.category}. شرح مفصل وأمثلة عملية في الرياضيات باللغة العربية.`,
    keywords: [
      article.category, 
      'رياضيات', 
      'تعليم', 
      'عربي', 
      'شرح',
      'أمثلة',
      'تمارين',
      ...article.title.split(' ').slice(0, 5)
    ],
    authors: [{ name: 'EG Math Hub Team', url: baseUrl }],
    creator: 'EG Math Hub',
    publisher: 'EG Math Hub',
    category: 'Education',
    classification: `Mathematics - ${article.category}`,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      title: article.title,
      description: article.excerpt || `اكتشف ${article.title} في ${article.category}. شرح مفصل وأمثلة عملية في الرياضيات باللغة العربية.`,
      type: 'article',
      url: articleUrl,
      siteName: 'EG Math Hub',
      locale: 'ar_EG',
      publishedTime: article.date,
      modifiedTime: article.date,
      authors: ['EG Math Hub'],
      section: article.category,
      tags: [article.category, 'رياضيات', 'تعليم', 'عربي'],
      images: article.image ? [
        {
          url: article.image.startsWith('http') ? article.image : `${baseUrl}${article.image}`,
          width: 1200,
          height: 630,
          alt: article.title,
        }
      ] : [
        {
          url: `${baseUrl}/images/default-article.svg`,
          width: 1200,
          height: 630,
          alt: article.title,
        }
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt || `اكتشف ${article.title} في ${article.category}. شرح مفصل وأمثلة عملية في الرياضيات باللغة العربية.`,
      creator: '@eg_math_hub',
      site: '@eg_math_hub',
      images: article.image ? [
        article.image.startsWith('http') ? article.image : `${baseUrl}${article.image}`
      ] : [`${baseUrl}/images/default-article.svg`],
    },
    alternates: {
      canonical: articleUrl,
      languages: {
        'ar-EG': articleUrl,
      },
    },
    other: {
      'article:author': 'EG Math Hub',
      'article:section': article.category,
      'article:published_time': article.date,
      'article:modified_time': article.date,
      'article:tag': [article.category, 'رياضيات', 'تعليم'].join(','),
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