import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Sidebar from '../components/Sidebar'
import CollectionTabs from '../components/CollectionTabs'
import CollectionList from '../components/CollectionList'
import CreateCollectionModal from '../components/CreateCollectionModal'
import { collectionsAPI } from '../services/api'

function CollectionsPage() {
  const [activeTab, setActiveTab] = useState('your')
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)

  const getCollectionsQuery = () => {
    switch (activeTab) {
      case 'your':
        return collectionsAPI.getYourCollections({ collection_name: searchTerm })
      case 'shared':
        return collectionsAPI.getSharedCollections({ collection_name: searchTerm, roles: ['editor', 'viewer'] })
      case 'community':
        return collectionsAPI.getCommunityCollections({ search_name: searchTerm })
      case 'all':
        return collectionsAPI.viewAllCollections({ collection_name: searchTerm })
      default:
        return collectionsAPI.getYourCollections({ collection_name: searchTerm })
    }
  }

  const { data: collections, isLoading, refetch } = useQuery({
    queryKey: ['collections', activeTab, searchTerm],
    queryFn: getCollectionsQuery,
  })

  return (
    <div className="flex h-screen bg-gpt-dark-main">
      <Sidebar currentPage="collections" />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gpt-dark-light p-6 border-b border-gray-700">
          <h1 className="text-2xl font-bold text-white mb-4">Collections</h1>
          
          {/* Tabs */}
          <CollectionTabs activeTab={activeTab} setActiveTab={setActiveTab} />
          
          {/* Search and Create */}
          <div className="flex gap-4 mt-4">
            <input
              type="text"
              placeholder="Search by collection names..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white placeholder-gpt-gray focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              Create Collection
            </button>
          </div>
        </div>

        {/* Collections Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="text-white text-center">Loading...</div>
          ) : (
            <CollectionList
              collections={collections?.data || []}
              activeTab={activeTab}
              onRefetch={refetch}
            />
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateCollectionModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            refetch()
            setShowCreateModal(false)
          }}
        />
      )}
    </div>
  )
}

export default CollectionsPage
