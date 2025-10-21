import Link from 'next/link'
import Image from 'next/image'
import { Calendar, Clock, Tag } from 'lucide-react'
import { Article } from '@/types'

interface ArticleCardProps {
  article: Article
}

export function ArticleCard({ article }: ArticleCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  return (
    <article className="group bg-white dark:bg-dark-800 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200 dark:border-dark-700 hover:border-primary-300 dark:hover:border-primary-600">
      <Link href={`/article/${article.slug}`}>
        <div className="relative h-48 overflow-hidden">
          <Image
            src={article.image || '/images/default-article.svg'}
            alt={`صورة مقال: ${article.title}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority={false}
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
          
          {/* Category Badge */}
          <div className="absolute top-4 right-4 rtl:left-4 rtl:right-auto">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200">
              <Tag className="w-3 h-3 mr-1 rtl:ml-1 rtl:mr-0" />
              {article.category}
            </span>
          </div>
        </div>

        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-2">
            {article.title}
          </h3>
          
          <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3 leading-relaxed">
            {article.excerpt || 'لا يوجد ملخص متاح'}
          </p>

          <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center space-x-4 rtl:space-x-reverse">
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-1 rtl:ml-1 rtl:mr-0" />
                <span>{formatDate(article.date)}</span>
              </div>
              
              {article.readingTime && (
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-1 rtl:ml-1 rtl:mr-0" />
                  <span>{article.readingTime} دقائق</span>
                </div>
              )}
            </div>

            <div className="text-primary-600 dark:text-primary-400 font-medium group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
              اقرأ المزيد ←
            </div>
          </div>
        </div>
      </Link>
    </article>
  )
}