import { useQuery } from '@tanstack/react-query'
import { groupsAPI } from '../services/api'

function GroupMembersModal({ group, onClose, onRefetch }) {
  const { data: members, isLoading, refetch } = useQuery({
    queryKey: ['groupMembers', group.id],
    queryFn: () => groupsAPI.viewUsersInGroup({ group_id: group.id }),
  })

  const handleRemoveMember = async (email) => {
    if (!confirm(`Remove ${email} from group?`)) return

    try {
      await groupsAPI.removeMember({ group_id: group.id, email })
      refetch()
      onRefetch()
    } catch (error) {
      alert('Failed to remove member')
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
