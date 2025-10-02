import Link from 'next/link'
import Image from 'next/image'
import { Github, Youtube, Twitter } from 'lucide-react'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-50 dark:bg-dark-900 border-t border-gray-200 dark:border-dark-700 transition-theme">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo and Description */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center space-x-2 rtl:space-x-reverse mb-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg overflow-hidden">
                 <Image 
                   src="/images/logo.png" 
                   alt="EG Math Hub Logo" 
                   width={40} 
                   height={40}
                   className="object-contain"
                 />
               </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold text-gray-900 dark:text-white">EG Math Hub</span>
                <span className="text-sm text-primary-600 dark:text-primary-400">حيث تلتقي الأفكار بالرياضيات</span>
              </div>
            </Link>
            <p className="text-gray-600 dark:text-gray-300 mb-4 max-w-md">
              منصة تعليمية متخصصة في الرياضيات باللغة العربية، نهدف إلى تبسيط المفاهيم الرياضية وجعلها في متناول الجميع.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">روابط سريعة</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  عن الموقع
                </Link>
              </li>
              <li>
                <Link href="/category/الجبر" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  الجبر
                </Link>
              </li>
              <li>
                <Link href="/category/الهندسة" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  الهندسة
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">التصنيفات</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/category/التفاضل" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  التفاضل
                </Link>
              </li>
              <li>
                <Link href="/category/التكامل" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  التكامل
                </Link>
              </li>
              <li>
                <Link href="/category/التوبولوجي" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  التوبولوجي
                </Link>
              </li>
              <li>
                <Link href="/category/الجبر المجرد" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  الجبر المجرد
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Social Links and Copyright */}
        <div className="mt-8 pt-8 border-t border-gray-200 dark:border-dark-700">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-6 rtl:space-x-reverse mb-4 md:mb-0">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-6 h-6" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="w-6 h-6" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-6 h-6" />
              </a>
            </div>

            <div className="text-center md:text-right">
              <p className="text-gray-600 dark:text-gray-300">
                © {currentYear} EG Math Hub. جميع الحقوق محفوظة.
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}