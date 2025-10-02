'use client'

import { ArticleCard } from './ArticleCard'
import { Article } from '@/types'

interface RelatedArticlesProps {
  currentArticle: Article
  relatedArticles: Article[]
}

export function RelatedArticles({ currentArticle, relatedArticles }: RelatedArticlesProps) {
  if (relatedArticles.length === 0) {
    return null
  }

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-dark-800">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            مقالات ذات صلة
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            اكتشف المزيد من المقالات في نفس التصنيف
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {relatedArticles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>

        {/* View More Button */}
        <div className="text-center mt-12">
          <a
            href={`/category/${encodeURIComponent(currentArticle.category)}`}
            className="inline-flex items-center px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
          >
            عرض المزيد من مقالات {currentArticle.category}
          </a>
        </div>
      </div>
    </section>
  )
}