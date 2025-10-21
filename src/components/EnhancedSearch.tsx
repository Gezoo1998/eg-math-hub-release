'use client'

import { useState, useEffect, useMemo } from 'react'
import { Search, Filter, SortAsc, SortDesc, Calendar, Tag, FileText, Trash2, Edit, Eye, Download, X } from 'lucide-react'
import { Article } from '@/types'

interface EnhancedSearchProps {
  articles: Article[]
  onEditArticle: (article: any) => void
  onRefresh: () => void
}

interface SearchFilters {
  query: string
  category: string
  dateRange: 'all' | '7d' | '30d' | '90d' | '1y'
  sortBy: 'date' | 'title' | 'category'
  sortOrder: 'asc' | 'desc'
  tags: string[]
}

export default function EnhancedSearch({ articles, onEditArticle, onRefresh }: EnhancedSearchProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    category: 'all',
    dateRange: 'all',
    sortBy: 'date',
    sortOrder: 'desc',
    tags: []
  })
  
  const [selectedArticles, setSelectedArticles] = useState<Set<string>>(new Set())
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [categories, setCategories] = useState<string[]>([])
  const [allTags, setAllTags] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Extract unique categories and tags from articles
    const uniqueCategories = Array.from(new Set(articles.map(article => article.category)))
    const uniqueTags = Array.from(new Set(articles.flatMap(article => article.tags || [])))
    
    setCategories(uniqueCategories)
    setAllTags(uniqueTags)
  }, [articles])

  const filteredAndSortedArticles = useMemo(() => {
    let filtered = articles.filter(article => {
      // Text search
      if (filters.query) {
        const searchTerm = filters.query.toLowerCase()
        const matchesTitle = article.title.toLowerCase().includes(searchTerm)
        const matchesContent = article.excerpt?.toLowerCase().includes(searchTerm)
        const matchesCategory = article.category.toLowerCase().includes(searchTerm)
        
        if (!matchesTitle && !matchesContent && !matchesCategory) {
          return false
        }
      }

      // Category filter
      if (filters.category !== 'all' && article.category !== filters.category) {
        return false
      }

      // Date range filter
      if (filters.dateRange !== 'all') {
        const articleDate = new Date(article.date)
        const now = new Date()
        const daysDiff = Math.floor((now.getTime() - articleDate.getTime()) / (1000 * 60 * 60 * 24))
        
        switch (filters.dateRange) {
          case '7d':
            if (daysDiff > 7) return false
            break
          case '30d':
            if (daysDiff > 30) return false
            break
          case '90d':
            if (daysDiff > 90) return false
            break
          case '1y':
            if (daysDiff > 365) return false
            break
        }
      }

      // Tags filter
      if (filters.tags.length > 0) {
        const articleTags = article.tags || []
        const hasMatchingTag = filters.tags.some(tag => articleTags.includes(tag))
        if (!hasMatchingTag) return false
      }

      return true
    })

    // Sort articles
    filtered.sort((a, b) => {
      let comparison = 0
      
      switch (filters.sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title)
          break
        case 'category':
          comparison = a.category.localeCompare(b.category)
          break
        case 'date':
        default:
          comparison = new Date(b.date).getTime() - new Date(a.date).getTime()
          break
      }
      
      return filters.sortOrder === 'asc' ? comparison : -comparison
    })

    return filtered
  }, [articles, filters])

  const handleSelectAll = () => {
    if (selectedArticles.size === filteredAndSortedArticles.length) {
      setSelectedArticles(new Set())
    } else {
      setSelectedArticles(new Set(filteredAndSortedArticles.map(article => article.slug)))
    }
  }

  const handleSelectArticle = (slug: string) => {
    const newSelected = new Set(selectedArticles)
    if (newSelected.has(slug)) {
      newSelected.delete(slug)
    } else {
      newSelected.add(slug)
    }
    setSelectedArticles(newSelected)
  }

  const handleBulkDelete = async () => {
    if (selectedArticles.size === 0) return
    
    const confirmed = window.confirm(`Are you sure you want to delete ${selectedArticles.size} article(s)?`)
    if (!confirmed) return

    setIsLoading(true)
    try {
      for (const slug of Array.from(selectedArticles)) {
        const article = articles.find(a => a.slug === slug)
        if (article) {
          await fetch('/api/articles', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ slug, category: article.category })
          })
        }
      }
      
      setSelectedArticles(new Set())
      onRefresh()
    } catch (error) {
      console.error('Error deleting articles:', error)
      alert('Error deleting articles. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleBulkExport = () => {
    if (selectedArticles.size === 0) return
    
    const selectedData = filteredAndSortedArticles
      .filter(article => selectedArticles.has(article.slug))
      .map(article => ({
        title: article.title,
        category: article.category,
        date: article.date,
        slug: article.slug,
        excerpt: article.excerpt,
        tags: article.tags
      }))
    
    const dataStr = JSON.stringify(selectedData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = `articles-export-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const addTagFilter = (tag: string) => {
    if (!filters.tags.includes(tag)) {
      setFilters(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }))
    }
  }

  const removeTagFilter = (tag: string) => {
    setFilters(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }))
  }

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Enhanced Search & Filtering
          </h2>
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="flex items-center gap-2 px-3 py-2 text-sm bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-md hover:bg-indigo-200 dark:hover:bg-indigo-800"
          >
            <Filter className="w-4 h-4" />
            Advanced Filters
          </button>
        </div>

        {/* Main Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search articles by title, content, or category..."
            value={filters.query}
            onChange={(e) => setFilters(prev => ({ ...prev, query: e.target.value }))}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          />
        </div>

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-3 mb-4">
          <select
            value={filters.category}
            onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white text-sm"
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <select
            value={filters.dateRange}
            onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value as any }))}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white text-sm"
          >
            <option value="all">All Time</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>

          <div className="flex items-center gap-2">
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value as any }))}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white text-sm"
            >
              <option value="date">Sort by Date</option>
              <option value="title">Sort by Title</option>
              <option value="category">Sort by Category</option>
            </select>
            <button
              onClick={() => setFilters(prev => ({ 
                ...prev, 
                sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc' 
              }))}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              {filters.sortOrder === 'asc' ? 
                <SortAsc className="w-4 h-4" /> : 
                <SortDesc className="w-4 h-4" />
              }
            </button>
          </div>
        </div>

        {/* Advanced Filters */}
        {showAdvancedFilters && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <div className="space-y-4">
              {/* Tag Filters */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Filter by Tags
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {allTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => addTagFilter(tag)}
                      disabled={filters.tags.includes(tag)}
                      className={`px-3 py-1 text-sm rounded-full border ${
                        filters.tags.includes(tag)
                          ? 'bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      <Tag className="w-3 h-3 inline mr-1" />
                      {tag}
                    </button>
                  ))}
                </div>
                
                {/* Selected Tags */}
                {filters.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {filters.tags.map(tag => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-3 py-1 text-sm bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-full"
                      >
                        {tag}
                        <button
                          onClick={() => removeTagFilter(tag)}
                          className="hover:text-indigo-900 dark:hover:text-indigo-100"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results Header with Bulk Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedArticles.size === filteredAndSortedArticles.length && filteredAndSortedArticles.length > 0}
                onChange={handleSelectAll}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {selectedArticles.size > 0 
                  ? `${selectedArticles.size} selected` 
                  : `${filteredAndSortedArticles.length} articles found`
                }
              </span>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedArticles.size > 0 && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleBulkExport}
                className="flex items-center gap-2 px-3 py-2 text-sm bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-md hover:bg-green-200 dark:hover:bg-green-800"
              >
                <Download className="w-4 h-4" />
                Export Selected
              </button>
              <button
                onClick={handleBulkDelete}
                disabled={isLoading}
                className="flex items-center gap-2 px-3 py-2 text-sm bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded-md hover:bg-red-200 dark:hover:bg-red-800 disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                {isLoading ? 'Deleting...' : 'Delete Selected'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAndSortedArticles.map((article) => (
          <div
            key={article.slug}
            className={`bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-md transition-shadow ${
              selectedArticles.has(article.slug) ? 'ring-2 ring-indigo-500' : ''
            }`}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <input
                  type="checkbox"
                  checked={selectedArticles.has(article.slug)}
                  onChange={() => handleSelectArticle(article.slug)}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 mt-1"
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.open(`/article/${article.slug}`, '_blank')}
                    className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    title="View Article"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onEditArticle({
                      slug: article.slug,
                      category: article.category,
                      title: article.title
                    })}
                    className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    title="Edit Article"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                {article.title}
              </h3>
              
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-3">
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                  {article.category}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(article.date).toLocaleDateString()}
                </span>
              </div>

              {article.excerpt && (
                <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-3 mb-3">
                  {article.excerpt}
                </p>
              )}

              {article.tags && article.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {article.tags.slice(0, 3).map(tag => (
                    <span
                      key={tag}
                      className="px-2 py-1 text-xs bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                  {article.tags.length > 3 && (
                    <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full">
                      +{article.tags.length - 3}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* No Results */}
      {filteredAndSortedArticles.length === 0 && (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No articles found
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Try adjusting your search criteria or filters.
          </p>
        </div>
      )}
    </div>
  )
}