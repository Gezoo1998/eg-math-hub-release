'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { ArticleCard } from '@/components/ArticleCard'
import { Article } from '@/types'

interface LazyArticleGridProps {
  articles: Article[]
  loading: boolean
}

const ARTICLES_PER_PAGE = 6

export function LazyArticleGrid({ articles, loading }: LazyArticleGridProps) {
  // Initialize with the first page of articles to prevent hydration mismatch
  const initialArticles = articles.slice(0, ARTICLES_PER_PAGE)
  const [visibleArticles, setVisibleArticles] = useState<Article[]>(initialArticles)
  const [currentPage, setCurrentPage] = useState(1)
  const [hasMore, setHasMore] = useState(articles.length > ARTICLES_PER_PAGE)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const observerRef = useRef<HTMLDivElement>(null)

  // Set client flag after hydration
  useEffect(() => {
    setIsClient(true)
  }, [])

  // Update visible articles when articles prop changes
  useEffect(() => {
    const newInitialArticles = articles.slice(0, ARTICLES_PER_PAGE)
    setVisibleArticles(newInitialArticles)
    setCurrentPage(1)
    setHasMore(articles.length > ARTICLES_PER_PAGE)
  }, [articles])

  // Load more articles
  const loadMoreArticles = useCallback(() => {
    if (isLoadingMore || !hasMore) return

    setIsLoadingMore(true)
    
    // Simulate loading delay for better UX
    setTimeout(() => {
      const nextPage = currentPage + 1
      const startIndex = (nextPage - 1) * ARTICLES_PER_PAGE
      const endIndex = startIndex + ARTICLES_PER_PAGE
      const newArticles = articles.slice(startIndex, endIndex)
      
      if (newArticles.length > 0) {
        setVisibleArticles(prev => [...prev, ...newArticles])
        setCurrentPage(nextPage)
        setHasMore(endIndex < articles.length)
      } else {
        setHasMore(false)
      }
      
      setIsLoadingMore(false)
    }, 300)
  }, [articles, currentPage, hasMore, isLoadingMore])

  // Intersection Observer for infinite scroll - only on client
  useEffect(() => {
    if (!isClient) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
          loadMoreArticles()
        }
      },
      { threshold: 0.1 }
    )

    if (observerRef.current) {
      observer.observe(observerRef.current)
    }

    return () => observer.disconnect()
  }, [loadMoreArticles, hasMore, isLoadingMore, isClient])

  if (loading) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (articles.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">📚</div>
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
          لا توجد مقالات
        </h3>
        <p className="text-gray-600 dark:text-gray-300">
          لم نجد مقالات تطابق البحث أو التصنيف المحدد
        </p>
      </div>
    )
  }

  return (
    <div>
      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {visibleArticles.map((article, index) => (
          <div
            key={article.slug}
            className="animate-fade-in"
            style={{ animationDelay: `${(index % ARTICLES_PER_PAGE) * 100}ms` }}
          >
            <ArticleCard article={article} />
          </div>
        ))}
      </div>

      {/* Loading More Indicator */}
      {isLoadingMore && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <span className="ml-3 text-gray-600 dark:text-gray-300">جاري تحميل المزيد...</span>
        </div>
      )}

      {/* Intersection Observer Target - only show on client */}
      {isClient && hasMore && !isLoadingMore && (
        <div ref={observerRef} className="h-10 flex justify-center items-center">
          <div className="text-gray-400 text-sm">مرر لأسفل لتحميل المزيد</div>
        </div>
      )}

      {/* End of Results */}
      {!hasMore && visibleArticles.length > ARTICLES_PER_PAGE && (
        <div className="text-center py-8">
          <div className="text-gray-500 dark:text-gray-400">
            تم عرض جميع المقالات ({articles.length} مقال)
          </div>
        </div>
      )}
    </div>
  )
}