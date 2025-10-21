import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'EG Math Hub - حيث تلتقي الأفكار بالرياضيات',
    short_name: 'EG Math Hub',
    description: 'منصة تعليمية متخصصة في الرياضيات باللغة العربية. اكتشف مقالات شاملة في الجبر، الهندسة، التفاضل والتكامل، والإحصاء مع شروحات مفصلة وأمثلة عملية.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#3b82f6',
    orientation: 'portrait',
    scope: '/',
    lang: 'ar',
    dir: 'rtl',
    categories: ['education', 'mathematics', 'learning'],
    icons: [
      {
        src: '/images/default-article.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'maskable'
      },
      {
        src: '/favicon.ico',
        sizes: '16x16 32x32',
        type: 'image/x-icon'
      }
    ]
  }
}