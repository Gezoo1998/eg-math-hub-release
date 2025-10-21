export interface Article {
  slug: string
  title: string
  date: string
  category: string
  image: string
  excerpt?: string
  content: string
  readingTime?: number
  tags?: string[]
}

export interface ArticleMetadata {
  title: string
  date: string
  category: string
  image: string
  excerpt?: string
}

export type Category = 
  | 'الجبر'
  | 'الهندسة'
  | 'التفاضل'
  | 'التكامل'
  | 'التوبولوجي'
  | 'الجبر المجرد'

export interface NavigationItem {
  name: string
  href: string
  current?: boolean
}