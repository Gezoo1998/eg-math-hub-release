'use client'

import { useState, useEffect } from 'react'
import { SearchBar } from '@/components/SearchBar'
import { CategoryFilter } from '@/components/CategoryFilter'
import { ArticleCard } from '@/components/ArticleCard'
import { Article } from '@/types'

interface HomePageClientProps {
  initialArticles: Article[]
  categories: string[]
}

export function HomePageClient({ initialArticles, categories }: HomePageClientProps) {
  const [articles] = useState<Article[]>(initialArticles)
  const [filteredArticles, setFilteredArticles] = useState<Article[]>(initialArticles)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    let result = articles

    // Apply category filter
    if (selectedCategory) {
      result = articles.filter(article => article.category === selectedCategory)
    }

    // Apply search filter
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase()
      result = result.filter(article => 
        article.title.toLowerCase().includes(searchLower) ||
        article.excerpt?.toLowerCase().includes(searchLower) ||
        article.category.toLowerCase().includes(searchLower)
      )
    }

    setFilteredArticles(result)
    setLoading(false)
  }, [articles, selectedCategory, searchQuery])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  const handleCategoryChange = (category: string | null) => {
    setSelectedCategory(category)
  }

  return (
    <section id="articles" className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            مقالات الرياضيات
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            اكتشف مجموعة واسعة من المقالات التعليمية في مختلف فروع الرياضيات، مكتوبة بأسلوب واضح ومبسط
          </p>
        </div>

        {/* Search and Filter */}
        <div className="mb-12 space-y-6">
          <SearchBar onSearch={handleSearch} />
          <CategoryFilter 
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
          />
        </div>

        {/* Articles Grid */}
        <div className="min-h-[400px]">
          {loading ? (
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : filteredArticles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredArticles.map((article) => (
                <ArticleCard key={article.slug} article={article} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                لا توجد مقالات
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                {searchQuery || selectedCategory 
                  ? 'لم نجد مقالات تطابق البحث أو التصنيف المحدد'
                  : 'لم يتم إضافة أي مقالات بعد'
                }
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}