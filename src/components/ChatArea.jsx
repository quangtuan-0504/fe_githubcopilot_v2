import { useState, useRef, useEffect } from 'react'
import { flushSync } from 'react-dom'
import { useQueryClient } from '@tanstack/react-query'
import CollectionSelector from './CollectionSelector'
import ModelSelector from './ModelSelector'
import MessageList from './MessageList'


function ChatArea({
  chatId,
  setChatId,
  chatHistory,
  setChatHistory,
  selectedCollection,
  setSelectedCollection,
  selectedFileNames,
  setSelectedFileNames,
  selectedModel,
  setSelectedModel,
  onChatCreated,
}) {
  const [inputText, setInputText] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const [answer, setAnswer] = useState('')
  const [showPlusMenu, setShowPlusMenu] = useState(false)
  const [showCollectionModal, setShowCollectionModal] = useState(false)
  const [availableFiles, setAvailableFiles] = useState([]) // Danh sách file từ source
  const [showFileSelector, setShowFileSelector] = useState(false)
  const [selectedImages, setSelectedImages] = useState([]) // Array of base64 images
  const formRef = useRef(null)
  const fileInputRef = useRef(null)
  const queryClient = useQueryClient()

  // Kiểm tra chatHistory để lấy danh sách file từ source khi nhận câu trả lời mới
  useEffect(() => {
    // Tìm message cuối cùng từ assistant có chứa source
    const lastAssistantMessage = [...chatHistory]
      .reverse()
      .find(msg => {
        if (msg.role !== 'assistant') return false
        // Handle new format: content.message is array, find source in content
        if (msg.content?.source) return true
        return false
      })
    
    if (lastAssistantMessage?.content?.source && lastAssistantMessage.content.source.length > 0) {
      // Chỉ update availableFiles khi collection hiện tại khớp với collection trong message
      // Điều này xảy ra khi nhận câu trả lời mới
      const isMatchingCollection = selectedCollection?.collection_id === lastAssistantMessage.content.collection_id
      
      if (isMatchingCollection) {
        setAvailableFiles(lastAssistantMessage.content.source)
        // Tự động chọn tất cả files khi nhận câu trả lời mới
        if (selectedFileNames.length === 0) {
          setSelectedFileNames(lastAssistantMessage.content.source.map(f => f.file_id))
        }
      }
    }
  }, [chatHistory])
  
  // Khi user chọn collection từ modal, kiểm tra xem có khớp với collection_id trong lượt cuối không
  // Nếu khớp thì restore files từ lượt cuối đó (Vấn đề 2 & 3)
  useEffect(() => {
    if (!selectedCollection) {
      // Khi bỏ chọn collection, CHỈ reset selectedFileNames
      // KHÔNG reset availableFiles để giữ lại files từ câu trả lời cuối (Vấn đề 2)
      setSelectedFileNames([])
      return
    }
    
    // Tìm message cuối cùng từ assistant có chứa source
    const lastAssistantMessage = [...chatHistory]
      .reverse()
      .find(msg => msg.role === 'assistant' && msg.content?.source)
    
    // Kiểm tra xem collection được chọn có trùng với collection trong lượt cuối không
    if (lastAssistantMessage?.content?.collection_id === selectedCollection.collection_id) {
      // Trùng khớp! Restore files từ source của lượt cuối (Vấn đề 2 & 3)
      if (lastAssistantMessage.content.source && lastAssistantMessage.content.source.length > 0) {
        setAvailableFiles(lastAssistantMessage.content.source)
        // Tự động chọn tất cả files từ lượt cuối
        setSelectedFileNames(lastAssistantMessage.content.source.map(f => f.file_id))
      }
    } else {
      // Không trùng khớp, reset files (chọn collection khác)
      setAvailableFiles([])
      setSelectedFileNames([])
    }
  }, [selectedCollection])

  const handleSend = async () => {
    const text = inputText.trim()
    if (!text || isThinking) return

    const isInitial = !chatId

    // Build message content in new format
    const messageContent = {
      message: [
        { type: 'text', text: text }
      ]
    }

    // Add images to message content
    if (selectedImages.length > 0) {
      selectedImages.forEach(imgBase64 => {
        messageContent.message.push({
          type: 'image_url',
          image_url: imgBase64
        })
      })
    }

    // Add user message
    setChatHistory((prev) => [
      ...prev,
      { role: 'user', content: messageContent },
    ])
    setInputText('')
    setSelectedImages([]) // Clear selected images after sending
    setIsThinking(true)
    setAnswer('') // Reset answer before starting new stream

    try {
      // Lấy token từ localStorage hoặc state management
      const token = localStorage.getItem('access_token') // Hoặc từ context/redux
      const WS_URL = `ws://127.0.0.1:8050/api/v1/chats/chat-stream?token=${encodeURIComponent(token)}`
      const ws = new WebSocket(WS_URL)
      
      // Initialize variables for this WebSocket session
      let accumulatedText = ''
      let res_completed = {}
      let isEnded = false
      let hasError = false

      ws.onopen = () => {
        console.log('WebSocket connected')
        ws.send(
          JSON.stringify({
            question: text,
            chatId,
            collectionId: selectedCollection?.collection_id,
            fileIds: selectedFileNames,
            modelName: selectedModel,
            images: selectedImages, // Add images array to request
          })
        )
      }

      ws.onmessage = (event) => {
        const message = JSON.parse(event.data) // message: {type: 'answer_chunk' | 'source' | 'source_images' | 'end_chunk' | 'chat_id' | 'error', data: string | array}
        console.log('WebSocket message received:', message)
        
        if (message.type === 'answer_chunk') {
          accumulatedText += message.data
          console.log('Accumulated text:', accumulatedText)
          // Force update state to trigger re-render for streaming effect
          // Use flushSync to force immediate re-render (disable automatic batching)
          flushSync(() => {
            setAnswer(prev => {
              const newAnswer = prev + message.data
              console.log('Setting answer to:', newAnswer)
              return newAnswer
            })
          })
        } else if (message.type === 'source') {
          // Build response in new format
          res_completed['message'] = [{ type: 'text', text: accumulatedText }]
          res_completed['source'] = message.data || []
          // Lưu collection_id vào response (Vấn đề 3)
          if (selectedCollection?.collection_id) {
            res_completed['collection_id'] = selectedCollection.collection_id
          }
          // Cập nhật danh sách file có sẵn từ source
          if (message.data && message.data.length > 0) {
            setAvailableFiles(message.data)
          }
        } else if (message.type === 'source_images') {
          // Ảnh base64 của các chunk nguồn (đến sau 'source', trước 'end_chunk')
          if (Array.isArray(message.data) && message.data.length > 0) {
            res_completed['source_images'] = message.data
          }
        } else if (message.type === 'error') {
          // Chỉ hiển thị lỗi đầu tiên của phiên WebSocket
          if (hasError) return
          hasError = true
          const errorContent = { error: message.data || 'Đã xảy ra lỗi' }
          // Lỗi giữa chừng: giữ lại phần câu trả lời đã stream được
          if (!isEnded && accumulatedText) {
            errorContent['message'] = [{ type: 'text', text: accumulatedText }]
          }
          setChatHistory((prev) => [
            ...prev,
            { role: 'assistant', content: errorContent },
          ])
          setIsThinking(false)
          setAnswer('')
        } else if (message.type === 'end_chunk') {
          isEnded = true
          // Ensure we have the complete message before adding to history
          if (!res_completed['message']) {
            res_completed['message'] = [{ type: 'text', text: accumulatedText }]
          }
          if (!res_completed['source']) {
            res_completed['source'] = []
          }
          
          setChatHistory((prev) => [
            ...prev,
            { role: 'assistant', content: { ...res_completed } },
          ])
          setIsThinking(false)
          setAnswer('')
          formRef.current?.reset()
        } else if (message.type === 'chat_id') {
          setChatId(message.data)
          if (isInitial) {
            onChatCreated()
          }
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        setIsThinking(false)
      }

      ws.onclose = () => {
        setIsThinking(false)
      }
    } catch (err) {
      console.error('Chat error:', err)
      setIsThinking(false)
    }
  }

  // Toggle file selection
  const toggleFileSelection = (fileId) => {
    setSelectedFileNames((prev) => {
      if (prev.includes(fileId)) {
        return prev.filter(id => id !== fileId)
      } else {
        return [...prev, fileId]
      }
    })
  }

  // Select all files
  const selectAllFiles = () => {
    setSelectedFileNames(availableFiles.map(f => f.file_id))
  }

  // Deselect all files
  const deselectAllFiles = () => {
    setSelectedFileNames([])
  }

  // Handle image selection
  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return

    // Convert images to base64
    Promise.all(
      files.map(file => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.onerror = reject
          reader.readAsDataURL(file)
        })
      })
    ).then(base64Images => {
      setSelectedImages(prev => [...prev, ...base64Images])
    }).catch(error => {
      console.error('Error reading images:', error)
    })
  }

  // Remove image
  const removeImage = (index) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Model Selector */}
      <div className="bg-gpt-dark-light p-4 border-b border-gray-700">
        <ModelSelector selectedModel={selectedModel} setSelectedModel={setSelectedModel} />
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto">
        {chatHistory.length === 0 && !isThinking ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center text-gpt-gray">
              <h2 className="text-4xl mb-4">💬</h2>
              <p className="text-xl">Bắt đầu cuộc trò chuyện mới</p>
            </div>
          </div>
        ) : (
          <MessageList messages={chatHistory} streamingAnswer={answer} isThinking={isThinking} />
        )}
      </div>

      {/* Input Area */}
      <div className="bg-gpt-dark-light p-4 border-t border-gray-700">
        <form
          ref={formRef}
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="max-w-4xl mx-auto"
        >
          {/* Selected Collection Badge */}
          {selectedCollection && (
            <div className="mb-2 flex items-center gap-2">
              <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm flex items-center gap-2">
                <span>{selectedCollection.collection_name}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCollection(null)
                    setSelectedFileNames([])
                    // Không reset availableFiles để giữ lại files từ câu trả lời cuối (Vấn đề 2)
                    // setAvailableFiles([])
                  }}
                  className="hover:text-gray-300"
                >
                  ✕
                </button>
              </div>
              
              {/* File Selector Button */}
              {availableFiles.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowFileSelector(true)}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded-full text-sm flex items-center gap-2 transition-colors"
                >
                  📄 Files ({selectedFileNames.length}/{availableFiles.length})
                </button>
              )}
            </div>
          )}

          {/* Selected Images Preview */}
          {selectedImages.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {selectedImages.map((imgBase64, index) => (
                <div key={index} className="relative group">
                  <img 
                    src={imgBase64} 
                    alt={`Selected ${index + 1}`}
                    className="h-20 w-20 object-cover rounded-lg border-2 border-gray-600"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-end gap-2 bg-gpt-dark-main rounded-lg p-2">
            {/* Plus button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowPlusMenu(!showPlusMenu)}
                className="p-2 text-gpt-gray hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
              
              {showPlusMenu && (
                <div className="absolute bottom-full left-0 mb-2 bg-gpt-dark-light border border-gray-600 rounded-lg shadow-lg py-1 min-w-[180px]">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPlusMenu(false)
                      setShowCollectionModal(true)
                    }}
                    className="w-full px-4 py-2 text-left text-white hover:bg-gpt-dark-main text-sm"
                  >
                    📚 Choose collection
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPlusMenu(false)
                      fileInputRef.current?.click()
                    }}
                    className="w-full px-4 py-2 text-left text-white hover:bg-gpt-dark-main text-sm"
                  >
                    🖼️ Add images
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPlusMenu(false)
                      // TODO: Implement web search functionality
                    }}
                    className="w-full px-4 py-2 text-left text-white hover:bg-gpt-dark-main text-sm"
                  >
                    🌐 Web search
                  </button>
                </div>
              )}
            </div>

            {/* Text input */}
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              placeholder="Nhập tin nhắn..."
              disabled={isThinking}
              className="flex-1 bg-transparent text-white placeholder-gpt-gray focus:outline-none resize-none max-h-32"
              rows={1}
            />

            {/* Send button */}
            <button
              type="submit"
              disabled={!inputText.trim() || isThinking}
              className="p-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            </button>
          </div>
        </form>
      </div>

      {/* Collection Selector Modal */}
      {showCollectionModal && (
        <CollectionSelector
          onSelect={(collection) => {
            setSelectedCollection(collection)
            setShowCollectionModal(false)
          }}
          onClose={() => setShowCollectionModal(false)}
        />
      )}

      {/* Hidden file input for image selection */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleImageSelect}
        className="hidden"
      />

      {/* File Selector Modal */}
      {showFileSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gpt-dark-light rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">Select Files</h3>
                <button
                  onClick={() => setShowFileSelector(false)}
                  className="text-gpt-gray hover:text-white"
                >
                  ✕
                </button>
              </div>
              
              {/* Action buttons */}
              <div className="flex gap-2">
                <button
                  onClick={selectAllFiles}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
                >
                  Select All
                </button>
                <button
                  onClick={deselectAllFiles}
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm transition-colors"
                >
                  Deselect All
                </button>
                <div className="flex-1"></div>
                <span className="text-gpt-gray text-sm self-center">
                  {selectedFileNames.length} / {availableFiles.length} selected
                </span>
              </div>
            </div>

            {/* Files List */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-2">
                {availableFiles.map((file) => {
                  const isSelected = selectedFileNames.includes(file.file_id)
                  return (
                    <div
                      key={file.file_id}
                      onClick={() => toggleFileSelection(file.file_id)}
                      className={`p-4 rounded-lg border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-blue-600 bg-opacity-20 border-blue-500'
                          : 'bg-gpt-dark-main border-gray-700 hover:border-gray-600'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Checkbox */}
                        <div
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                            isSelected
                              ? 'bg-blue-600 border-blue-600'
                              : 'border-gray-500'
                          }`}
                        >
                          {isSelected && (
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        
                        {/* File info */}
                        <div className="flex-1">
                          <div className="text-white font-medium">{file.file_name}</div>
                          <div className="text-gpt-gray text-sm">ID: {file.file_id}</div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-700">
              <button
                onClick={() => setShowFileSelector(false)}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ChatArea
