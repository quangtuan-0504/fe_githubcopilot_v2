import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { chatAPI } from '../services/api'

function SearchChatModal({ onClose, onSelectChat }) {
  const [searchTerm, setSearchTerm] = useState('')

  const { data: chats, isLoading } = useQuery({
    queryKey: ['searchChats', searchTerm],
    queryFn: () => chatAPI.listChats(searchTerm),
    enabled: searchTerm.length > 0,
  })

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gpt-dark-light rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">Search Chats</h3>
            <button
              onClick={onClose}
              className="text-gpt-gray hover:text-white"
            >
              ✕
            </button>
          </div>
          
          <input
            type="text"
            placeholder="Search by chat title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
            className="w-full px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white placeholder-gpt-gray focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-6">
          {searchTerm.length === 0 ? (
            <div className="text-gpt-gray text-center">Type to search...</div>
          ) : isLoading ? (
            <div className="text-white text-center">Searching...</div>
          ) : chats?.data?.length === 0 ? (
            <div className="text-gpt-gray text-center">No chats found</div>
          ) : (
            <div className="space-y-2">
              {chats?.data?.map((chat) => (
                <button
                  key={chat.id}
                  onClick={() => onSelectChat(chat.id)}
                  className="w-full p-4 bg-gpt-dark-main hover:bg-gpt-dark-sidebar rounded-lg text-left transition-colors border border-gray-700"
                >
                  <div className="font-semibold text-white">{chat.title}</div>
                  <div className="text-xs text-gpt-gray mt-1">{chat.update_at}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SearchChatModal
