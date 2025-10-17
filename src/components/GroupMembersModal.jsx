import { useQuery } from '@tanstack/react-query'
import { groupsAPI } from '../services/api'
import { useState } from 'react'

function GroupMembersModal({ group, onClose, onRefetch }) {
  const [localError, setLocalError] = useState('')

  const {
    data: members,
    isLoading,
    isError,
    error,
    refetch
  } = useQuery({
    queryKey: ['groupMembers', group.id],
    queryFn: async () => {
      const res = await groupsAPI.viewUsersInGroup({ group_id: group.id })
      return res
    },
  })

  const handleRemoveMember = async (email) => {
    if (!confirm(`Remove ${email} from group?`)) return

    try {
      await groupsAPI.removeMember({ group_id: group.id, email })
      refetch()
      onRefetch()
    } catch (error) {
      alert(error.response?.data?.message || error.response?.data?.detail || 'Failed to remove member')
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gpt-dark-light rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] flex flex-col">
        <div className="p-6 border-b border-gray-700 flex items-center justify-between">
          <h3 className="text-xl font-bold text-white">{group.group_name} - Members</h3>
          <button onClick={onClose} className="text-gpt-gray hover:text-white">
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {/* lỗi từ query */}
          {isError && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded mb-4">
              {error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                'Failed to load members'}
            </div>
          )}

          {/* lỗi cục bộ khác */}
          {localError && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded mb-4">
              {localError}
            </div>
          )}

          {isLoading ? (
            <div className="text-white text-center">Loading...</div>
          ) : members?.data?.length === 0 ? (
            <div className="text-gpt-gray text-center">No members yet</div>
          ) : (
            <div className="space-y-2">
              {members?.data?.map((member, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 bg-gpt-dark-main rounded-lg border border-gray-700"
                >
                  <div>
                    <div className="font-semibold text-white">{member.name}</div>
                    <div className="text-sm text-gpt-gray">{member.email}</div>
                  </div>
                  <button
                    onClick={() => handleRemoveMember(member.email)}
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-sm transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default GroupMembersModal
