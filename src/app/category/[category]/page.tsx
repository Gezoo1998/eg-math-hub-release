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

  return {
    title: `${decodedCategory} - مقالات الرياضيات`,
    description: `اكتشف جميع مقالات ${decodedCategory} في حيث تلتقي الأفكار بالرياضيات. مقالات شاملة ومفصلة باللغة العربية مع أمثلة عملية وشروحات واضحة.`,
    keywords: [decodedCategory, 'رياضيات', 'تعليم', 'عربي', 'مقالات', 'شروحات'],
    openGraph: {
      title: `${decodedCategory} - مقالات الرياضيات`,
      description: `اكتشف جميع مقالات ${decodedCategory} في حيث تلتقي الأفكار بالرياضيات`,
      type: 'website',
      images: [
        {
          url: '/og-category.jpg',
          width: 1200,
          height: 630,
          alt: `مقالات ${decodedCategory}`,
        }
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${decodedCategory} - مقالات الرياضيات`,
      description: `اكتشف جميع مقالات ${decodedCategory} في حيث تلتقي الأفكار بالرياضيات`,
      images: ['/og-category.jpg'],
    },
    alternates: {
      canonical: `/category/${resolvedParams.category}`,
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