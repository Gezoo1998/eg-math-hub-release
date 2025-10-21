'use client'

import { ReactNode } from 'react'
import Link from 'next/link'
import { ChevronRight, Hash } from 'lucide-react'

interface ContentStructureProps {
  children: ReactNode
  breadcrumbs?: Array<{ label: string; href: string }>
  tableOfContents?: Array<{ id: string; title: string; level: number }>
  relatedLinks?: Array<{ title: string; href: string; description?: string }>
}

export function ContentStructure({ 
  children, 
  breadcrumbs = [], 
  tableOfContents = [],
  relatedLinks = []
}: ContentStructureProps) {
  const scrollToSection = (id: string) => {
    if (typeof window !== 'undefined') {
      const element = document.getElementById(id)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Breadcrumbs */}
      {breadcrumbs.length > 0 && (
        <nav className="flex items-center space-x-2 rtl:space-x-reverse text-sm text-gray-600 dark:text-gray-400 mb-8" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            الرئيسية
          </Link>
          {breadcrumbs.map((crumb, index) => (
            <div key={index} className="flex items-center space-x-2 rtl:space-x-reverse">
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              <Link 
                href={crumb.href}
                className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
              >
                {crumb.label}
              </Link>
            </div>
          ))}
        </nav>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Table of Contents - Sidebar */}
        {tableOfContents.length > 0 && (
          <aside className="lg:col-span-1 order-2 lg:order-1">
            <div className="sticky top-8">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                  <Hash className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
                  فهرس المحتويات
                </h2>
                <nav className="space-y-2">
                  {tableOfContents.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => scrollToSection(item.id)}
                      className={`block w-full text-right rtl:text-right text-sm hover:text-primary-600 dark:hover:text-primary-400 transition-colors ${
                        item.level === 1 ? 'font-medium text-gray-900 dark:text-white' :
                        item.level === 2 ? 'text-gray-700 dark:text-gray-300 pr-4 rtl:pr-0 rtl:pl-4' :
                        'text-gray-600 dark:text-gray-400 pr-8 rtl:pr-0 rtl:pl-8'
                      }`}
                    >
                      {item.title}
                    </button>
                  ))}
                </nav>
              </div>
            </div>
          </aside>
        )}

        {/* Main Content */}
        <main className={`${tableOfContents.length > 0 ? 'lg:col-span-3' : 'lg:col-span-4'} order-1 lg:order-2`}>
          <div className="prose prose-lg dark:prose-invert max-w-none">
            {children}
          </div>

          {/* Related Links */}
          {relatedLinks.length > 0 && (
            <section className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                مواضيع ذات صلة
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {relatedLinks.map((link, index) => (
                  <Link
                    key={index}
                    href={link.href}
                    className="block p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-primary-300 dark:hover:border-primary-600 transition-all"
                  >
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      {link.title}
                    </h3>
                    {link.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {link.description}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

// Helper function to extract headings from content
export function extractTableOfContents(content: string): Array<{ id: string; title: string; level: number }> {
  const headingRegex = /^(#{1,6})\s+(.+)$/gm
  const headings: Array<{ id: string; title: string; level: number }> = []
  let match

  while ((match = headingRegex.exec(content)) !== null) {
    const level = match[1].length
    const title = match[2].trim()
    const id = title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()

    headings.push({ id, title, level })
  }

  return headings
}

// Helper function to add IDs to headings in HTML content
export function addHeadingIds(htmlContent: string): string {
  return htmlContent.replace(
    /<h([1-6])([^>]*)>([^<]+)<\/h[1-6]>/g,
    (match, level, attributes, title) => {
      const id = title
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim()
      
      return `<h${level}${attributes} id="${id}">${title}</h${level}>`
    }
  )
}