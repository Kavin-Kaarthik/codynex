import { useState } from 'react'

export default function QueryInput({ onSubmit, loading }) {
  const [query, setQuery] = useState('')

  const handleSubmit = () => {
    if (query.trim()) onSubmit(query.trim())
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSubmit()
  }

  return (
    <div className="query-box">
      <div className="query-editor">
        <textarea
          className="query-textarea"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything... (Ctrl+Enter to submit)"
          rows={4}
          disabled={loading}
          spellCheck={false}
        />
      </div>
      <div className="query-actions">
        <span className="query-hint">Ctrl+Enter to submit</span>
        <button
          className={`submit-btn ${loading ? 'loading' : ''}`}
          onClick={handleSubmit}
          disabled={loading || !query.trim()}
        >
          {loading ? (
            <><span className="spinner-sm" /> Thinking...</>
          ) : (
            <><span>▶</span> Ask Llama</>
          )}
        </button>
      </div>
    </div>
  )
}
