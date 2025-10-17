import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import SearchChatModal from './SearchChatModal'
import UserMenu from './UserMenu'

function Sidebar({ chats = [], onNewChat, onSelectChat, onDeleteChat, onRenameChat, currentChatId, currentPage }) {
  const [showSearchModal, setShowSearchModal] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const { user } = useAuth()
  const navigate = useNavigate()

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now - date
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days} days ago`
    return date.toLocaleDateString()
  }

  // Group chats by date
  const groupedChats = chats.reduce((acc, chat) => {
    // console.log(chat.update_at)
    const date = formatDate(chat.update_at)
    if (!acc[date]) acc[date] = []
    acc[date].push(chat)
    return acc
  }, {})

  if (sidebarCollapsed) {
    return (
      <div className="w-16 bg-gpt-dark-sidebar flex flex-col items-center py-4 border-r border-gray-700">
        <button
          onClick={() => setSidebarCollapsed(false)}
          className="p-2 text-white hover:bg-gpt-dark-light rounded-lg mb-4"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    )
  }

  return (
    <div className="w-64 bg-gpt-dark-sidebar flex flex-col border-r border-gray-700">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <Link to="/" className="text-white font-semibold text-lg hover:text-blue-400">
            Home
          </Link>
          <button
            onClick={() => setSidebarCollapsed(true)}
            className="p-1 text-gpt-gray hover:text-white"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {currentPage === undefined && (
          <>
            <button
              onClick={onNewChat}
              className="w-full px-4 py-2 bg-gpt-dark-light hover:bg-gpt-dark-main text-white rounded-lg font-medium transition-colors mb-2"
            >
              + New Chat
            </button>
            <button
              onClick={() => setShowSearchModal(true)}
              className="w-full px-4 py-2 bg-gpt-dark-light hover:bg-gpt-dark-main text-gpt-gray rounded-lg transition-colors text-left"
            >
              🔍 Search chat
            </button>
          </>
        )}
      </div>

      {/* Chat History */}
      {currentPage === undefined && (
        <div className="flex-1 overflow-y-auto p-2">
          <div className="text-xs text-gpt-gray uppercase font-semibold mb-2 px-2">
            Chat History
          </div>
          {Object.entries(groupedChats).map(([date, dateChats]) => (
            <div key={date} className="mb-4">
              <div className="text-xs text-gpt-gray px-2 mb-1">{date}</div>
              {dateChats.map((chat) => (
                <ChatItem
                  key={chat.id}
                  chat={chat}
                  isActive={chat.id === currentChatId}
                  onSelect={() => onSelectChat(chat.id)}
                  onDelete={() => onDeleteChat(chat.id)}
                  onRename={(newTitle) => onRenameChat(chat.id, newTitle)}
                />
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Navigation */}
      <div className="p-4 border-t border-gray-700 space-y-2">
        <Link
          to="/collections"
          className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
            currentPage === 'collections' ? 'bg-gpt-dark-main text-white' : 'text-gpt-gray hover:bg-gpt-dark-light hover:text-white'
          }`}
        >
          <span className="mr-2">📚</span>
          Collections
        </Link>
        <Link
          to="/groups"
          className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
            currentPage === 'groups' ? 'bg-gpt-dark-main text-white' : 'text-gpt-gray hover:bg-gpt-dark-light hover:text-white'
          }`}
        >
          <span className="mr-2">👥</span>
          Groups
        </Link>
        {user?.system_role === 'admin' && (
          <Link
            to="/users"
            className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
              currentPage === 'users' ? 'bg-gpt-dark-main text-white' : 'text-gpt-gray hover:bg-gpt-dark-light hover:text-white'
            }`}
          >
            <span className="mr-2">⚙️</span>
            Manage Users
          </Link>
        )}
      </div>

      {/* User Menu */}
      <UserMenu />

      {/* Search Modal */}
      {showSearchModal && (
        <SearchChatModal
          onClose={() => setShowSearchModal(false)}
          onSelectChat={(chatId) => {
            onSelectChat(chatId)
            setShowSearchModal(false)
          }}
        />
      )}
    </div>
  )
}

function ChatItem({ chat, isActive, onSelect, onDelete, onRename }) {
  const [showMenu, setShowMenu] = useState(false)
  const [isRenaming, setIsRenaming] = useState(false)
  const [newTitle, setNewTitle] = useState(chat.title)

  const handleRename = () => {
    if (newTitle.trim() && newTitle !== chat.title) {
      onRename(newTitle)
    }
    setIsRenaming(false)
  }

  return (
    <div
      className={`group relative px-2 py-2 rounded-lg cursor-pointer transition-colors ${
        isActive ? 'bg-gpt-dark-main' : 'hover:bg-gpt-dark-light'
      }`}
    >
      {isRenaming ? (
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onBlur={handleRename}
          onKeyDown={(e) => e.key === 'Enter' && handleRename()}
          className="w-full px-2 py-1 bg-gpt-dark-main text-white text-sm rounded border border-blue-500 focus:outline-none"
          autoFocus
        />
      ) : (
        <>
          <div onClick={onSelect} className="flex-1 text-white text-sm truncate pr-6">
            {chat.title}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation()
              setShowMenu(!showMenu)
            }}
            className="absolute right-2 top-2 p-1 text-gpt-gray hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
          >
            ⋮
          </button>
          {showMenu && (
            <div className="absolute right-0 top-8 bg-gpt-dark-light border border-gray-600 rounded-lg shadow-lg z-10 py-1 min-w-[120px]">
              <button
                onClick={() => {
                  setIsRenaming(true)
                  setShowMenu(false)
                }}
                className="w-full px-4 py-2 text-left text-white hover:bg-gpt-dark-main text-sm"
              >
                Rename
              </button>
              <button
                onClick={() => {
                  onDelete()
                  setShowMenu(false)
                }}
                className="w-full px-4 py-2 text-left text-red-400 hover:bg-gpt-dark-main text-sm"
              >
                Delete
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default Sidebar
