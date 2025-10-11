import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Sidebar from '../components/Sidebar'
import UserList from '../components/UserList'
import { usersAPI } from '../services/api'

function UsersPage() {
  const [searchName, setSearchName] = useState('')
  const [searchEmail, setSearchEmail] = useState('')
  const [page, setPage] = useState(1)
  const limit = 10

  const { data: usersData, isLoading, refetch } = useQuery({
    queryKey: ['users', searchName, searchEmail, page],
    queryFn: () => usersAPI.viewAllUsers({
      name_filter: searchName,
      email_filter: searchEmail,
      page,
      limit,
    }),
  })

  return (
    <div className="flex h-screen bg-gpt-dark-main">
      <Sidebar currentPage="users" />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gpt-dark-light p-6 border-b border-gray-700">
          <h1 className="text-2xl font-bold text-white mb-4">User Management</h1>
          
          {/* Search */}
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Search by name..."
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="flex-1 px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white placeholder-gpt-gray focus:outline-none focus:border-blue-500"
            />
            <input
              type="text"
              placeholder="Search by email..."
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              className="flex-1 px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white placeholder-gpt-gray focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="text-white text-center">Loading...</div>
          ) : (
            <UserList
              users={usersData?.data || []}
              total={usersData?.total || 0}
              page={page}
              limit={limit}
              onPageChange={setPage}
              onRefetch={refetch}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default UsersPage
