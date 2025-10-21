'use client'

import { useState, useEffect } from 'react'
import { SearchBar } from '@/components/SearchBar'
import { CategoryFilter } from '@/components/CategoryFilter'
import { LazyArticleGrid } from '@/components/LazyArticleGrid'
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

        {/* Articles Grid using LazyArticleGrid */}
        <LazyArticleGrid articles={filteredArticles} loading={loading} />
      </div>
    </section>
  )
}