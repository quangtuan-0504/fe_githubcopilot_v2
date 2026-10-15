const models = [
  'gpt-3.5-turbo',
  'gpt-4',
  'gpt-4-turbo',
  'claude-3-opus',
  'claude-3-sonnet',
  'aya-expanse-8b',
  'qwen3-vl:2b',
  'gpt-6-luna'
]

function ModelSelector({ selectedModel, setSelectedModel }) {
  return (
    <select
      value={selectedModel}
      onChange={(e) => setSelectedModel(e.target.value)}
      className="px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
    >
      {models.map((model) => (
        <option key={model} value={model}>
          {model}
        </option>
      ))}
    </select>
  )
}

export default ModelSelector
