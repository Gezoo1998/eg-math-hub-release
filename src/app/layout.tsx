import type { Metadata } from 'next'
import { Cairo } from 'next/font/google'
import './globals.css'
import 'katex/dist/katex.min.css'
import { ThemeProvider } from '@/components/ThemeProvider'
import StructuredData from '@/components/StructuredData'

const cairo = Cairo({ 
  subsets: ['arabic', 'latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'EG Math Hub - حيث تلتقي الأفكار بالرياضيات',
    template: '%s | EG Math Hub'
  },
  description: 'منصة تعليمية متخصصة في الرياضيات باللغة العربية. اكتشف مقالات شاملة في الجبر، الهندسة، التفاضل والتكامل، والإحصاء مع شروحات مفصلة وأمثلة عملية تساعدك على فهم المفاهيم الرياضية بسهولة.',
  keywords: [
    'رياضيات', 'تعليم', 'عربي', 'جبر', 'هندسة', 'تفاضل', 'تكامل', 'إحصاء', 'مصر',
    'تعليم الرياضيات', 'شروحات رياضية', 'أمثلة رياضية', 'مفاهيم رياضية',
    'mathematics', 'arabic education', 'math tutorials', 'algebra', 'geometry', 'calculus'
  ],
  authors: [{ name: 'EG Math Hub Team', url: 'https://eg-math-hub.vercel.app' }],
  creator: 'EG Math Hub',
  publisher: 'EG Math Hub',
  category: 'Education',
  classification: 'Mathematics Education Platform',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://eg-math-hub.vercel.app'),
  alternates: {
    canonical: '/',
    languages: {
      'ar-EG': '/',
      'en-US': '/en',
    },
  },
  openGraph: {
    type: 'website',
    locale: 'ar_EG',
    url: 'https://eg-math-hub.vercel.app',
    title: 'EG Math Hub - حيث تلتقي الأفكار بالرياضيات',
    description: 'منصة تعليمية متخصصة في الرياضيات باللغة العربية. اكتشف مقالات شاملة في الجبر، الهندسة، التفاضل والتكامل مع شروحات مفصلة وأمثلة عملية.',
    siteName: 'EG Math Hub',
    images: [
      {
        url: '/images/default-article.svg',
        width: 1200,
        height: 630,
        alt: 'EG Math Hub - منصة تعليمية متخصصة في الرياضيات باللغة العربية',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EG Math Hub - حيث تلتقي الأفكار بالرياضيات',
    description: 'منصة تعليمية متخصصة في الرياضيات باللغة العربية. اكتشف مقالات شاملة في الجبر، الهندسة، التفاضل والتكامل مع شروحات مفصلة وأمثلة عملية.',
    images: ['/images/default-article.svg'],
    creator: '@eg_math_hub',
    site: '@eg_math_hub',
  },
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
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <StructuredData type="website" />
        <StructuredData type="organization" />
      </head>
      <body className={cairo.className} suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}