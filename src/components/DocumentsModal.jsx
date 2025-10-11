import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { documentsAPI } from '../services/api'

function DocumentsModal({ collection, onClose }) {
  const [uploading, setUploading] = useState(false)

  const { data: documents, isLoading, refetch } = useQuery({
    queryKey: ['documents', collection.collection_id],
    queryFn: () => documentsAPI.getDocuments({ collection_id: collection.collection_id }),
  })

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('collection_id', collection.collection_id)

      await documentsAPI.addDocument(formData)
      refetch()
      alert('File uploaded successfully!')
    } catch (error) {
      alert('Failed to upload file')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleDelete = async (fileId) => {
    if (!confirm('Delete this file?')) return

    try {
      await documentsAPI.deleteFile({
        collection_id: collection.collection_id,
        file_id: fileId,
      })
      refetch()
    } catch (error) {
      alert('Failed to delete file')
    }
  }

  const handleDownload = async (fileId, fileName) => {
    try {
      const response = await documentsAPI.downloadFile(collection.collection_id, fileId)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', fileName)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (error) {
      alert('Failed to download file')
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gpt-dark-light rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[80vh] flex flex-col">
        <div className="p-6 border-b border-gray-700 flex items-center justify-between">
          <h3 className="text-xl font-bold text-white">{collection.collection_name} - Documents</h3>
          <button onClick={onClose} className="text-gpt-gray hover:text-white">
            ✕
          </button>
        </div>

        <div className="p-6 border-b border-gray-700">
          <label className="inline-block px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer transition-colors">
            {uploading ? 'Uploading...' : '+ Add File'}
            <input
              type="file"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
              accept=".pdf,.doc,.docx,.txt"
            />
          </label>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="text-white text-center">Loading...</div>
          ) : documents?.data?.length === 0 ? (
            <div className="text-gpt-gray text-center">No documents yet</div>
          ) : (
            <div className="space-y-2">
              {documents?.data?.map((doc) => (
                <div
                  key={doc.file_id}
                  className="flex items-center justify-between p-4 bg-gpt-dark-main rounded-lg border border-gray-700"
                >
                  <div className="flex-1">
                    <div className="font-semibold text-white">{doc.file_name}</div>
                    <div className="text-sm text-gpt-gray">
                      Type: {doc.file_type} | Status: {doc.status} | {doc.created_at}
                    </div>
                    {doc.process_result && (
                      <div className="text-xs text-yellow-400 mt-1">{doc.process_result}</div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDownload(doc.file_id, doc.file_name)}
                      className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm transition-colors"
                    >
                      Download
                    </button>
                    <button
                      onClick={() => handleDelete(doc.file_id)}
                      className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DocumentsModal
