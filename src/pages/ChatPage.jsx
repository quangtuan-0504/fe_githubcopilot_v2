import { useState, useRef, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import Sidebar from '../components/Sidebar'
import ChatArea from '../components/ChatArea'
import { chatAPI } from '../services/api'

function ChatPage() {
  const [chatId, setChatId] = useState(null)
  const [chatHistory, setChatHistory] = useState([])
  const [selectedCollection, setSelectedCollection] = useState(null)
  const [selectedFileNames, setSelectedFileNames] = useState([])
  const [selectedModel, setSelectedModel] = useState('aya-expanse-8b')
  const queryClient = useQueryClient()

  // Fetch user chats
  const { data: chats, refetch: refetchChats } = useQuery({
    queryKey: ['userChats'],
    queryFn: () => chatAPI.listChats(),
  })

  const handleNewChat = () => {
    setChatId(null)
    setChatHistory([])
    setSelectedCollection(null)
    setSelectedFileNames([])
  }

  const handleSelectChat = async (selectedChatId) => {
    try {
      const response = await chatAPI.getChatHistory(selectedChatId)
      setChatId(selectedChatId)
      // Handle new API format with message array
      const formattedHistory = (response.data.history || []).map(msg => {
        let content = msg.content
        
        // Parse content if it's a JSON string
        if (typeof content === 'string') {
          try {
            content = JSON.parse(content)
          } catch (e) {
            // If parsing fails, keep as string (legacy format)
            content = content
          }
        }
        
        return {
          role: msg.role,
          content: content
        }
      })
      setChatHistory(formattedHistory)
      
      // Reset collection and files khi chuyển chat (Vấn đề 1)
      // KHÔNG tự động restore collection, để user tự chọn (Vấn đề 3)
      setSelectedCollection(null)
      setSelectedFileNames([])
    } catch (error) {
      console.error('Error loading chat:', error)
    }
  }

  const handleDeleteChat = async (chatIdToDelete) => {
    try {
      await chatAPI.deleteChat(chatIdToDelete)
      if (chatId === chatIdToDelete) {
        handleNewChat()
      }
      refetchChats()
    } catch (error) {
      console.error('Error deleting chat:', error)
    }
  }

  const handleRenameChat = async (chatIdToRename, newTitle) => {
    try {
      await chatAPI.renameChat({ chat_id: chatIdToRename, new_title: newTitle })
      refetchChats()
    } catch (error) {
      console.error('Error renaming chat:', error)
    }
  }

  return (
    <div className="flex h-screen bg-gpt-dark-main">
      <Sidebar
        chats={chats?.data || []}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        onRenameChat={handleRenameChat}
        currentChatId={chatId}
      />
      <ChatArea
        chatId={chatId}
        setChatId={setChatId}
        chatHistory={chatHistory}
        setChatHistory={setChatHistory}
        selectedCollection={selectedCollection}
        setSelectedCollection={setSelectedCollection}
        selectedFileNames={selectedFileNames}
        setSelectedFileNames={setSelectedFileNames}
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
        onChatCreated={refetchChats}
      />
    </div>
  )
}

export default ChatPage
