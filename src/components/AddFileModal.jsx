import { useState } from 'react'
import { documentsAPI } from '../services/api'

function AddFileModal({ collectionId, onClose, onSuccess }) {
  const [selectedFile, setSelectedFile] = useState(null)
  const [fileName, setFileName] = useState('')
  const [description, setDescription] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
      // Set default file name from selected file
      if (!fileName) {
        setFileName(file.name)
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!selectedFile) {
      alert('Please select a file!')
      return
    }

    setIsLoading(true)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('collection_id', collectionId)
      
      if (fileName && fileName !== selectedFile.name) {
        formData.append('file_name', fileName)
      }
      
      if (description) {
        formData.append('description', description)
      }

      // Auto-detect file type from extension
      const fileExtension = selectedFile.name.split('.').pop().toLowerCase()
      formData.append('file_type', fileExtension)

      await documentsAPI.addDocument(formData)
      
      alert('File uploaded successfully!')
      onSuccess()
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data?.detail || 'Failed to upload file')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gpt-dark-light rounded-lg p-6 w-full max-w-md border border-gray-700">
        <h2 className="text-xl font-bold text-white mb-4">Add File to Collection</h2>

        <form onSubmit={handleSubmit}>
          {/* File Input */}
          <div className="mb-4">
            <label className="block text-white text-sm font-medium mb-2">
              Select File *
            </label>
            <input
              type="file"
              onChange={handleFileChange}
              className="w-full px-3 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 focus:outline-none focus:border-blue-500"
              accept=".pdf,.doc,.docx,.txt,.xlsx,.xls,.ppt,.pptx"
            />
            {selectedFile && (
              <p className="text-gpt-gray text-xs mt-1">
                Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
              </p>
            )}
          </div>

          {/* File Name */}
          <div className="mb-4">
            <label className="block text-white text-sm font-medium mb-2">
              File Name (optional)
            </label>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="Leave empty to use original name"
              className="w-full px-3 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white placeholder-gpt-gray focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Description */}
          <div className="mb-6">
            <label className="block text-white text-sm font-medium mb-2">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter file description..."
              rows={3}
              className="w-full px-3 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white placeholder-gpt-gray focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !selectedFile}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Uploading...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddFileModal
