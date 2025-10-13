import { useState, useRef, useEffect } from 'react'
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
  const formRef = useRef(null)
  const queryClient = useQueryClient()

  const handleSend = async () => {
    const text = inputText.trim()
    if (!text || isThinking) return

    const isInitial = !chatId

    // Add user message
    setChatHistory((prev) => [
      ...prev,
      { role: 'user', content: text },
    ])
    setInputText('')
    setIsThinking(true)

    try {
      // Lấy token từ localStorage hoặc state management
      const token = localStorage.getItem('access_token') // Hoặc từ context/redux
      const WS_URL = `ws://127.0.0.1:8050/api/v1/chats/chat-stream?token=${encodeURIComponent(token)}`
      const ws = new WebSocket(WS_URL)
      
      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            question: text,
            chatId,
            collectionId: selectedCollection?.collection_id,
            fileIds: selectedFileNames,
            modelName: selectedModel,
          })
        )
      }

      let accumulatedText = ''
      let res_completed = {}

      ws.onmessage = (event) => {
        const message = JSON.parse(event.data)
        
        if (message.type === 'answer_chunk') {
          accumulatedText += message.data
          setAnswer(accumulatedText)
        } else if (message.type === 'source') {
          res_completed['answer'] = accumulatedText
          res_completed['source'] = message.data || []
        } else if (message.type === 'end_chunk') {
          setChatHistory((prev) => [
            ...prev,
            { role: 'assistant', content: { ...res_completed } },
          ])
          setIsThinking(false)
          setAnswer('')
          formRef.current?.reset()
        } else if (message.type === 'chat_id') {
          setChatId(message.data)
          ws.close()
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
                  }}
                  className="hover:text-gray-300"
                >
                  ✕
                </button>
              </div>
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
    </div>
  )
}

export default ChatArea
