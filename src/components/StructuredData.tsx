'use client'

import { Article } from '@/types'

interface StructuredDataProps {
  type: 'website' | 'article' | 'organization'
  data?: Article
}

export default function StructuredData({ type, data }: StructuredDataProps) {
  const getStructuredData = () => {
    const baseUrl = 'https://eg-math-hub.vercel.app' // Replace with your actual domain
    
    switch (type) {
      case 'website':
        return {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'EG Math Hub',
          alternateName: 'حيث تلتقي الأفكار بالرياضيات',
          url: baseUrl,
          description: 'منصة تعليمية متخصصة في الرياضيات باللغة العربية، تقدم مقالات شاملة في الجبر والهندسة والتفاضل والتكامل والإحصاء',
          inLanguage: 'ar',
          potentialAction: {
            '@type': 'SearchAction',
            target: `${baseUrl}/?search={search_term_string}`,
            'query-input': 'required name=search_term_string'
          },
          publisher: {
            '@type': 'Organization',
            name: 'EG Math Hub',
            url: baseUrl,
            logo: {
              '@type': 'ImageObject',
              url: `${baseUrl}/images/logo.png`
            }
          }
        }
      
      case 'organization':
        return {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'EG Math Hub',
          alternateName: 'حيث تلتقي الأفكار بالرياضيات',
          url: baseUrl,
          logo: `${baseUrl}/images/logo.png`,
          description: 'منصة تعليمية متخصصة في الرياضيات باللغة العربية',
          foundingDate: '2024',
          foundingLocation: {
            '@type': 'Place',
            name: 'Egypt'
          },
          areaServed: {
            '@type': 'Place',
            name: 'Worldwide'
          },
          knowsLanguage: ['ar', 'en'],
          educationalCredentialAwarded: 'Mathematics Education',
          sameAs: [
            'https://github.com/eg-math-hub',
            'https://youtube.com/@eg-math-hub',
            'https://twitter.com/eg_math_hub'
          ]
        }
      
      case 'article':
        if (!data) return null
        
        return {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: data.title,
          description: data.excerpt,
          image: data.image ? `${baseUrl}${data.image}` : `${baseUrl}/images/default-article.jpg`,
          datePublished: data.date,
          dateModified: data.date,
          author: {
            '@type': 'Organization',
            name: 'EG Math Hub',
            url: baseUrl
          },
          publisher: {
            '@type': 'Organization',
            name: 'EG Math Hub',
            url: baseUrl,
            logo: {
              '@type': 'ImageObject',
              url: `${baseUrl}/images/logo.png`
            }
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `${baseUrl}/article/${data.slug}`
          },
          articleSection: data.category,
          inLanguage: 'ar',
          keywords: [
            data.category,
            'رياضيات',
            'تعليم',
            'عربي',
            'مصر',
            data.title.split(' ').slice(0, 3).join(' ')
          ].join(', '),
          about: {
            '@type': 'Thing',
            name: data.category,
            description: `مقالات تعليمية في ${data.category}`
          },
          educationalAlignment: {
            '@type': 'AlignmentObject',
            alignmentType: 'educationalSubject',
            educationalFramework: 'Mathematics',
            targetName: data.category
          },
          learningResourceType: 'Article',
          educationalUse: 'instruction',
          timeRequired: `PT${data.readingTime}M`,
          typicalAgeRange: '16-99'
        }
      
      default:
        return null
    }
  }

  const structuredData = getStructuredData()
  
  if (!structuredData) return null

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData)
      }}
    />
  )
}