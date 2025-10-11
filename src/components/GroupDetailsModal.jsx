import { useState } from 'react'
import { groupsAPI } from '../services/api'

function GroupDetailsModal({ group, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    group_name: group.group_name,
    description: group.description || '',
    is_public: group.is_public || false,
    is_hidden: group.is_hidden || false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await groupsAPI.modifyGroup({
        group_id: group.id,
        ...formData,
      })
      onSuccess()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update group')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gpt-dark-light rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6 border-b border-gray-700 flex items-center justify-between">
          <h3 className="text-xl font-bold text-white">Group Details</h3>
          <button onClick={onClose} className="text-gpt-gray hover:text-white">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gpt-white mb-2">
              Group Name
            </label>
            <input
              type="text"
              value={formData.group_name}
              onChange={(e) =>
                setFormData({ ...formData, group_name: e.target.value })
              }
              className="w-full px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gpt-white mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={3}
              className="w-full px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-white cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_public}
                onChange={(e) =>
                  setFormData({ ...formData, is_public: e.target.checked })
                }
                className="w-4 h-4"
              />
              <span className="text-sm">Public</span>
            </label>

            <label className="flex items-center gap-2 text-white cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_hidden}
                onChange={(e) =>
                  setFormData({ ...formData, is_hidden: e.target.checked })
                }
                className="w-4 h-4"
              />
              <span className="text-sm">Hidden</span>
            </label>
          </div>

          <div className="text-sm text-gpt-gray space-y-1 pt-2 border-t border-gray-700">
            <div>Members: {group.num_member || 0}</div>
            <div>Created: {group.created_at}</div>
            <div>Updated: {group.updated_at}</div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gpt-dark-main hover:bg-gpt-dark-sidebar text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white rounded-lg transition-colors"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default GroupDetailsModal
