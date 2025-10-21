// Client-side caching utilities for better performance

interface CacheItem<T> {
  data: T
  timestamp: number
  ttl: number
}

class ClientCache {
  private cache = new Map<string, CacheItem<any>>()
  private readonly defaultTTL = 5 * 60 * 1000 // 5 minutes
  private cleanupInterval: NodeJS.Timeout | null = null

  constructor() {
    // Only set up cleanup interval on client side
    if (typeof window !== 'undefined') {
      this.cleanupInterval = setInterval(() => {
        this.cleanup()
      }, 10 * 60 * 1000)
    }
  }

  set<T>(key: string, data: T, ttl?: number): void {
    const item: CacheItem<T> = {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.defaultTTL
    }
    this.cache.set(key, item)
  }

  get<T>(key: string): T | null {
    const item = this.cache.get(key)
    if (!item) return null

    const now = Date.now()
    if (now - item.timestamp > item.ttl) {
      this.cache.delete(key)
      return null
    }

    return item.data as T
  }

  has(key: string): boolean {
    const item = this.cache.get(key)
    if (!item) return false

    const now = Date.now()
    if (now - item.timestamp > item.ttl) {
      this.cache.delete(key)
      return false
    }

    return true
  }

  delete(key: string): void {
    this.cache.delete(key)
  }

  clear(): void {
    this.cache.clear()
  }

  // Clean expired items
  cleanup(): void {
    const now = Date.now()
    const keysToDelete: string[] = []
    
    this.cache.forEach((item, key) => {
      if (now - item.timestamp > item.ttl) {
        keysToDelete.push(key)
      }
    })
    
    keysToDelete.forEach(key => this.cache.delete(key))
  }

  // Cleanup method for destroying the cache
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
      this.cleanupInterval = null
    }
    this.clear()
  }
}

// Global cache instance - only create on client side
let clientCache: ClientCache | null = null

if (typeof window !== 'undefined') {
  clientCache = new ClientCache()
}

export { clientCache }

// Cache keys
export const CACHE_KEYS = {
  ARTICLES: 'articles',
  CATEGORIES: 'categories',
  ARTICLE: (slug: string) => `article:${slug}`,
  CATEGORY_ARTICLES: (category: string) => `category:${category}`,
  SEARCH_RESULTS: (query: string) => `search:${query}`,
} as const

// Cached fetch wrapper
export async function cachedFetch<T>(
  url: string,
  cacheKey: string,
  ttl?: number,
  options?: RequestInit
): Promise<T> {
  // Only use cache on client side
  if (typeof window !== 'undefined' && clientCache) {
    // Check cache first
    const cached = clientCache.get<T>(cacheKey)
    if (cached) {
      return cached
    }
  }

  // Fetch from API
  const response = await fetch(url, {
    ...options,
    headers: {
      'Cache-Control': 'public, max-age=300',
      ...options?.headers,
    },
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  const data = await response.json()
  
  // Cache the result only on client side
  if (typeof window !== 'undefined' && clientCache) {
    clientCache.set(cacheKey, data, ttl)
  }
  
  return data
}