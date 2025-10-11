import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import SettingsModal from './SettingsModal'

function UserMenu() {
  const [showMenu, setShowMenu] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    await logout()
  }

  return (
    <>
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="w-full flex items-center gap-3 px-4 py-2 bg-gpt-dark-light hover:bg-gpt-dark-main rounded-lg transition-colors"
        >
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
            {user?.name?.[0] || user?.email?.[0] || 'U'}
          </div>
          <div className="flex-1 text-left">
            <div className="text-white text-sm font-medium truncate">
              {user?.name || user?.email}
            </div>
            <div className="text-gpt-gray text-xs">{user?.system_role}</div>
          </div>
        </button>

        {showMenu && (
          <div className="mt-2 bg-gpt-dark-light border border-gray-600 rounded-lg shadow-lg py-1">
            <button
              onClick={() => {
                setShowSettings(true)
                setShowMenu(false)
              }}
              className="w-full px-4 py-2 text-left text-white hover:bg-gpt-dark-main text-sm"
            >
              ⚙️ Settings
            </button>
            <button
              onClick={handleLogout}
              className="w-full px-4 py-2 text-left text-red-400 hover:bg-gpt-dark-main text-sm"
            >
              🚪 Logout
            </button>
          </div>
        )}
      </div>

      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}
    </>
  )
}

export default UserMenu
