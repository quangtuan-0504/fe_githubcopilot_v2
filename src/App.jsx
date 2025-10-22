import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import HomePage from './pages/HomePage'
import AuthPage from './pages/AuthPage'
import ChatPage from './pages/ChatPage'
import CollectionsPage from './pages/CollectionsPage'
import CollectionFilesPage from './pages/CollectionFilesPage'
import GroupsPage from './pages/GroupsPage'
import UsersPage from './pages/UsersPage'

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/auth" />
}

function PublicRoute({ children }) {
  const { user } = useAuth()
  return !user ? children : <Navigate to="/chat" />
}

function AdminRoute({ children }) {
  const { user } = useAuth()
  return user && user.system_role === 'admin' ? children : <Navigate to="/chat" />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route
        path="/auth"
        element={
          <PublicRoute>
            <AuthPage />
          </PublicRoute>
        }
      />
      <Route
        path="/chat"
        element={
          <PrivateRoute>
            <ChatPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/collections"
        element={
          <PrivateRoute>
            <CollectionsPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/collections/:collectionId/files/:collectionName"
        element={
          <PrivateRoute>
            <CollectionFilesPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/groups"
        element={
          <PrivateRoute>
            <GroupsPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/users"
        element={
          <AdminRoute>
            <UsersPage />
          </AdminRoute>
        }
      />
    </Routes>
  )
}

export default App
