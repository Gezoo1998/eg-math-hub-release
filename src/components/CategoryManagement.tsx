'use client'

import { useState, useEffect } from 'react'
import { Plus, Folder, Edit, Trash2 } from 'lucide-react'

interface Category {
  name: string
  articleCount: number
}

export default function CategoryManagement() {
  const [categories, setCategories] = useState<Category[]>([])
  const [newCategoryName, setNewCategoryName] = useState('')
  const [editingCategory, setEditingCategory] = useState<string | null>(null)
  const [editCategoryName, setEditCategoryName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories')
      const data = await response.json()
      
      if (data.success) {
        setCategories(data.categories)
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newCategoryName.trim()) {
      setError('Category name is required')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          categoryName: newCategoryName.trim()
        }),
      })

      const data = await response.json()

      if (data.success) {
          setSuccess('Category created successfully and is now available for use!');
          setNewCategoryName('');
          fetchCategories(); // Now we can refetch since categories are immediately available
      } else {
        setError(data.error || 'Failed to create category')
      }
    } catch (error) {
      setError('Network error occurred')
      console.error('Error creating category:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEditCategory = (categoryName: string) => {
    setEditingCategory(categoryName)
    setEditCategoryName(categoryName)
  }

  const handleSaveEdit = async () => {
    if (!editCategoryName.trim() || editCategoryName === editingCategory) {
      setEditingCategory(null)
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch('/api/categories/edit', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          oldName: editingCategory,
          newName: editCategoryName.trim()
        }),
      })

      const data = await response.json()

      if (data.success) {
        setSuccess('Category updated successfully!')
        setEditingCategory(null)
        fetchCategories()
      } else {
        setError(data.error || 'Failed to update category')
      }
    } catch (error) {
      setError('Network error occurred')
      console.error('Error updating category:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteCategory = async (categoryName: string) => {
    if (!confirm(`Are you sure you want to delete the category "${categoryName}"? This action cannot be undone.`)) {
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch('/api/categories/delete', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          categoryName
        }),
      })

      const data = await response.json()

      if (data.success) {
        setSuccess('Category deleted successfully!')
        fetchCategories()
      } else {
        setError(data.error || 'Failed to delete category')
      }
    } catch (error) {
      setError('Network error occurred')
      console.error('Error deleting category:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
        Category Management
      </h2>

      {/* Create New Category Form */}
      <form onSubmit={handleCreateCategory} className="mb-6">
        <div className="flex gap-3">
          <div className="flex-1">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Enter new category name (e.g., Advanced Calculus, Statistics)"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            disabled={loading || !newCategoryName.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-md flex items-center gap-2 font-medium"
          >
            <Plus className="w-4 h-4" />
            {loading ? 'Creating...' : 'Create'}
          </button>
        </div>
        
        {error && (
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>
        )}
        
        {success && (
          <p className="mt-2 text-sm text-green-600 dark:text-green-400">{success}</p>
        )}
      </form>

      {/* Existing Categories List */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Existing Categories
        </h3>
        
        {categories.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No categories found. Create your first category above.
          </p>
        ) : (
          <div className="grid gap-3">
            {categories.map((category) => (
              <div
                key={category.name}
                className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <div className="flex items-center gap-3 flex-1">
                  <Folder className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <div className="flex-1">
                    {editingCategory === category.name ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editCategoryName}
                          onChange={(e) => setEditCategoryName(e.target.value)}
                          className="flex-1 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                          disabled={loading}
                        />
                        <button
                          onClick={handleSaveEdit}
                          disabled={loading}
                          className="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300 text-sm font-medium"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingCategory(null)}
                          disabled={loading}
                          className="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300 text-sm font-medium"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {category.name}
                        </span>
                        <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">
                          ({category.articleCount} articles)
                        </span>
                      </>
                    )}
                  </div>
                </div>
                
                {editingCategory !== category.name && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEditCategory(category.name)}
                      disabled={loading}
                      className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 text-sm font-medium flex items-center gap-1"
                    >
                      <Edit className="w-3 h-3" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(category.name)}
                      disabled={loading || category.articleCount > 0}
                      className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 disabled:text-gray-400 disabled:cursor-not-allowed text-sm font-medium flex items-center gap-1"
                      title={category.articleCount > 0 ? "Cannot delete category with articles" : "Delete category"}
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-md">
        <h4 className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-2">
          Category Guidelines
        </h4>
        <ul className="text-sm text-blue-800 dark:text-blue-400 space-y-1">
          <li>• Use descriptive names like "Advanced Calculus" or "Linear Algebra"</li>
          <li>• Categories support both English and Arabic names</li>
          <li>• New categories will appear in the list once you create an article with them</li>
          <li>• Special characters will be automatically sanitized for URLs</li>
          <li>• Categories with articles cannot be deleted (move articles first)</li>
        </ul>
      </div>
    </div>
  )
}