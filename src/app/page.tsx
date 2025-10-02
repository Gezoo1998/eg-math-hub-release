import { Navbar } from '@/components/Navbar'
import { HeroSection } from '@/components/HeroSection'
import { Footer } from '@/components/Footer'
import { HomePageClient } from '@/components/HomePageClient'
import { getAllArticles, getCategories } from '@/lib/markdown'

export default function HomePage() {
  // Fetch data on the server side
  const articles = getAllArticles()
  const categories = getCategories()

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900 transition-theme">
      <Navbar />
      
      <main>
        <HeroSection />
        
        {/* Pass data to client component */}
        <HomePageClient initialArticles={articles} categories={categories} />
      </main>

      <Footer />
    </div>
  )
}