import { useEffect, useState } from 'react'

export default function HistoryPanel({ refreshKey }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    setLoading(true)
    fetch('/history')
      .then(r => r.json())
      .then(d => setHistory(d.history || []))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false))
  }, [refreshKey])

  if (loading) return (
    <div className="history-panel">
      <h2>Query History</h2>
      <div className="history-loading">Loading from Supabase...</div>
    </div>
  )

  return (
    <div className="history-panel">
      <div className="history-header">
        <h2>Query History</h2>
        <span className="history-count">{history.length} entries</span>
      </div>
      {history.length === 0 ? (
        <div className="history-empty">No queries yet. Ask Llama something!</div>
      ) : (
        <ul className="history-list">
          {history.map((item) => (
            <li key={item.id} className="history-item">
              <div
                className="history-item-header"
                onClick={() => setExpanded(expanded === item.id ? null : item.id)}
              >
                <div className="history-query-preview">
                  <span className="history-icon">❓</span>
                  <span className="history-query-text">{item.query}</span>
                </div>
                <div className="history-meta">
                  <span className="history-date">
                    {new Date(item.created_at).toLocaleString()}
                  </span>
                  <span className="expand-arrow">{expanded === item.id ? '▲' : '▼'}</span>
                </div>
              </div>
              {expanded === item.id && (
                <div className="history-response">
                  <div className="history-response-label">🦙 Response</div>
                  <p>{item.response}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
