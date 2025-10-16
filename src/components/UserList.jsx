import { useState } from 'react'
import { usersAPI } from '../services/api'

function UserList({ users, total, page, limit, onPageChange, onRefetch }) {
  const [editingUser, setEditingUser] = useState(null)
  const [selectedRole, setSelectedRole] = useState('')
  const [togglingUser, setTogglingUser] = useState(null)

  const totalPages = Math.ceil(total / limit)

  const handleGrantRole = async (userId) => {
    if (!selectedRole) {
      alert('Please select a role')
      return
    }

    try {
      await usersAPI.grantRole({
        user_id: userId,
        system_role: selectedRole,
      })
      alert('Role granted successfully!')
      onRefetch()
      setEditingUser(null)
      setSelectedRole('')
    } catch (error) {
      alert('Failed to grant role')
    }
  }

  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      setTogglingUser(userId)
      await usersAPI.enableDisableUser({
        user_id: userId,
        target_status: !currentStatus,
      })
      alert(`User ${currentStatus ? 'disabled' : 'enabled'} successfully!`)
      onRefetch()
    } catch (error) {
      alert('Failed to toggle user status')
    } finally {
      setTogglingUser(null)
    }
  }

  if (users.length === 0) {
    return (
      <div className="text-center text-gpt-gray py-12">
        No users found
      </div>
    )
  }

  return (
    <div>
      {/* Table */}
      <div className="bg-gpt-dark-light rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gpt-dark-sidebar">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gpt-gray uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gpt-gray uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gpt-gray uppercase tracking-wider">
                Username
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gpt-gray uppercase tracking-wider">
                Role
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gpt-gray uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gpt-gray uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gpt-dark-main transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                  {user.name || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                  {user.email}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                  {user.username || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {editingUser === user.id ? (
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      className="px-3 py-1 bg-gpt-dark-main border border-gray-600 rounded text-white text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="">Select role</option>
                      <option value="user">User</option>
                      <option value="creator">Creator</option>
                      <option value="admin">Admin</option>
                    </select>
                  ) : (
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        user.system_role === 'admin'
                          ? 'bg-red-600/20 text-red-400'
                          : user.system_role === 'creator'
                          ? 'bg-blue-600/20 text-blue-400'
                          : 'bg-green-600/20 text-green-400'
                      }`}
                    >
                      {user.system_role}
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      user.is_active
                        ? 'bg-green-600/20 text-green-400'
                        : 'bg-gray-600/20 text-gray-400'
                    }`}
                  >
                    {user.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {editingUser === user.id ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleGrantRole(user.id)}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-colors"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setEditingUser(null)
                          setSelectedRole('')
                        }}
                        className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white rounded text-sm transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingUser(user.id)
                          setSelectedRole(user.system_role)
                        }}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-colors"
                      >
                        Change Role
                      </button>
                      <button
                        onClick={() => handleToggleUserStatus(user.id, user.is_active)}
                        disabled={togglingUser === user.id}
                        className={`px-3 py-1 rounded text-sm transition-colors ${
                          user.is_active
                            ? 'bg-red-600 hover:bg-red-700 text-white'
                            : 'bg-green-600 hover:bg-green-700 text-white'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {togglingUser === user.id 
                          ? 'Processing...' 
                          : user.is_active 
                          ? 'Disable' 
                          : 'Enable'}
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6">
          <div className="text-sm text-gpt-gray">
            Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} users
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
              className="px-4 py-2 bg-gpt-dark-light hover:bg-gpt-dark-sidebar disabled:bg-gpt-dark-sidebar disabled:text-gpt-gray text-white rounded-lg transition-colors"
            >
              Previous
            </button>
            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => onPageChange(p)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    p === page
                      ? 'bg-blue-600 text-white'
                      : 'bg-gpt-dark-light hover:bg-gpt-dark-sidebar text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page === totalPages}
              className="px-4 py-2 bg-gpt-dark-light hover:bg-gpt-dark-sidebar disabled:bg-gpt-dark-sidebar disabled:text-gpt-gray text-white rounded-lg transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default UserList
