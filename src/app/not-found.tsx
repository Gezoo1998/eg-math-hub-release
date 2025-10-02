import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Home, Search, BookOpen } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900 transition-theme">
      <Navbar />
      
      <main className="pt-20">
        <div className="min-h-[60vh] flex items-center justify-center px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            {/* 404 Illustration */}
            <div className="mb-8">
              <div className="text-8xl md:text-9xl font-bold text-primary-600 dark:text-primary-400 mb-4">
                404
              </div>
              <div className="flex justify-center space-x-4 rtl:space-x-reverse">
                <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                  <Search className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </div>

            {/* Error Message */}
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              الصفحة غير موجودة
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
              عذراً، لم نتمكن من العثور على الصفحة التي تبحث عنها. ربما تم نقلها أو حذفها، أو أنك كتبت الرابط بشكل خاطئ.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/"
                className="inline-flex items-center px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
              >
                <Home className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
                العودة للرئيسية
              </Link>
              
              <Link
                href="/#articles"
                className="inline-flex items-center px-6 py-3 bg-gray-200 dark:bg-dark-700 hover:bg-gray-300 dark:hover:bg-dark-600 text-gray-900 dark:text-white font-medium rounded-lg transition-colors"
              >
                <BookOpen className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
                تصفح المقالات
              </Link>
            </div>

            {/* Helpful Links */}
            <div className="mt-12 pt-8 border-t border-gray-200 dark:border-dark-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                روابط مفيدة
              </h2>
              <div className="flex flex-wrap justify-center gap-4">
                <Link
                  href="/about"
                  className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                >
                  عن الموقع
                </Link>
                <Link
                  href="/category/الجبر"
                  className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                >
                  مقالات الجبر
                </Link>
                <Link
                  href="/category/الهندسة"
                  className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                >
                  مقالات الهندسة
                </Link>
                <Link
                  href="/category/التفاضل"
                  className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                >
                  مقالات التفاضل
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}