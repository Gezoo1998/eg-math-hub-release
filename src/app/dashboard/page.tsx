'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import AuthGuard from '@/components/AuthGuard'
import ArticleUploadForm from '@/components/ArticleUploadForm'
import CategoryManagement from '@/components/CategoryManagement'
import ArticleManagement from '@/components/ArticleManagement'
import ArticleEditForm from '@/components/ArticleEditForm'
import { Article } from '@/types'
import { Plus, FileText, Settings, FolderPlus, Edit } from 'lucide-react'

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
  const [activeTab, setActiveTab] = useState<'articles' | 'categories'>('articles');
  const [editingArticle, setEditingArticle] = useState<ArticleForEdit | null>(null);
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('dashboard_auth');
    router.push('/login');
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

  useEffect(() => {
    setArticles(mockArticles);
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
              <ArticleManagement onEditArticle={handleEditArticle} />
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="space-y-6">
              <CategoryManagement />
            </div>
          )}

          {/* Upload Form Modal */}
          {showUploadForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
                <ArticleUploadForm
                  onClose={() => setShowUploadForm(false)}
                  onSuccess={handleUploadSuccess}
                />
              </div>
            </div>
          )}

          {/* Edit Form Modal */}
          {editingArticle && (
            <ArticleEditForm
              article={editingArticle}
              onClose={() => setEditingArticle(null)}
              onSuccess={handleEditSuccess}
            />
          )}
        </div>
      </div>
    </AuthGuard>
  );
}