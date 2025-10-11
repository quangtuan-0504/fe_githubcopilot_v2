import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { collectionsAPI } from '../services/api'

function CollectionSelector({ onSelect, onClose }) {
  const [searchTerm, setSearchTerm] = useState('')

  const { data: collections, isLoading } = useQuery({
    queryKey: ['sharedCollections', searchTerm],
    queryFn: () => collectionsAPI.getSharedCollections({ collection_name: searchTerm }),
  })

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gpt-dark-light rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">Choose Collection</h3>
            <button
              onClick={onClose}
              className="text-gpt-gray hover:text-white"
            >
              ✕
            </button>
          </div>
          
          <input
            type="text"
            placeholder="Search collections..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white placeholder-gpt-gray focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Collections List */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="text-white text-center">Loading...</div>
          ) : collections?.data?.length === 0 ? (
            <div className="text-gpt-gray text-center">No collections found</div>
          ) : (
            <div className="space-y-2">
              {collections?.data?.map((collection) => (
                <button
                  key={collection.collection_id}
                  onClick={() => onSelect(collection)}
                  className="w-full p-4 bg-gpt-dark-main hover:bg-gpt-dark-sidebar rounded-lg text-left transition-colors border border-gray-700"
                >
                  <div className="font-semibold text-white">{collection.collection_name}</div>
                  {collection.description && (
                    <div className="text-sm text-gpt-gray mt-1">{collection.description}</div>
                  )}
                  <div className="text-xs text-gpt-gray mt-2">
                    {collection.document_count} documents
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CollectionSelector
