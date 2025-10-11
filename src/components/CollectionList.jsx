import { useState } from 'react'
import CollectionCard from './CollectionCard'
import CollectionDetailsModal from './CollectionDetailsModal'
import ShareCollectionModal from './ShareCollectionModal'
import DocumentsModal from './DocumentsModal'

function CollectionList({ collections, activeTab, onRefetch }) {
  const [selectedCollection, setSelectedCollection] = useState(null)
  const [modalType, setModalType] = useState(null) // 'details', 'share', 'documents'

  const openModal = (collection, type) => {
    setSelectedCollection(collection)
    setModalType(type)
  }

  const closeModal = () => {
    setSelectedCollection(null)
    setModalType(null)
  }

  if (collections.length === 0) {
    return (
      <div className="text-center text-gpt-gray py-12">
        No collections found
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {collections.map((collection) => (
          <CollectionCard
            key={collection.collection_id}
            collection={collection}
            activeTab={activeTab}
            onShare={() => openModal(collection, 'share')}
            onDetails={() => openModal(collection, 'details')}
            onViewDocuments={() => openModal(collection, 'documents')}
            onRefetch={onRefetch}
          />
        ))}
      </div>

      {/* Modals */}
      {modalType === 'details' && selectedCollection && (
        <CollectionDetailsModal
          collection={selectedCollection}
          onClose={closeModal}
          onSuccess={() => {
            onRefetch()
            closeModal()
          }}
        />
      )}

      {modalType === 'share' && selectedCollection && (
        <ShareCollectionModal
          collection={selectedCollection}
          onClose={closeModal}
          onSuccess={() => {
            onRefetch()
            closeModal()
          }}
        />
      )}

      {modalType === 'documents' && selectedCollection && (
        <DocumentsModal
          collection={selectedCollection}
          onClose={closeModal}
        />
      )}
    </>
  )
}

export default CollectionList
