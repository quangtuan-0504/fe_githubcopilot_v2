import { useState } from 'react'
import { groupsAPI } from '../services/api'
import { data } from 'autoprefixer'

function GroupCard({ group, activeTab, onDetails, onViewMembers, onRefetch }) {
  const [showMenu, setShowMenu] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [email, setEmail] = useState('')

  const handleDelete = async () => {
    if (!confirm(`Delete group "${group.group_name}"?`)) return

    try {
      await groupsAPI.removeGroup({ group_id: group.id })
      onRefetch()
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data?.detail || 'Failed to delete group')
    }
  }

  const handleJoin = async () => {
    try {
      await groupsAPI.joinGroup({ group_id: group.id}) // Join public group
      alert('Joined group successfully!')
      onRefetch()
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data?.detail || 'Failed to join group')
    }
  }

  const handleAddMember = async () => {
    if (!email) return

    try {
      await groupsAPI.addMember({ group_id: group.id, email })
      setEmail('')
      setShowShareModal(false)
      alert('Member added successfully!')
      onRefetch()
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data?.detail || 'Failed to add member')
    }
  }

  return (
    <>
      <div
        className="bg-gpt-dark-light rounded-lg p-6 border border-gray-700 hover:border-blue-500 transition-all cursor-pointer"
        onClick={onViewMembers}
      >
        {/* Header with menu */}
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-white flex-1 pr-2">
            {group.group_name}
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
                        setShowShareModal(true)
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
                        handleJoin()
                        setShowMenu(false)
                      }}
                      className="w-full px-4 py-2 text-left text-green-400 hover:bg-gpt-dark-light text-sm"
                    >
                      Join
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
        {group.description && (
          <p className="text-gpt-gray text-sm mb-4 line-clamp-2">
            {group.description}
          </p>
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 text-xs text-gpt-gray">
          <span>👥 {group.num_member || 0} members</span>
          {group.is_public && <span className="text-green-400">Public</span>}
        </div>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setShowShareModal(false)}
        >
          <div
            className="bg-gpt-dark-light rounded-lg shadow-xl max-w-md w-full mx-4 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-white mb-4">Add Member</h3>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white mb-4 focus:outline-none focus:border-blue-500"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowShareModal(false)}
                className="flex-1 px-4 py-2 bg-gpt-dark-main hover:bg-gpt-dark-sidebar text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddMember}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Add Member
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default GroupCard
