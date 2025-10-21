import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getCategories, getArticlesByCategory } from '@/lib/markdown'
import { Navbar } from '@/components/Navbar'
import { CategoryPageClient } from '@/components/CategoryPageClient'
import { Footer } from '@/components/Footer'

interface CategoryPageProps {
  params: Promise<{
    category: string
  }>
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const resolvedParams = await params
  const decodedCategory = decodeURIComponent(resolvedParams.category)
  const articles = await getArticlesByCategory(decodedCategory)
  
  if (articles.length === 0) {
    return {
      title: 'التصنيف غير موجود',
    }
  }

  const baseUrl = 'https://eg-math-hub.vercel.app'
  const categoryUrl = `${baseUrl}/category/${resolvedParams.category}`

  return {
    title: `${decodedCategory} - مقالات الرياضيات | EG Math Hub`,
    description: `اكتشف جميع مقالات ${decodedCategory} في EG Math Hub. مقالات شاملة ومفصلة باللغة العربية مع أمثلة عملية وشروحات واضحة في ${decodedCategory}. ${articles.length} مقال متاح.`,
    keywords: [
      decodedCategory, 
      'رياضيات', 
      'تعليم', 
      'عربي', 
      'مقالات', 
      'شروحات',
      'أمثلة',
      'تمارين',
      'دروس'
    ],
    authors: [{ name: 'EG Math Hub Team', url: baseUrl }],
    creator: 'EG Math Hub',
    publisher: 'EG Math Hub',
    category: 'Education',
    classification: `Mathematics - ${decodedCategory}`,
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
      title: `${decodedCategory} - مقالات الرياضيات`,
      description: `اكتشف جميع مقالات ${decodedCategory} في EG Math Hub. ${articles.length} مقال شامل ومفصل باللغة العربية مع أمثلة عملية وشروحات واضحة.`,
      type: 'website',
      url: categoryUrl,
      siteName: 'EG Math Hub',
      locale: 'ar_EG',
      images: [
        {
          url: `${baseUrl}/images/default-article.svg`,
          width: 1200,
          height: 630,
          alt: `مقالات ${decodedCategory} - EG Math Hub`,
        }
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${decodedCategory} - مقالات الرياضيات`,
      description: `اكتشف جميع مقالات ${decodedCategory} في EG Math Hub. ${articles.length} مقال شامل ومفصل باللغة العربية.`,
      creator: '@eg_math_hub',
      site: '@eg_math_hub',
      images: [`${baseUrl}/images/default-article.svg`],
    },
    alternates: {
      canonical: categoryUrl,
      languages: {
        'ar-EG': categoryUrl,
      },
    },
    other: {
      'article:section': decodedCategory,
      'article:tag': [decodedCategory, 'رياضيات', 'تعليم'].join(','),
    },
  }
}

export async function generateStaticParams() {
  const categories = await getCategories()
  return categories.map((category) => ({
    category: encodeURIComponent(category),
  }))
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const resolvedParams = await params
  const decodedCategory = decodeURIComponent(resolvedParams.category)
  const articles = await getArticlesByCategory(decodedCategory)

  if (articles.length === 0) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Navbar />
      <CategoryPageClient category={decodedCategory} initialArticles={articles} />
      <Footer />
    </div>
  )
}