'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import AuthGuard from '@/components/AuthGuard'
import { Article } from '@/types'
import { Plus, FileText, Settings, FolderPlus, Edit } from 'lucide-react'

// Dynamic imports for better code splitting
const ArticleUploadForm = dynamic(() => import('@/components/ArticleUploadForm'), {
  loading: () => <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-96 rounded-lg"></div>
})

const ArticleEditForm = dynamic(() => import('@/components/ArticleEditForm'), {
  loading: () => <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-96 rounded-lg"></div>
})

const ArticleManagement = dynamic(() => import('@/components/ArticleManagement'), {
  loading: () => <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-64 rounded-lg"></div>
})

const CategoryManagement = dynamic(() => import('@/components/CategoryManagement'), {
  loading: () => <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-64 rounded-lg"></div>
})

const AnalyticsDashboard = dynamic(() => import('@/components/AnalyticsDashboard'), {
  loading: () => <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-64 rounded-lg"></div>
})

const EnhancedSearch = dynamic(() => import('@/components/EnhancedSearch'), {
  loading: () => <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-64 rounded-lg"></div>
})

const MediaManagement = dynamic(() => import('@/components/MediaManagement'), {
  loading: () => <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-64 rounded-lg"></div>
})

const SEOTools = dynamic(() => import('@/components/SEOTools'), {
  loading: () => <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-64 rounded-lg"></div>
})

const BackupExport = dynamic(() => import('@/components/BackupExport'), {
  loading: () => <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-64 rounded-lg"></div>
})

interface ArticleForEdit {
  slug: string
  title: string
  category: string
  date: string
  excerpt: string
  image?: string
  filePath: string
}

export default function DashboardPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [showCategoryManagement, setShowCategoryManagement] = useState(false);
  const [activeTab, setActiveTab] = useState<'articles' | 'categories' | 'analytics' | 'search' | 'media' | 'seo' | 'backup'>('articles');
  const [editingArticle, setEditingArticle] = useState<ArticleForEdit | null>(null);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });

      if (response.ok) {
        router.push('/login');
      } else {
        console.error('Logout failed');
        // Fallback: redirect anyway
        router.push('/login');
      }
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback: redirect anyway
      router.push('/login');
    }
  };

  const handleUploadSuccess = () => {
    // Refresh articles list or show success message
    // In a real app, you'd refetch the articles from an API
    console.log('Article uploaded successfully');
    setShowUploadForm(false);
  };

  const handleEditArticle = (article: ArticleForEdit) => {
    setEditingArticle(article);
  };

  const handleEditSuccess = () => {
    setEditingArticle(null);
    // Refresh the articles list
  };

  const mockArticles: Article[] = [
    {
      slug: 'introduction-to-algebra',
      title: 'Introduction to Algebra',
      date: '2024-01-15',
      category: 'basic-math',
      image: '/images/algebra-intro.jpg',
      content: '',
      excerpt: 'Learn the fundamentals of algebra'
    },
    {
      slug: 'calculus-introduction',
      title: 'Calculus Introduction',
      date: '2024-01-10',
      category: 'calculus',
      image: '/images/calculus-intro.jpg',
      content: '',
      excerpt: 'Introduction to calculus concepts'
    }
  ];

  const fetchArticles = async () => {
    try {
      const response = await fetch('/api/articles');
      if (response.ok) {
        const data = await response.json();
        setArticles(data.articles || []);
      } else {
        console.error('Failed to fetch articles');
        // Fallback to mock data if API fails
        setArticles(mockArticles);
      }
    } catch (error) {
      console.error('Error fetching articles:', error);
      // Fallback to mock data if API fails
      setArticles(mockArticles);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your articles and categories</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md font-medium"
            >
              Logout
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="border-b border-gray-200 dark:border-gray-700 mb-8">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('articles')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'articles'
                    ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Articles
                </div>
              </button>
              <button
                onClick={() => setActiveTab('categories')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'categories'
                    ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FolderPlus className="w-4 h-4" />
                  Categories
                </div>
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'analytics'
                    ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                📊 Analytics
              </button>
              <button
                onClick={() => setActiveTab('search')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'search'
                    ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                🔍 Search
              </button>
              <button
                 onClick={() => setActiveTab('media')}
                 className={`py-2 px-1 border-b-2 font-medium text-sm ${
                   activeTab === 'media'
                     ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                 }`}
               >
                 <div className="flex items-center gap-2">
                   <FolderPlus className="w-4 h-4" />
                   Media
                 </div>
               </button>
               <button
                 onClick={() => setActiveTab('seo')}
                 className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                   activeTab === 'seo'
                     ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                 }`}
               >
                 <div className="flex items-center gap-2">
                   <Settings className="w-4 h-4" />
                   SEO Tools
                 </div>
               </button>
               
               <button
                 onClick={() => setActiveTab('backup')}
                 className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                   activeTab === 'backup'
                     ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                 }`}
               >
                 <div className="flex items-center gap-2">
                   <FolderPlus className="w-4 h-4" />
                   Backup & Export
                 </div>
               </button>
            </nav>
          </div>

          {/* Tab Content */}
          {activeTab === 'articles' && (
            <div className="space-y-6">
              {/* Articles Tab Header */}
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Article Management
                </h2>
                <button
                  onClick={() => setShowUploadForm(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center gap-2 font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Add New Article
                </button>
              </div>

              {/* Article Management Component */}
              <Suspense fallback={<div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-64 rounded-lg"></div>}>
                <ArticleManagement onEditArticle={handleEditArticle} />
              </Suspense>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="space-y-6">
              <Suspense fallback={<div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-64 rounded-lg"></div>}>
                <CategoryManagement />
              </Suspense>
            </div>
          )}

          {activeTab === 'analytics' && (
            <Suspense fallback={<div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-64 rounded-lg"></div>}>
              <AnalyticsDashboard />
            </Suspense>
            )}
            {activeTab === 'search' && (
              <Suspense fallback={<div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-64 rounded-lg"></div>}>
                <EnhancedSearch 
                  articles={articles}
                  onEditArticle={handleEditArticle}
                  onRefresh={fetchArticles}
                />
              </Suspense>
            )}
            {activeTab === 'media' && (
              <Suspense fallback={<div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-64 rounded-lg"></div>}>
                <MediaManagement />
              </Suspense>
             )}
             {activeTab === 'seo' && (
               <Suspense fallback={<div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-64 rounded-lg"></div>}>
                 <SEOTools />
               </Suspense>
             )}
             {activeTab === 'backup' && (
               <Suspense fallback={<div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-64 rounded-lg"></div>}>
                 <BackupExport />
               </Suspense>
             )}

          {/* Upload Form Modal */}
          {showUploadForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
                <Suspense fallback={<div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-96 rounded-lg"></div>}>
                  <ArticleUploadForm
                    onClose={() => setShowUploadForm(false)}
                    onSuccess={handleUploadSuccess}
                  />
                </Suspense>
              </div>
            </div>
          )}

          {/* Edit Form Modal */}
          {editingArticle && (
            <Suspense fallback={<div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-96 rounded-lg"></div>}>
              <ArticleEditForm
                article={editingArticle}
                onClose={() => setEditingArticle(null)}
                onSuccess={handleEditSuccess}
              />
            </Suspense>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}