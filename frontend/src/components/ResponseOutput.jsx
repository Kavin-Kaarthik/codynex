export default function ResponseOutput({ response, loading, error }) {
  if (loading) {
    return (
      <div className="response-panel loading-panel">
        <div className="response-header">
          <span className="dot dot-yellow" />
          <h3>Llama is thinking...</h3>
        </div>
        <div className="response-loading">
          <div className="pulse-bar" />
          <div className="pulse-bar short" />
          <div className="pulse-bar medium" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="response-panel error-panel">
        <div className="response-header">
          <span className="dot dot-red" />
          <h3>Error</h3>
        </div>
        <p className="error-text">{error}</p>
      </div>
    )
  }

  if (!response) {
    return (
      <div className="response-panel empty-panel">
        <div className="empty-icon">🦙</div>
        <p>Your response will appear here</p>
      </div>
    )
  }

  return (
    <div className="response-panel success-panel">
      <div className="response-header">
        <span className="dot dot-green" />
        <h3>Response</h3>
        <button
          className="copy-btn"
          onClick={() => navigator.clipboard.writeText(response.response)}
        >Copy</button>
      </div>
      <div className="response-body">
        {renderContent(response.response)}
      </div>
    </div>
  )
}

function renderContent(text) {
  const parts = text.split(/```([\s\S]*?)```/)
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      const lines = part.split('\n')
      const lang = lines[0].trim() || 'code'
      const code = lines.slice(1).join('\n')
      return (
        <div key={i} className="code-block">
          <div className="code-lang">{lang}</div>
          <pre><code>{code || part}</code></pre>
        </div>
      )
    }
    return <p key={i} className="response-text">{part}</p>
  })
}
