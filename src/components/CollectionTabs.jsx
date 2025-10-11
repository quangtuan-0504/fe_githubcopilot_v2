import { useAuth } from '../contexts/AuthContext'

function CollectionTabs({ activeTab, setActiveTab }) {
  const { user } = useAuth()

  return (
    <div className="flex gap-2">
      <button
        onClick={() => setActiveTab('your')}
        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
          activeTab === 'your'
            ? 'bg-blue-600 text-white'
            : 'bg-gpt-dark-main text-gpt-gray hover:text-white'
        }`}
      >
        Your Collections
      </button>
      <button
        onClick={() => setActiveTab('shared')}
        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
          activeTab === 'shared'
            ? 'bg-blue-600 text-white'
            : 'bg-gpt-dark-main text-gpt-gray hover:text-white'
        }`}
      >
        Shared You
      </button>
      <button
        onClick={() => setActiveTab('community')}
        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
          activeTab === 'community'
            ? 'bg-blue-600 text-white'
            : 'bg-gpt-dark-main text-gpt-gray hover:text-white'
        }`}
      >
        Community
      </button>
      {user?.system_role === 'admin' && (
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-gpt-dark-main text-gpt-gray hover:text-white'
          }`}
        >
          All
        </button>
      )}
    </div>
  )
}

export default CollectionTabs
