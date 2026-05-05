import { useState } from 'react'
import QueryInput from './components/QueryInput'
import ResponseOutput from './components/ResponseOutput'
import HistoryPanel from './components/HistoryPanel'
import ThreeBackground from './components/ThreeBackground'

export default function App() {
  const [response, setResponse] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [historyRefresh, setHistoryRefresh] = useState(0)
  const [activeTab, setActiveTab] = useState('query')

  const handleSubmit = async (query) => {
    setLoading(true)
    setError(null)
    setResponse(null)

    try {
      const res = await fetch('/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Something went wrong')
      }
      const data = await res.json()
      setResponse(data)
      setHistoryRefresh(h => h + 1)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <ThreeBackground />
      <div className="app-shell">
        <header className="app-header">
          <div className="header-logo">
            <span className="logo-icon">🦙</span>
            <span className="logo-text">Llama Query</span>
          </div>
          <nav className="header-nav">
            <button
              className={`nav-btn ${activeTab === 'query' ? 'active' : ''}`}
              onClick={() => setActiveTab('query')}
            >Ask</button>
            <button
              className={`nav-btn ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >History</button>
          </nav>
        </header>

        <main className="main-content">
          {activeTab === 'query' && (
            <div className="query-view">
              <div className="hero-text">
                <h1>Ask Meta Llama 3.1</h1>
                <p>Powered by Hugging Face · Stored in Supabase</p>
              </div>
              <QueryInput onSubmit={handleSubmit} loading={loading} />
              <ResponseOutput response={response} loading={loading} error={error} />
            </div>
          )}
          {activeTab === 'history' && (
            <HistoryPanel refreshKey={historyRefresh} />
          )}
        </main>
      </div>
    </>
  )
}
