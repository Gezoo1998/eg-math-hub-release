'use client'

import { useState, useEffect } from 'react'
import { ArticleCard } from './ArticleCard'
import { SearchBar } from './SearchBar'
import { Article } from '@/types'
import { BookOpen, Search } from 'lucide-react'

interface CategoryPageClientProps {
  category: string
  initialArticles: Article[]
}

export function CategoryPageClient({ category, initialArticles }: CategoryPageClientProps) {
  const [articles, setArticles] = useState<Article[]>(initialArticles)
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const filterArticles = () => {
      if (!searchQuery.trim()) {
        setArticles(initialArticles)
        return
      }

      setLoading(true)
      try {
        // Client-side search filtering
        const searchLower = searchQuery.toLowerCase()
        const filteredResults = initialArticles.filter(article => 
          article.title.toLowerCase().includes(searchLower) ||
          article.excerpt?.toLowerCase().includes(searchLower) ||
          article.category.toLowerCase().includes(searchLower)
        )
        setArticles(filteredResults)
      } catch (error) {
        console.error('Error searching articles:', error)
        setArticles([])
      } finally {
        setLoading(false)
      }
    }

    const debounceTimer = setTimeout(filterArticles, 300)
    return () => clearTimeout(debounceTimer)
  }, [searchQuery, category, initialArticles])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  return (
    <>
      {/* Category Header */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-primary-600 to-primary-700">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <div className="flex items-center justify-center w-16 h-16 bg-white/20 rounded-full">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            {category}
          </h1>
          <p className="text-xl text-primary-100 mb-6">
            اكتشف جميع مقالات {category} المتاحة في مكتبتنا
          </p>
          <div className="flex items-center justify-center text-primary-200">
            <span className="text-lg">
              {initialArticles.length} مقال متاح
            </span>
          </div>
        </div>
      </section>

      {/* Search and Articles Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Search Bar */}
          <div className="mb-12">
            <div className="max-w-2xl mx-auto">
              <SearchBar onSearch={handleSearch} />
              {searchQuery && (
                <div className="mt-4 text-center">
                  <p className="text-gray-600 dark:text-gray-300">
                    البحث عن "{searchQuery}" في مقالات {category}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Articles Grid */}
          {loading ? (
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : articles.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {articles.map((article) => (
                  <ArticleCard key={article.slug} article={article} />
                ))}
              </div>
              
              {/* Results Summary */}
              <div className="mt-12 text-center">
                <p className="text-gray-600 dark:text-gray-300">
                  {searchQuery 
                    ? `تم العثور على ${articles.length} مقال${articles.length !== 1 ? '' : ''} في ${category}`
                    : `جميع مقالات ${category} (${articles.length} مقال)`
                  }
                </p>
              </div>
            </>
          ) : (
            <div className="text-center py-16">
              <div className="flex justify-center mb-6">
                <div className="flex items-center justify-center w-20 h-20 bg-gray-100 dark:bg-dark-700 rounded-full">
                  <Search className="w-10 h-10 text-gray-400" />
                </div>
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                لا توجد نتائج
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                {searchQuery 
                  ? `لم نجد أي مقالات تحتوي على "${searchQuery}" في تصنيف ${category}`
                  : `لا توجد مقالات في تصنيف ${category} حالياً`
                }
              </p>
              {searchQuery && (
                <button
                  onClick={() => handleSearch('')}
                  className="inline-flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
                >
                  عرض جميع مقالات {category}
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  )
}