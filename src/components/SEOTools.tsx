'use client'

import React, { useState, useEffect } from 'react'
import { Search, CheckCircle, AlertCircle, XCircle, FileText, Target, Globe, Clock, Eye, TrendingUp } from 'lucide-react'

interface SEOAnalysis {
  score: number
  issues: SEOIssue[]
  suggestions: string[]
  keywords: KeywordAnalysis[]
}

interface SEOIssue {
  type: 'error' | 'warning' | 'info'
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
}

interface KeywordAnalysis {
  keyword: string
  density: number
  count: number
  recommended: boolean
}

interface Article {
  title: string
  content: string
  description?: string
  tags?: string[]
  slug: string
}

export default function SEOTools() {
  const [selectedArticle, setSelectedArticle] = useState<string>('')
  const [articles, setArticles] = useState<Article[]>([])
  const [seoAnalysis, setSeoAnalysis] = useState<SEOAnalysis | null>(null)
  const [loading, setLoading] = useState(false)
  const [metaDescription, setMetaDescription] = useState('')
  const [targetKeywords, setTargetKeywords] = useState('')
  const [generatedDescription, setGeneratedDescription] = useState('')

  useEffect(() => {
    fetchArticles()
  }, [])

  const fetchArticles = async () => {
    try {
      const response = await fetch('/api/articles')
      if (response.ok) {
        const data = await response.json()
        setArticles(data.articles || [])
      }
    } catch (error) {
      console.error('Error fetching articles:', error)
    }
  }

  const analyzeSEO = async () => {
    if (!selectedArticle) return

    setLoading(true)
    try {
      const response = await fetch('/api/seo/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleSlug: selectedArticle })
      })

      if (response.ok) {
        const analysis = await response.json()
        setSeoAnalysis(analysis)
      }
    } catch (error) {
      console.error('Error analyzing SEO:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateMetaDescription = async () => {
    if (!selectedArticle) return

    setLoading(true)
    try {
      const response = await fetch('/api/seo/meta-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          articleSlug: selectedArticle,
          keywords: targetKeywords.split(',').map(k => k.trim()).filter(k => k)
        })
      })

      if (response.ok) {
        const data = await response.json()
        setGeneratedDescription(data.description)
      }
    } catch (error) {
      console.error('Error generating meta description:', error)
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreBackground = (score: number) => {
    if (score >= 80) return 'bg-green-100'
    if (score >= 60) return 'bg-yellow-100'
    return 'bg-red-100'
  }

  const getIssueIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />
      default:
        return <CheckCircle className="w-5 h-5 text-blue-500" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center gap-3 mb-4">
          <Target className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">SEO & Optimization Tools</h2>
        </div>
        <p className="text-gray-600">
          Analyze and optimize your articles for better search engine visibility and performance.
        </p>
      </div>

      {/* Article Selection */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Article to Analyze</h3>
        <div className="flex gap-4">
          <select
            value={selectedArticle}
            onChange={(e) => setSelectedArticle(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Choose an article...</option>
            {articles.map((article) => (
              <option key={article.slug} value={article.slug}>
                {article.title}
              </option>
            ))}
          </select>
          <button
            onClick={analyzeSEO}
            disabled={!selectedArticle || loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Analyzing...' : 'Analyze SEO'}
          </button>
        </div>
      </div>

      {/* SEO Analysis Results */}
      {seoAnalysis && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* SEO Score */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">SEO Score</h3>
            <div className={`text-center p-6 rounded-lg ${getScoreBackground(seoAnalysis.score)}`}>
              <div className={`text-4xl font-bold ${getScoreColor(seoAnalysis.score)}`}>
                {seoAnalysis.score}/100
              </div>
              <p className="text-gray-600 mt-2">
                {seoAnalysis.score >= 80 ? 'Excellent' : 
                 seoAnalysis.score >= 60 ? 'Good' : 'Needs Improvement'}
              </p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Issues Found</span>
                <span className="font-semibold">{seoAnalysis.issues.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Keywords Analyzed</span>
                <span className="font-semibold">{seoAnalysis.keywords.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Suggestions</span>
                <span className="font-semibold">{seoAnalysis.suggestions.length}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Issues and Suggestions */}
      {seoAnalysis && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Issues */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Issues & Warnings</h3>
            <div className="space-y-3">
              {seoAnalysis.issues.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No issues found! 🎉</p>
              ) : (
                seoAnalysis.issues.map((issue, index) => (
                  <div key={index} className="flex gap-3 p-3 rounded-lg bg-gray-50">
                    {getIssueIcon(issue.type)}
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{issue.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{issue.description}</p>
                      <span className={`inline-block px-2 py-1 text-xs rounded-full mt-2 ${
                        issue.impact === 'high' ? 'bg-red-100 text-red-800' :
                        issue.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {issue.impact} impact
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Suggestions */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Optimization Suggestions</h3>
            <div className="space-y-3">
              {seoAnalysis.suggestions.map((suggestion, index) => (
                <div key={index} className="flex gap-3 p-3 rounded-lg bg-green-50">
                  <TrendingUp className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-700">{suggestion}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Keyword Analysis */}
      {seoAnalysis && seoAnalysis.keywords.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Keyword Analysis</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Keyword
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Count
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Density
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {seoAnalysis.keywords.map((keyword, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {keyword.keyword}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {keyword.count}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {keyword.density.toFixed(2)}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        keyword.recommended 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {keyword.recommended ? 'Optimal' : 'Review'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Meta Description Generator */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Meta Description Generator
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target Keywords (comma-separated)
            </label>
            <input
              type="text"
              value={targetKeywords}
              onChange={(e) => setTargetKeywords(e.target.value)}
              placeholder="e.g., mathematics, algebra, equations"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={generateMetaDescription}
            disabled={!selectedArticle || loading}
            className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Globe className="w-4 h-4" />
            {loading ? 'Generating...' : 'Generate Meta Description'}
          </button>

          {generatedDescription && (
            <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
              <h4 className="font-medium text-green-900 mb-2">Generated Meta Description:</h4>
              <p className="text-green-800 text-sm leading-relaxed">{generatedDescription}</p>
              <div className="mt-2 text-xs text-green-600">
                Length: {generatedDescription.length} characters 
                {generatedDescription.length > 160 && (
                  <span className="text-red-600 ml-2">⚠️ Too long (recommended: 150-160 characters)</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}