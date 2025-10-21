'use client'

import { ArrowDown } from 'lucide-react'

export function HeroSection() {
  const scrollToArticles = () => {
    if (typeof window !== 'undefined') {
      const articlesSection = document.getElementById('articles')
      if (articlesSection) {
        articlesSection.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 dark:from-dark-900 dark:to-dark-800 pt-16">
      {/* Animated Egyptian Pattern Background */}
      <div className="absolute inset-0 egyptian-pattern opacity-30"></div>
      
      {/* Floating geometric shapes */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-20 h-20 bg-primary-400/20 rounded-full animate-float"></div>
        <div className="absolute top-40 right-32 w-16 h-16 bg-primary-500/20 rounded-lg rotate-45 animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-32 left-32 w-12 h-12 bg-primary-600/20 rounded-full animate-float" style={{ animationDelay: '4s' }}></div>
        <div className="absolute bottom-20 right-20 w-24 h-24 bg-primary-300/20 rounded-lg rotate-12 animate-float" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        {/* Main Title */}
        <h1 className="text-5xl md:text-7xl font-bold text-gray-900 dark:text-white mb-6 animate-fade-in">
          <span className="bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
            EG Math Hub
          </span>
        </h1>
        
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-200 mb-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          حيث تلتقي الأفكار بالرياضيات
        </h2>

        {/* Tagline */}
        <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-12 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          رحلتك في عالم الرياضيات تبدأ هنا
        </p>

        {/* Math Quote */}
        <div className="bg-white/80 dark:bg-dark-800/80 backdrop-blur-sm rounded-2xl p-8 mb-12 border border-gray-200 dark:border-dark-700 animate-slide-up" style={{ animationDelay: '0.6s' }}>
          <blockquote className="text-lg md:text-xl text-gray-700 dark:text-gray-300 italic mb-4">
            "الرياضيات هي اللغة التي كتب بها الله الكون"
          </blockquote>
          <blockquote className="text-base md:text-lg text-gray-600 dark:text-gray-400 italic mb-4">
            "Mathematics is the language with which God has written the universe"
          </blockquote>
          <cite className="text-primary-600 dark:text-primary-400 font-semibold">- جاليليو جاليلي</cite>
        </div>

        {/* CTA Button */}
        <button
          onClick={scrollToArticles}
          className="group inline-flex items-center px-8 py-4 bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold rounded-full hover:from-primary-700 hover:to-primary-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl animate-slide-up"
          style={{ animationDelay: '0.8s' }}
        >
          ابدأ القراءة
          <ArrowDown className="mr-2 rtl:ml-2 rtl:mr-0 w-5 h-5 group-hover:translate-y-1 transition-transform" />
        </button>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-gray-400 dark:border-gray-600 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-gray-400 dark:bg-gray-600 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </div>
    </section>
  )
}