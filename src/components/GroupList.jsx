import { useState } from 'react'
import GroupCard from './GroupCard'
import GroupDetailsModal from './GroupDetailsModal'
import GroupMembersModal from './GroupMembersModal'

function GroupList({ groups, activeTab, onRefetch }) {
  const [selectedGroup, setSelectedGroup] = useState(null)
  const [modalType, setModalType] = useState(null) // 'details', 'members'

  const openModal = (group, type) => {
    setSelectedGroup(group)
    setModalType(type)
  }

  const closeModal = () => {
    setSelectedGroup(null)
    setModalType(null)
  }

  if (groups.length === 0) {
    return (
      <div className="text-center text-gpt-gray py-12">
        No groups found
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groups.map((group) => (
          <GroupCard
            key={group.id}
            group={group}
            activeTab={activeTab}
            onDetails={() => openModal(group, 'details')}
            onViewMembers={() => openModal(group, 'members')}
            onRefetch={onRefetch}
          />
        ))}
      </div>

      {/* Modals */}
      {modalType === 'details' && selectedGroup && (
        <GroupDetailsModal
          group={selectedGroup}
          onClose={closeModal}
          onSuccess={() => {
            onRefetch()
            closeModal()
          }}
        />
      )}

      {modalType === 'members' && selectedGroup && (
        <GroupMembersModal
          group={selectedGroup}
          onClose={closeModal}
          onRefetch={onRefetch}
        />
      )}
    </>
  )
}

export default GroupList
