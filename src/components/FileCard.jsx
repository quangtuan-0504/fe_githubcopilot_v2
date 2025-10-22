import { useState } from 'react'
import { documentsAPI } from '../services/api'

function FileCard({ file, onRefetch }) {
  const [showMenu, setShowMenu] = useState(false)

  const handleDelete = async () => {
    if (!confirm(`Delete file "${file.file_name}"?`)) return

    try {
      await documentsAPI.deleteFile({
        collection_id: file.collection_id,
        file_id: file.file_id
      })
      alert('File deleted successfully!')
      onRefetch()
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data?.detail || 'Failed to delete file')
    }
  }

  const handleDownload = async () => {
    try {
      const response = await documentsAPI.downloadFile(file.collection_id, file.file_id)
      
      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', file.file_name)
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data?.detail || 'Failed to download file')
    }
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'text-green-400'
      case 'pending':
        return 'text-yellow-400'
      case 'failed':
        return 'text-red-400'
      default:
        return 'text-gpt-gray'
    }
  }

  return (
    <div className="bg-gpt-dark-light rounded-lg p-6 border border-gray-700 hover:border-blue-500 transition-all">
      {/* Header with menu */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 pr-2">
          <h3 className="text-lg font-semibold text-white mb-1">
            {file.file_name}
          </h3>
          <span className={`text-sm ${getStatusColor(file.status)}`}>
            {file.status || 'Unknown'}
          </span>
        </div>
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setShowMenu(!showMenu)
            }}
            className="p-1 text-gpt-gray hover:text-white"
          >
            ⋮
          </button>

          {showMenu && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setShowMenu(false)}
              ></div>
              <div className="absolute right-0 top-8 bg-gpt-dark-sidebar border border-gray-600 rounded-lg shadow-lg py-1 min-w-[140px] z-20">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDownload()
                    setShowMenu(false)
                  }}
                  className="w-full px-4 py-2 text-left text-white hover:bg-gpt-dark-light text-sm"
                >
                  📥 Download
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete()
                    setShowMenu(false)
                  }}
                  className="w-full px-4 py-2 text-left text-red-400 hover:bg-gpt-dark-light text-sm"
                >
                  🗑️ Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Description */}
      {file.description && (
        <p className="text-gpt-gray text-sm mb-3 line-clamp-2">
          {file.description}
        </p>
      )}

      {/* File Info */}
      <div className="flex items-center gap-4 text-xs text-gpt-gray">
        <span>📄 {file.file_type?.toUpperCase() || 'Unknown'}</span>
        {file.created_at && (
          <span>📅 {file.created_at}</span>
        )}
      </div>

      {/* Process Result */}
      {file.process_result && (
        <p className="text-xs text-gpt-gray mt-2 italic">
          {file.process_result}
        </p>
      )}
    </div>
  )
}

export default FileCard
