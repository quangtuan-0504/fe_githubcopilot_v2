import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Sidebar from '../components/Sidebar'
import GroupTabs from '../components/GroupTabs'
import GroupList from '../components/GroupList'
import CreateGroupModal from '../components/CreateGroupModal'
import { groupsAPI } from '../services/api'

function GroupsPage() {
  const [activeTab, setActiveTab] = useState('your')
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)

  const getGroupsQuery = () => {
    switch (activeTab) {
      case 'your':
        return groupsAPI.getYourGroups({ group_name: searchTerm })
      case 'shared':
        return groupsAPI.getSharedGroups({ group_name: searchTerm })
      case 'community':
        return groupsAPI.getCommunityGroups({ group_name: searchTerm })
      case 'all':
        return groupsAPI.viewAllGroups({ group_name_filter: searchTerm })
      default:
        return groupsAPI.getYourGroups({ group_name: searchTerm })
    }
  }

  const { data: groups, isLoading, refetch } = useQuery({
    queryKey: ['groups', activeTab, searchTerm],
    queryFn: getGroupsQuery,
  })

  return (
    <div className="flex h-screen bg-gpt-dark-main">
      <Sidebar currentPage="groups" />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gpt-dark-light p-6 border-b border-gray-700">
          <h1 className="text-2xl font-bold text-white mb-4">Groups</h1>
          
          {/* Tabs */}
          <GroupTabs activeTab={activeTab} setActiveTab={setActiveTab} />
          
          {/* Search and Create */}
          <div className="flex gap-4 mt-4">
            <input
              type="text"
              placeholder="Search by group names..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white placeholder-gpt-gray focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              Create Group
            </button>
          </div>
        </div>

        {/* Groups Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="text-white text-center">Loading...</div>
          ) : (
            <GroupList
              groups={groups?.data || []}
              activeTab={activeTab}
              onRefetch={refetch}
            />
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateGroupModal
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

export default GroupsPage
