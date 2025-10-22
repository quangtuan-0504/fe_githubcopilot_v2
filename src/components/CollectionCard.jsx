import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { collectionsAPI } from '../services/api'

function CollectionCard({ collection, activeTab, onShare, onDetails, onViewDocuments, onRefetch }) {
  const navigate = useNavigate()
  const [showMenu, setShowMenu] = useState(false)

  const handleDelete = async () => {
    if (!confirm(`Delete collection "${collection.collection_name}"?`)) return

    try {
      await collectionsAPI.ownerDeleteCollection({ collection_id: collection.collection_id })
      onRefetch()
    } catch (error) {
      alert('Failed to delete collection')
    }
  }

  const handleGet = async () => {
    try {
      let response
      response = await collectionsAPI.receiveCollection({
        collection_id: collection.collection_id,
      })
      alert( response?.message || 'Collection added to your collections!')
      onRefetch()
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data?.detail || 'Failed to get collection')
    }
  }

  const handleViewFiles = () => {
    navigate(`/collections/${collection.collection_id}/files/${encodeURIComponent(collection.collection_name)}`)
  }

  return (
    <div
      className="bg-gpt-dark-light rounded-lg p-6 border border-gray-700 hover:border-blue-500 transition-all cursor-pointer"
      onClick={handleViewFiles}
    >
      {/* Header with menu */}
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-lg font-semibold text-white flex-1 pr-2">
          {collection.collection_name}
        </h3>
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
            <div className="absolute right-0 top-8 bg-gpt-dark-sidebar border border-gray-600 rounded-lg shadow-lg py-1 min-w-[120px] z-10">
              {(activeTab === 'your' || activeTab === 'shared') && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onShare()
                      setShowMenu(false)
                    }}
                    className="w-full px-4 py-2 text-left text-white hover:bg-gpt-dark-light text-sm"
                  >
                    Share
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onDetails()
                      setShowMenu(false)
                    }}
                    className="w-full px-4 py-2 text-left text-white hover:bg-gpt-dark-light text-sm"
                  >
                    Details
                  </button>
                  {activeTab === 'your' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete()
                        setShowMenu(false)
                      }}
                      className="w-full px-4 py-2 text-left text-red-400 hover:bg-gpt-dark-light text-sm"
                    >
                      Remove
                    </button>
                  )}
                </>
              )}

              {activeTab === 'community' && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onDetails()
                      setShowMenu(false)
                    }}
                    className="w-full px-4 py-2 text-left text-white hover:bg-gpt-dark-light text-sm"
                  >
                    Details
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleGet()
                      setShowMenu(false)
                    }}
                    className="w-full px-4 py-2 text-left text-green-400 hover:bg-gpt-dark-light text-sm"
                  >
                    Get
                  </button>
                </>
              )}

              {activeTab === 'all' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDetails()
                    setShowMenu(false)
                  }}
                  className="w-full px-4 py-2 text-left text-white hover:bg-gpt-dark-light text-sm"
                >
                  Details
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      {collection.description && (
        <p className="text-gpt-gray text-sm mb-4 line-clamp-2">
          {collection.description}
        </p>
      )}

      {/* Stats */}
      <div className="flex items-center gap-4 text-xs text-gpt-gray">
        <span>📄 {collection.document_count || 0} docs</span>
        {collection.tags && collection.tags.length > 0 && (
          <span>🏷️ {collection.tags.length} tags</span>
        )}
      </div>

      {/* Tags */}
      {collection.tags && collection.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {collection.tags.slice(0, 3).map((tag, idx) => (
            <span
              key={idx}
              className="px-2 py-1 bg-blue-600/20 text-blue-400 text-xs rounded"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export default CollectionCard
