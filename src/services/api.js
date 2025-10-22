import axios from 'axios'

const API_BASE_URL = 'http://127.0.0.1:8050/api/v1'

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle token refresh
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem('refresh_token')
        const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
          refresh_token: refreshToken,
        })

        const { access_token, refresh_token: newRefreshToken } = response.data

        localStorage.setItem('access_token', access_token)
        localStorage.setItem('refresh_token', newRefreshToken)

        originalRequest.headers.Authorization = `Bearer ${access_token}`
        return apiClient(originalRequest)
      } catch (refreshError) {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
        window.location.href = '/auth'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

// Auth APIs
export const authAPI = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (formData) => axios.post(`${API_BASE_URL}/auth/login`, formData, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  }).then(res => res.data),
  logout: () => apiClient.post('/auth/logout'),
  refreshToken: (refreshToken) => apiClient.post('/auth/refresh-token', { refresh_token: refreshToken }),
  resetPassword: (data) => apiClient.put('/auth/reset-password', data),
  getProfile: () => apiClient.get('/users/profile'),
  updateProfile: (data) => apiClient.put('/users/profile', data),
}

// Users APIs
export const usersAPI = {
  viewAllUsers: (data) => apiClient.post('/users/admin/view-all-users', data),
  grantRole: (data) => apiClient.post('/users/admin/grant-role', data),
  enableDisableUser: (data) => apiClient.put('/users/admin/enable-disable-user', data),
}

// Groups APIs
export const groupsAPI = {
  createGroup: (data) => apiClient.post('/groups/create-group', data),
  modifyGroup: (data) => apiClient.post('/groups/modify-group', data),
  getYourGroups: (data) => apiClient.post('/groups/get-list-group-you-created', data),
  getSharedGroups: (data) => apiClient.post('/groups/get-list-group-shared-you', data),
  getCommunityGroups: (data) => apiClient.post('/groups/get-list-group-community', data),
  viewAllGroups: (data) => apiClient.post('/groups/admin/view-all-groups', data),
  addMember: (data) => apiClient.post('/groups/add-member', data),
  joinGroup: (data) => apiClient.post('/groups/join-group', data),
  removeMember: (data) => apiClient.post('/groups/remove-member', data),
  viewUsersInGroup: (data) => apiClient.post('/groups/view-users-in-group', data),
  removeGroup: (data) => apiClient.post('/groups/remove-group', data),
}

// Collections APIs
export const collectionsAPI = {
  createCollection: (data) => apiClient.post('/collections/new-collection', data),
  modifyCollection: (data) => apiClient.post('/collections/modify-collection', data),
  getYourCollections: (data) => apiClient.post('/collections/get-list-collection-you-created', data),
  getSharedCollections: (data) => apiClient.post('/collections/get-list-collection-shared-you', data),
  getCommunityCollections: (data) => apiClient.post('/collections/get-list-collection-community', data),
  viewAllCollections: (data) => apiClient.post('/collections/admin/view-all-collections', data),
  shareWithUser: (data) => apiClient.post('/collections/share', data),
  shareWithGroup: (data) => apiClient.post('/collections/shares', data),
  receiveCollection: (data) => apiClient.post('/collections/receive-collection', data),
  ownerDeleteCollection: (data) => apiClient.post('/collections/owner-delete-collection', data),
}

// Documents APIs
export const documentsAPI = {
  addDocument: (formData) => apiClient.post('/documents/add-document', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getDocuments: (data) => apiClient.post('/documents/get-list-docs-collection', data),
  deleteFile: (data) => apiClient.post('/documents/delete-file', data),
  downloadFile: (collectionId, fileId) => {
    const formData = new FormData();
    formData.append('collection_id', collectionId);
    formData.append('file_id', fileId);
    return axios.post(`${API_BASE_URL}/documents/download-file`, 
      formData,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'multipart/form-data'
        },
        responseType: 'blob'
      }
    )
  },
}

// Chat APIs
export const chatAPI = {
  listChats: (search = '') => apiClient.get(`/chats/list-chats${search ? `?search=${search}` : ''}`),
  getChatHistory: (chatId) => apiClient.post(`/chats/chat-history/${chatId}`),
  deleteChat: (chatId) => apiClient.post(`/chats/delete-chat/${chatId}`),
  renameChat: (data) => apiClient.put('/chats/rename-chat', data),
}

export default apiClient
