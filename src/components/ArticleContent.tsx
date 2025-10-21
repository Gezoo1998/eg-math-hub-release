'use client'

import { useEffect, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Calendar, Clock, Tag, ArrowLeft, Share2 } from 'lucide-react'
import { Article } from '@/types'
import { ContentStructure, extractTableOfContents, addHeadingIds } from './ContentStructure'
import 'katex/dist/katex.min.css'

interface ArticleContentProps {
  article: Article
}

export function ArticleContent({ article }: ArticleContentProps) {
  // Generate table of contents from article content
  const tableOfContents = useMemo(() => {
    return extractTableOfContents(article.content)
  }, [article.content])

  // Process content with heading IDs
  const processedContent = useMemo(() => {
    return addHeadingIds(article.content)
  }, [article.content])

  // Generate breadcrumbs
  const breadcrumbs = [
    { label: article.category, href: `/category/${encodeURIComponent(article.category)}` }
  ]

  // Generate related links (placeholder - in real app, this would come from API)
  const relatedLinks = [
    {
      title: `مقالات أخرى في ${article.category}`,
      href: `/category/${encodeURIComponent(article.category)}`,
      description: `استكشف المزيد من المقالات في تصنيف ${article.category}`
    }
  ]
  useEffect(() => {
    // Track article view
    const trackView = async () => {
      try {
        await fetch('/api/views/increment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ slug: article.slug }),
        })
      } catch (error) {
        console.error('Error tracking view:', error)
      }
    }

    // Track view when component mounts
    trackView()

    // Load KaTeX for math rendering
    const loadKaTeX = async () => {
      if (typeof window !== 'undefined') {
        const katex = await import('katex')
        const renderMathInElement = await import('katex/dist/contrib/auto-render.min.js')
        
        renderMathInElement.default(document.body, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\[', right: '\\]', display: true },
            { left: '\\(', right: '\\)', display: false }
          ],
          throwOnError: false
        })
      }
    }

    loadKaTeX()
  }, [article.content, article.slug])

  const handleShare = async () => {
    if (typeof window !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: article.excerpt || article.title,
          url: window.location.href
        })
      } catch (error) {
        console.log('Error sharing:', error)
      }
    } else if (typeof window !== 'undefined' && navigator.clipboard) {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      alert('تم نسخ رابط المقال!')
    }
  }

  return (
    <ContentStructure
      breadcrumbs={breadcrumbs}
      tableOfContents={tableOfContents}
      relatedLinks={relatedLinks}
    >
      <article className="py-8">
        {/* Back Button */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2 rtl:rotate-180" />
            العودة للرئيسية
          </Link>
        </div>

        {/* Article Header */}
        <header className="mb-12">
          {/* Category Badge */}
          <div className="flex items-center justify-between mb-6">
            <Link
              href={`/category/${encodeURIComponent(article.category)}`}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-800 dark:text-primary-200 hover:bg-primary-200 dark:hover:bg-primary-900/50 transition-colors"
            >
              <Tag className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
              {article.category}
            </Link>
            
            <button
              onClick={handleShare}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors"
              aria-label="مشاركة المقال"
            >
              <Share2 className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
              مشاركة
            </button>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            {article.title}
          </h1>

          {/* Excerpt */}
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
            {article.excerpt || 'لا يوجد ملخص متاح لهذا المقال'}
          </p>

          {/* Meta Information */}
          <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              <time dateTime={article.date}>
                {new Date(article.date).toLocaleDateString('ar-EG', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </time>
            </div>
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              {article.readingTime} دقائق قراءة
            </div>
          </div>
        </header>

        {/* Featured Image */}
        {article.image && (
          <div className="mb-12">
            <Image
              src={article.image}
              alt={`الصورة الرئيسية لمقال: ${article.title}`}
              width={800}
              height={400}
              sizes="(max-width: 768px) 100vw, 800px"
              priority={true}
              className="w-full h-64 md:h-96 object-cover rounded-2xl shadow-lg"
            />
          </div>
        )}

        {/* Article Content */}
        <div className="prose prose-lg dark:prose-invert max-w-none">
          <div
            className="article-content"
            dangerouslySetInnerHTML={{ __html: processedContent }}
          />
        </div>

        {/* Article Footer */}
        <footer className="mt-16 pt-8 border-t border-gray-200 dark:border-dark-700">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center">
              <span className="text-gray-600 dark:text-gray-300">
                نُشر في تصنيف:
              </span>
              <Link
                href={`/category/${encodeURIComponent(article.category)}`}
                className="mr-2 rtl:mr-0 rtl:ml-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium transition-colors"
              >
                {article.category}
              </Link>
            </div>
            
            <button
              onClick={handleShare}
              className="inline-flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
            >
              <Share2 className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              مشاركة المقال
            </button>
          </div>
        </footer>
      </article>
    </ContentStructure>
  )
}