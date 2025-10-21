'use client'

import { useState, useEffect } from 'react'
import NextImage from 'next/image'
import { Upload, Image, Trash2, Download, Search, Filter, Grid, List, Eye, FileText, Calendar, HardDrive, X, Plus } from 'lucide-react'

interface MediaFile {
  name: string
  path: string
  size: number
  type: string
  lastModified: Date
  usedIn: string[]
  dimensions?: { width: number; height: number }
}

interface MediaStats {
  totalFiles: number
  totalSize: number
  imageCount: number
  unusedFiles: number
}

export default function MediaManagement() {
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([])
  const [filteredFiles, setFilteredFiles] = useState<MediaFile[]>([])
  const [stats, setStats] = useState<MediaStats>({ totalFiles: 0, totalSize: 0, imageCount: 0, unusedFiles: 0 })
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'images' | 'unused'>('all')
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set())
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({})
  const [previewFile, setPreviewFile] = useState<MediaFile | null>(null)

  useEffect(() => {
    fetchMediaFiles()
  }, [])

  useEffect(() => {
    filterFiles()
  }, [mediaFiles, searchQuery, filterType])

  const fetchMediaFiles = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/media')
      const data = await response.json()
      
      if (data.success) {
        setMediaFiles(data.files)
        setStats(data.stats)
      }
    } catch (error) {
      console.error('Error fetching media files:', error)
      // Mock data for demonstration
      const mockFiles: MediaFile[] = [
        {
          name: 'algebra-intro.jpg',
          path: '/images/algebra-intro.jpg',
          size: 245760,
          type: 'image/jpeg',
          lastModified: new Date('2024-01-15'),
          usedIn: ['introduction-to-algebra.md'],
          dimensions: { width: 800, height: 600 }
        },
        {
          name: 'calculus-intro.jpg',
          path: '/images/calculus-intro.jpg',
          size: 312480,
          type: 'image/jpeg',
          lastModified: new Date('2024-01-20'),
          usedIn: ['calculus-introduction.md'],
          dimensions: { width: 1024, height: 768 }
        },
        {
          name: 'geometry-basics.jpg',
          path: '/images/geometry-basics.jpg',
          size: 189440,
          type: 'image/jpeg',
          lastModified: new Date('2024-01-25'),
          usedIn: ['geometry-basics.md'],
          dimensions: { width: 640, height: 480 }
        },
        {
          name: 'unused-diagram.png',
          path: '/images/unused-diagram.png',
          size: 156672,
          type: 'image/png',
          lastModified: new Date('2024-01-10'),
          usedIn: [],
          dimensions: { width: 500, height: 400 }
        },
        {
          name: 'default-article.svg',
          path: '/images/default-article.svg',
          size: 2048,
          type: 'image/svg+xml',
          lastModified: new Date('2024-01-30'),
          usedIn: ['Multiple articles as fallback'],
          dimensions: { width: 400, height: 300 }
        }
      ]
      
      setMediaFiles(mockFiles)
      setStats({
        totalFiles: mockFiles.length,
        totalSize: mockFiles.reduce((sum, file) => sum + file.size, 0),
        imageCount: mockFiles.filter(f => f.type.startsWith('image/')).length,
        unusedFiles: mockFiles.filter(f => f.usedIn.length === 0).length
      })
    } finally {
      setLoading(false)
    }
  }

  const filterFiles = () => {
    let filtered = mediaFiles

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(file => 
        file.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Type filter
    switch (filterType) {
      case 'images':
        filtered = filtered.filter(file => file.type.startsWith('image/'))
        break
      case 'unused':
        filtered = filtered.filter(file => file.usedIn.length === 0)
        break
    }

    setFilteredFiles(filtered)
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleFileUpload = async (files: FileList) => {
    const formData = new FormData()
    
    Array.from(files).forEach((file, index) => {
      formData.append(`file-${index}`, file)
      setUploadProgress(prev => ({ ...prev, [file.name]: 0 }))
    })

    try {
      const response = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        await fetchMediaFiles()
        setUploadProgress({})
        setShowUploadModal(false)
      }
    } catch (error) {
      console.error('Error uploading files:', error)
    }
  }

  const handleDeleteFiles = async (filePaths: string[]) => {
    const confirmed = window.confirm(`Are you sure you want to delete ${filePaths.length} file(s)?`)
    if (!confirmed) return

    try {
      const response = await fetch('/api/media/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ files: filePaths })
      })

      if (response.ok) {
        await fetchMediaFiles()
        setSelectedFiles(new Set())
      }
    } catch (error) {
      console.error('Error deleting files:', error)
    }
  }

  const handleSelectAll = () => {
    if (selectedFiles.size === filteredFiles.length) {
      setSelectedFiles(new Set())
    } else {
      setSelectedFiles(new Set(filteredFiles.map(file => file.path)))
    }
  }

  const handleSelectFile = (path: string) => {
    const newSelected = new Set(selectedFiles)
    if (newSelected.has(path)) {
      newSelected.delete(path)
    } else {
      newSelected.add(path)
    }
    setSelectedFiles(newSelected)
  }

  const downloadFile = (file: MediaFile) => {
    const link = document.createElement('a')
    link.href = file.path
    link.download = file.name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Media Management</h2>
          <p className="text-gray-600 dark:text-gray-400">Manage your images and media files</p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          <Plus className="w-4 h-4" />
          Upload Files
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Files</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalFiles}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
              <Image className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Images</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.imageCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
              <HardDrive className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Size</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatFileSize(stats.totalSize)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 dark:bg-red-900 rounded-lg">
              <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Unused Files</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.unusedFiles}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search files..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-700 dark:text-white text-sm"
              />
            </div>
            
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white text-sm"
            >
              <option value="all">All Files</option>
              <option value="images">Images Only</option>
              <option value="unused">Unused Files</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400' : 'text-gray-400'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400' : 'text-gray-400'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedFiles.size > 0 && (
          <div className="mt-4 flex items-center justify-between p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
            <span className="text-sm text-indigo-700 dark:text-indigo-300">
              {selectedFiles.size} file(s) selected
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleDeleteFiles(Array.from(selectedFiles))}
                className="flex items-center gap-2 px-3 py-2 text-sm bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded-md hover:bg-red-200 dark:hover:bg-red-800"
              >
                <Trash2 className="w-4 h-4" />
                Delete Selected
              </button>
            </div>
          </div>
        )}
      </div>

      {/* File Grid/List */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Files ({filteredFiles.length})
          </h3>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={selectedFiles.size === filteredFiles.length && filteredFiles.length > 0}
              onChange={handleSelectAll}
              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">Select All</span>
          </div>
        </div>

        {viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredFiles.map((file) => (
              <div
                key={file.path}
                className={`relative group border-2 rounded-lg overflow-hidden hover:shadow-md transition-all ${
                  selectedFiles.has(file.path) ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedFiles.has(file.path)}
                  onChange={() => handleSelectFile(file.path)}
                  className="absolute top-2 left-2 z-10 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                
                <div className="aspect-square bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                  {file.type.startsWith('image/') ? (
                    <NextImage
                      src={file.path}
                      alt={`صورة الوسائط: ${file.name}`}
                      width={200}
                      height={200}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.src = '/images/default-article.svg'
                      }}
                    />
                  ) : (
                    <FileText className="w-8 h-8 text-gray-400" />
                  )}
                </div>
                
                <div className="p-2">
                  <p className="text-xs font-medium text-gray-900 dark:text-white truncate" title={file.name}>
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatFileSize(file.size)}
                  </p>
                  {file.usedIn.length > 0 ? (
                    <p className="text-xs text-green-600 dark:text-green-400">
                      Used in {file.usedIn.length} article(s)
                    </p>
                  ) : (
                    <p className="text-xs text-red-600 dark:text-red-400">Unused</p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                  <button
                    onClick={() => setPreviewFile(file)}
                    className="p-1 bg-white dark:bg-gray-800 rounded shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700"
                    title="Preview"
                  >
                    <Eye className="w-3 h-3 text-gray-600 dark:text-gray-400" />
                  </button>
                  <button
                    onClick={() => downloadFile(file)}
                    className="p-1 bg-white dark:bg-gray-800 rounded shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700"
                    title="Download"
                  >
                    <Download className="w-3 h-3 text-gray-600 dark:text-gray-400" />
                  </button>
                  <button
                    onClick={() => handleDeleteFiles([file.path])}
                    className="p-1 bg-white dark:bg-gray-800 rounded shadow-sm hover:bg-red-50 dark:hover:bg-red-900/20"
                    title="Delete"
                  >
                    <Trash2 className="w-3 h-3 text-red-600 dark:text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredFiles.map((file) => (
              <div
                key={file.path}
                className={`flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 ${
                  selectedFiles.has(file.path) ? 'bg-indigo-50 dark:bg-indigo-900/20' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedFiles.has(file.path)}
                  onChange={() => handleSelectFile(file.path)}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                
                <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center flex-shrink-0">
                  {file.type.startsWith('image/') ? (
                    <NextImage
                      src={file.path}
                      alt={`صورة مصغرة: ${file.name}`}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover rounded"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.src = '/images/default-article.svg'
                      }}
                    />
                  ) : (
                    <FileText className="w-6 h-6 text-gray-400" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white truncate">{file.name}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <span>{formatFileSize(file.size)}</span>
                    <span>{file.lastModified.toLocaleDateString()}</span>
                    {file.dimensions && (
                      <span>{file.dimensions.width} × {file.dimensions.height}</span>
                    )}
                  </div>
                </div>
                
                <div className="text-sm">
                  {file.usedIn.length > 0 ? (
                    <span className="text-green-600 dark:text-green-400">
                      Used in {file.usedIn.length} article(s)
                    </span>
                  ) : (
                    <span className="text-red-600 dark:text-red-400">Unused</span>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewFile(file)}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    title="Preview"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => downloadFile(file)}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteFiles([file.path])}
                    className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredFiles.length === 0 && (
          <div className="text-center py-12">
            <Image className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No files found
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Upload Files</h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Drag and drop files here, or click to select
              </p>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Select Files
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{previewFile.name}</h3>
              <button
                onClick={() => setPreviewFile(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              {previewFile.type.startsWith('image/') && (
                <div className="text-center">
                  <NextImage
                    src={previewFile.path}
                    alt={`معاينة الصورة: ${previewFile.name}`}
                    width={600}
                    height={400}
                    className="max-w-full max-h-96 mx-auto rounded-lg"
                  />
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Size:</span>
                  <span className="ml-2 text-gray-600 dark:text-gray-400">{formatFileSize(previewFile.size)}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Type:</span>
                  <span className="ml-2 text-gray-600 dark:text-gray-400">{previewFile.type}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Modified:</span>
                  <span className="ml-2 text-gray-600 dark:text-gray-400">{previewFile.lastModified.toLocaleDateString()}</span>
                </div>
                {previewFile.dimensions && (
                  <div>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Dimensions:</span>
                    <span className="ml-2 text-gray-600 dark:text-gray-400">
                      {previewFile.dimensions.width} × {previewFile.dimensions.height}
                    </span>
                  </div>
                )}
              </div>
              
              <div>
                <span className="font-medium text-gray-700 dark:text-gray-300">Used in:</span>
                <div className="mt-2">
                  {previewFile.usedIn.length > 0 ? (
                    <ul className="list-disc list-inside text-gray-600 dark:text-gray-400">
                      {previewFile.usedIn.map((article, index) => (
                        <li key={index}>{article}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-red-600 dark:text-red-400">Not used in any articles</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}