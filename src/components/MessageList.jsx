import { useState } from 'react'

function MessageList({ messages, streamingAnswer, isThinking }) {
  console.log('MessageList render:', { streamingAnswer, isThinking, length: streamingAnswer?.length })
  
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {messages.map((message, index) => (
        <Message key={index} message={message} />
      ))}
      
      {isThinking && (
        streamingAnswer ? (
          <Message
            key="streaming-message"
            message={{
              role: 'assistant',
              content: { 
                message: [{ type: 'text', text: streamingAnswer }],
                source: [] 
              },
            }}
            isStreaming
          />
        ) : (
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
              AI
            </div>
            <div className="flex-1">
              <div className="bg-gpt-dark-light p-4 rounded-lg">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  )
}

function Message({ message, isStreaming = false }) {
  const [copied, setCopied] = useState(false)
  const isUser = message.role === 'user'
  
  // Handle new message format
  let textContent = ''
  let imageUrls = []
  let sources = []
  let sourceImages = []
  let errorText = ''

  // Parse content if it's a JSON string
  let parsedContent = message.content
  if (typeof parsedContent === 'string') {
    try {
      parsedContent = JSON.parse(parsedContent)
    } catch (e) {
      // If parsing fails, treat as plain text
      textContent = parsedContent
      parsedContent = null
    }
  }

  if (parsedContent) {
    if (parsedContent.message && Array.isArray(parsedContent.message)) {
      // New format with message array
      parsedContent.message.forEach(item => {
        if (item.type === 'text') {
          textContent += item.text
        } else if (item.type === 'image_url') {
          imageUrls.push(item.image_url)
        }
      })
      sources = parsedContent.source || []
    } else if (parsedContent.answer) {
      // Legacy assistant format
      textContent = parsedContent.answer
      sources = parsedContent.source || []
    }
    sourceImages = parsedContent.source_images || []
    errorText = parsedContent.error || ''
  }

  console.log('Message render:', { isStreaming, textContent: textContent.substring(0, 50) })

  const handleCopy = () => {
    navigator.clipboard.writeText(textContent)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={`flex items-start gap-4 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        isUser ? 'bg-green-600' : 'bg-blue-600'
      }`}>
        {isUser ? 'U' : 'AI'}
      </div>

      {/* Content */}
      <div className="flex-1 max-w-3xl">
        <div className={`p-4 rounded-lg ${
          isUser ? 'bg-green-700' : 'bg-gpt-dark-light'
        }`}>
          {/* Text content */}
          {textContent && (
            <div className="text-white whitespace-pre-wrap">{textContent}</div>
          )}

          {/* Images */}
          {imageUrls.length > 0 && (
            <div className={`flex flex-wrap gap-2 ${textContent ? 'mt-3' : ''}`}>
              {imageUrls.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt={`Image ${idx + 1}`}
                  className="max-w-xs max-h-60 rounded-lg border border-gray-600 object-contain"
                />
              ))}
            </div>
          )}
          
          {/* Sources */}
          {sources && sources.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-600">
              <div className="text-sm text-gpt-gray mb-2">Nguồn tham khảo:</div>
              <div className="flex flex-wrap gap-2">
                {sources.map((source, idx) => (
                  <div
                    key={idx}
                    className="bg-gpt-dark-main px-3 py-1 rounded text-sm text-white"
                  >
                    📄 {source.file_name}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Source images */}
          {sourceImages.length > 0 && (
            <div className={`flex flex-wrap gap-2 ${sources.length > 0 ? 'mt-3' : 'mt-3 pt-3 border-t border-gray-600'}`}>
              {sourceImages.map((img, idx) => (
                <img
                  key={idx}
                  src={img.startsWith('data:') ? img : `data:image/png;base64,${img}`}
                  alt={`Source image ${idx + 1}`}
                  className="max-w-xs max-h-60 rounded-lg border border-gray-600 object-contain"
                />
              ))}
            </div>
          )}

          {/* Error */}
          {errorText && (
            <div className={`text-red-400 ${textContent ? 'mt-3 pt-3 border-t border-gray-600' : ''}`}>
              ⚠️ {errorText}
            </div>
          )}
        </div>

        {/* Copy button */}
        {!isUser && !isStreaming && textContent && (
          <button
            onClick={handleCopy}
            className="mt-2 text-xs text-gpt-gray hover:text-white transition-colors"
          >
            {copied ? '✓ Copied' : '📋 Copy'}
          </button>
        )}
      </div>
    </div>
  )
}

export default MessageList
