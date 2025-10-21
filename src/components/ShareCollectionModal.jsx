import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { collectionsAPI, groupsAPI } from '../services/api'

function ShareCollectionModal({ collection, onClose, onSuccess }) {
  const [shareType, setShareType] = useState('user') // 'user' or 'group'
  const [email, setEmail] = useState('')
  const [selectedGroup, setSelectedGroup] = useState(null)
  const [role, setRole] = useState('viewer')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const { data: groups } = useQuery({
    queryKey: ['yourGroups'],
    queryFn: () => groupsAPI.getYourGroups({}),
    enabled: shareType === 'group',
  })

  const handleShare = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      let response // Nếu không khai báo biến response ở đây, thì bên ngoài if else sẽ không truy cập được biến này
      if (shareType === 'user') {
        response = await collectionsAPI.shareWithUser({
          collection_id: collection.collection_id,
          user_email: email,
          role,
        })
      } else {
        response = await collectionsAPI.shareWithGroup({
          collection_id: collection.collection_id,
          group_id: selectedGroup,
          role,
        })
      }
      
      // Hiển thị message từ response
      const message = response?.message || 'Collection shared successfully!'
      setSuccessMessage(message)
      
      // Tự động đóng modal sau 2 giây
      setTimeout(() => {
        onSuccess()
      }, 5000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to share collection')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gpt-dark-light rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6 border-b border-gray-700 flex items-center justify-between">
          <h3 className="text-xl font-bold text-white">Share Collection</h3>
          <button onClick={onClose} className="text-gpt-gray hover:text-white">
            ✕
          </button>
        </div>

        <form onSubmit={handleShare} className="p-6 space-y-4">
          {successMessage && (
            <div className="bg-green-500/10 border border-green-500 text-green-500 px-4 py-3 rounded flex items-center justify-between">
              <span>{successMessage}</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gpt-white mb-2">
              Collection
            </label>
            <input
              type="text"
              value={collection.collection_name}
              disabled
              className="w-full px-4 py-2 bg-gpt-dark-sidebar border border-gray-600 rounded-lg text-gpt-gray cursor-not-allowed"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShareType('user')}
              className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                shareType === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gpt-dark-main text-gpt-gray'
              }`}
            >
              Share with User
            </button>
            <button
              type="button"
              onClick={() => setShareType('group')}
              className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                shareType === 'group'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gpt-dark-main text-gpt-gray'
              }`}
            >
              Share with Group
            </button>
          </div>

          {shareType === 'user' ? (
            <div>
              <label className="block text-sm font-medium text-gpt-white mb-2">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gpt-white mb-2">
                Group
              </label>
              <select
                required
                value={selectedGroup || ''}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="w-full px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">Select a group</option>
                {groups?.data?.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.group_name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gpt-white mb-2">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value="viewer">Viewer</option>
              <option value="editor">Editor</option>
            </select>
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
              {loading ? 'Sharing...' : 'Share'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ShareCollectionModal
