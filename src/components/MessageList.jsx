import { useState } from 'react'

function MessageList({ messages, streamingAnswer, isThinking }) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {messages.map((message, index) => (
        <Message key={index} message={message} />
      ))}
      
      {isThinking && streamingAnswer && (
        <Message
          message={{
            role: 'assistant',
            content: { answer: streamingAnswer, source: [] },
          }}
          isStreaming
        />
      )}
      
      {isThinking && !streamingAnswer && (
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
      )}
    </div>
  )
}

function Message({ message, isStreaming = false }) {
  const [copied, setCopied] = useState(false)
  const isUser = message.role === 'user'
  const content = typeof message.content === 'string' ? message.content : message.content.answer
  const sources = typeof message.content === 'object' ? message.content.source : []

  const handleCopy = () => {
    navigator.clipboard.writeText(content)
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
          <div className="text-white whitespace-pre-wrap">{content}</div>
          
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
        </div>

        {/* Copy button */}
        {!isUser && !isStreaming && (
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
