'use client'

import React, { useState, useEffect } from 'react'
import { Download, Upload, Archive, FileText, Database, Calendar, CheckCircle, AlertCircle, Clock } from 'lucide-react'

interface BackupInfo {
  filename: string
  size: number
  createdAt: string
  type: 'full' | 'articles' | 'media' | 'categories'
  articleCount?: number
  mediaCount?: number
  categoryCount?: number
}

interface ExportOptions {
  includeArticles: boolean
  includeMedia: boolean
  includeCategories: boolean
  format: 'json' | 'markdown' | 'zip'
  dateRange?: {
    start: string
    end: string
  }
}

export default function BackupExport() {
  const [backups, setBackups] = useState<BackupInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    includeArticles: true,
    includeMedia: false,
    includeCategories: true,
    format: 'json'
  })
  const [isCreatingBackup, setIsCreatingBackup] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [lastBackup, setLastBackup] = useState<string | null>(null)

  useEffect(() => {
    fetchBackups()
  }, [])

  const fetchBackups = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/backup/list')
      if (response.ok) {
        const data = await response.json()
        setBackups(data.backups || [])
        setLastBackup(data.lastBackup)
      }
    } catch (error) {
      console.error('Error fetching backups:', error)
    } finally {
      setLoading(false)
    }
  }

  const createBackup = async (type: 'full' | 'articles' | 'media' | 'categories') => {
    setIsCreatingBackup(true)
    try {
      const response = await fetch('/api/backup/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          await fetchBackups()
          alert(`Backup created successfully: ${data.filename}`)
        }
      } else {
        alert('Failed to create backup')
      }
    } catch (error) {
      console.error('Error creating backup:', error)
      alert('Error creating backup')
    } finally {
      setIsCreatingBackup(false)
    }
  }

  const exportContent = async () => {
    setIsExporting(true)
    try {
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(exportOptions)
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        
        const timestamp = new Date().toISOString().split('T')[0]
        const extension = exportOptions.format === 'zip' ? 'zip' : 
                         exportOptions.format === 'markdown' ? 'tar.gz' : 'json'
        a.download = `content-export-${timestamp}.${extension}`
        
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        alert('Failed to export content')
      }
    } catch (error) {
      console.error('Error exporting content:', error)
      alert('Error exporting content')
    } finally {
      setIsExporting(false)
    }
  }

  const downloadBackup = async (filename: string) => {
    try {
      const response = await fetch(`/api/backup/download?file=${encodeURIComponent(filename)}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        alert('Failed to download backup')
      }
    } catch (error) {
      console.error('Error downloading backup:', error)
      alert('Error downloading backup')
    }
  }

  const deleteBackup = async (filename: string) => {
    if (!confirm(`Are you sure you want to delete backup: ${filename}?`)) return

    try {
      const response = await fetch(`/api/backup/delete?file=${encodeURIComponent(filename)}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        await fetchBackups()
        alert('Backup deleted successfully')
      } else {
        alert('Failed to delete backup')
      }
    } catch (error) {
      console.error('Error deleting backup:', error)
      alert('Error deleting backup')
    }
  }

  const restoreBackup = async (filename: string) => {
    if (!confirm(`Are you sure you want to restore from backup: ${filename}? This will overwrite current content.`)) return

    try {
      const response = await fetch('/api/backup/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename })
      })

      if (response.ok) {
        alert('Backup restored successfully. Please refresh the page.')
      } else {
        alert('Failed to restore backup')
      }
    } catch (error) {
      console.error('Error restoring backup:', error)
      alert('Error restoring backup')
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getBackupTypeIcon = (type: string) => {
    switch (type) {
      case 'full':
        return <Database className="w-5 h-5 text-blue-600" />
      case 'articles':
        return <FileText className="w-5 h-5 text-green-600" />
      case 'media':
        return <Archive className="w-5 h-5 text-purple-600" />
      case 'categories':
        return <Archive className="w-5 h-5 text-orange-600" />
      default:
        return <Archive className="w-5 h-5 text-gray-600" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center gap-3 mb-4">
          <Archive className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Backup & Export</h2>
        </div>
        <p className="text-gray-600">
          Create backups of your content and export data in various formats for safekeeping or migration.
        </p>
        {lastBackup && (
          <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
            <Clock className="w-4 h-4" />
            Last backup: {new Date(lastBackup).toLocaleString()}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => createBackup('full')}
          disabled={isCreatingBackup}
          className="p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
        >
          <Database className="w-8 h-8 text-blue-600 mx-auto mb-2" />
          <h3 className="font-semibold text-blue-900">Full Backup</h3>
          <p className="text-sm text-blue-700">Everything</p>
        </button>

        <button
          onClick={() => createBackup('articles')}
          disabled={isCreatingBackup}
          className="p-4 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors disabled:opacity-50"
        >
          <FileText className="w-8 h-8 text-green-600 mx-auto mb-2" />
          <h3 className="font-semibold text-green-900">Articles Only</h3>
          <p className="text-sm text-green-700">Content & metadata</p>
        </button>

        <button
          onClick={() => createBackup('media')}
          disabled={isCreatingBackup}
          className="p-4 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors disabled:opacity-50"
        >
          <Archive className="w-8 h-8 text-purple-600 mx-auto mb-2" />
          <h3 className="font-semibold text-purple-900">Media Files</h3>
          <p className="text-sm text-purple-700">Images & assets</p>
        </button>

        <button
          onClick={() => createBackup('categories')}
          disabled={isCreatingBackup}
          className="p-4 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors disabled:opacity-50"
        >
          <Archive className="w-8 h-8 text-orange-600 mx-auto mb-2" />
          <h3 className="font-semibold text-orange-900">Categories</h3>
          <p className="text-sm text-orange-700">Category structure</p>
        </button>
      </div>

      {/* Export Options */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Download className="w-5 h-5" />
          Export Content
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Include Content</h4>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={exportOptions.includeArticles}
                  onChange={(e) => setExportOptions(prev => ({ ...prev, includeArticles: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Articles & Content</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={exportOptions.includeMedia}
                  onChange={(e) => setExportOptions(prev => ({ ...prev, includeMedia: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Media Files</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={exportOptions.includeCategories}
                  onChange={(e) => setExportOptions(prev => ({ ...prev, includeCategories: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Categories</span>
              </label>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-3">Export Format</h4>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="format"
                  value="json"
                  checked={exportOptions.format === 'json'}
                  onChange={(e) => setExportOptions(prev => ({ ...prev, format: e.target.value as 'json' }))}
                  className="border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">JSON (structured data)</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="format"
                  value="markdown"
                  checked={exportOptions.format === 'markdown'}
                  onChange={(e) => setExportOptions(prev => ({ ...prev, format: e.target.value as 'markdown' }))}
                  className="border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Markdown (portable)</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="format"
                  value="zip"
                  checked={exportOptions.format === 'zip'}
                  onChange={(e) => setExportOptions(prev => ({ ...prev, format: e.target.value as 'zip' }))}
                  className="border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">ZIP Archive (complete)</span>
              </label>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={exportContent}
            disabled={isExporting || (!exportOptions.includeArticles && !exportOptions.includeMedia && !exportOptions.includeCategories)}
            className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            {isExporting ? 'Exporting...' : 'Export Content'}
          </button>
        </div>
      </div>

      {/* Backup History */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Backup History</h3>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-500 mt-2">Loading backups...</p>
          </div>
        ) : backups.length === 0 ? (
          <div className="text-center py-8">
            <Archive className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No backups found. Create your first backup above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Backup
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Size
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {backups.map((backup, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getBackupTypeIcon(backup.type)}
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{backup.filename}</div>
                          {backup.articleCount !== undefined && (
                            <div className="text-xs text-gray-500">
                              {backup.articleCount} articles
                              {backup.mediaCount !== undefined && `, ${backup.mediaCount} media files`}
                              {backup.categoryCount !== undefined && `, ${backup.categoryCount} categories`}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        backup.type === 'full' ? 'bg-blue-100 text-blue-800' :
                        backup.type === 'articles' ? 'bg-green-100 text-green-800' :
                        backup.type === 'media' ? 'bg-purple-100 text-purple-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {backup.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatFileSize(backup.size)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(backup.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => downloadBackup(backup.filename)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Download
                      </button>
                      <button
                        onClick={() => restoreBackup(backup.filename)}
                        className="text-green-600 hover:text-green-900"
                      >
                        Restore
                      </button>
                      <button
                        onClick={() => deleteBackup(backup.filename)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}