import { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  // MOCK USER - Bỏ qua đăng nhập để test
  const mockUser = {
    id: 1,
    username: 'test_user',
    email: 'test@example.com',
    full_name: 'Test User',
    system_role: 'user', // hoặc 'admin' nếu muốn test trang admin
    is_active: true
  }
  
  const [user, setUser] = useState(mockUser) // Đặt mock user thay vì null
  const [loading, setLoading] = useState(false) // Đặt false để bỏ qua loading

  useEffect(() => {
    // COMMENTED OUT - Bỏ qua kiểm tra đăng nhập
    // const token = localStorage.getItem('access_token')
    // const userData = localStorage.getItem('user')
    
    // if (token && userData) {
    //   setUser(JSON.parse(userData))
    // }
    // setLoading(false)
    
    // Tự động set mock user
    setUser(mockUser)
    setLoading(false)
  }, [])

  const login = async (username, password) => {
    const formData = new FormData()
    formData.append('username', username)
    formData.append('password', password)
    
    const response = await authAPI.login(formData)
    
    localStorage.setItem('access_token', response.access_token)
    localStorage.setItem('refresh_token', response.refresh_token)
    localStorage.setItem('user', JSON.stringify(response.user))
    
    setUser(response.user)
    return response
  }

  const register = async (data) => {
    const response = await authAPI.register(data)
    return response
  }

  const logout = async () => {
    try {
      await authAPI.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
      setUser(null)
    }
  }

  const updateProfile = async (data) => {
    const response = await authAPI.updateProfile(data)
    setUser(response.data)
    localStorage.setItem('user', JSON.stringify(response.data))
    return response
  }

  const value = {
    user,
    login,
    register,
    logout,
    updateProfile,
    loading,
  }

  if (loading) {
    return <div className="flex items-center justify-center h-screen bg-gpt-dark-main">
      <div className="text-white">Loading...</div>
    </div>
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
