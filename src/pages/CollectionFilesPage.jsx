import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import Sidebar from '../components/Sidebar'
import FileCard from '../components/FileCard'
import AddFileModal from '../components/AddFileModal'
import { documentsAPI } from '../services/api'

function CollectionFilesPage() {
  const { collectionId, collectionName } = useParams()
  const navigate = useNavigate()
  const [searchFileName, setSearchFileName] = useState('')
  const [createdAfter, setCreatedAfter] = useState('')
  const [createdBefore, setCreatedBefore] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)

  const { data: filesData, isLoading, refetch } = useQuery({
    queryKey: ['collection-files', collectionId, searchFileName, createdAfter, createdBefore],
    queryFn: () => {
      const params = {
        collection_id: collectionId,
      }
      
      if (searchFileName) {
        params.file_name = searchFileName
      }
      
      if (createdAfter) {
        // Convert date to ISO format
        params.created_after = new Date(createdAfter).toISOString()
      }
      
      if (createdBefore) {
        // Convert date to ISO format and set to end of day
        const date = new Date(createdBefore)
        date.setHours(23, 59, 59, 999)
        params.created_before = date.toISOString()
      }
      
      return documentsAPI.getDocuments(params)
    },
  })

  const files = filesData?.data || []
  const total = filesData?.total || 0

  return (
    <div className="flex h-screen bg-gpt-dark-main">
      <Sidebar currentPage="collections" />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gpt-dark-light p-6 border-b border-gray-700">
          {/* Back button and Collection Name */}
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={() => navigate('/collections')}
              className="text-gpt-gray hover:text-white transition-colors"
            >
              ← Back
            </button>
            <h1 className="text-2xl font-bold text-white">
              {decodeURIComponent(collectionName || 'Collection')}
            </h1>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-wrap gap-4 items-end">
            {/* File Name Search */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-white text-sm font-medium mb-2">
                File Name
              </label>
              <input
                type="text"
                placeholder="Search by file name..."
                value={searchFileName}
                onChange={(e) => setSearchFileName(e.target.value)}
                className="w-full px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white placeholder-gpt-gray focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Date From */}
            <div className="w-48">
              <label className="block text-white text-sm font-medium mb-2">
                From Date
              </label>
              <input
                type="date"
                value={createdAfter}
                onChange={(e) => setCreatedAfter(e.target.value)}
                className="w-full px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Date To */}
            <div className="w-48">
              <label className="block text-white text-sm font-medium mb-2">
                To Date
              </label>
              <input
                type="date"
                value={createdBefore}
                onChange={(e) => setCreatedBefore(e.target.value)}
                className="w-full px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Add File Button */}
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              Add File
            </button>
          </div>

          {/* Results count */}
          <p className="text-gpt-gray text-sm mt-3">
            {total} file{total !== 1 ? 's' : ''} found
          </p>
        </div>

        {/* Files Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="text-white text-center">Loading...</div>
          ) : files.length === 0 ? (
            <div className="text-center text-gpt-gray py-12">
              No files found in this collection
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {files.map((file) => (
                <FileCard
                  key={file.file_id}
                  file={file}
                  onRefetch={refetch}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add File Modal */}
      {showAddModal && (
        <AddFileModal
          collectionId={collectionId}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            refetch()
            setShowAddModal(false)
          }}
        />
      )}
    </div>
  )
}

export default CollectionFilesPage
