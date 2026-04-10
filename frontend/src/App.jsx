import { useState, useEffect } from 'react'

const styles = {
  app: {
    display: 'flex',
    height: '100vh',
    background: '#0d0d0d',
    color: '#e0e0e0',
    fontFamily: 'system-ui, sans-serif',
    overflow: 'hidden',
  },
  sidebar: {
    width: '280px',
    minWidth: '280px',
    background: '#111',
    borderRight: '1px solid #1f1f1f',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  sidebarHeader: {
    padding: '20px 16px 12px',
    borderBottom: '1px solid #1f1f1f',
    fontSize: '12px',
    fontWeight: '600',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: '#4ade80',
  },
  sidebarList: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px 0',
  },
  sidebarItem: {
    padding: '10px 16px',
    cursor: 'pointer',
    borderLeft: '2px solid transparent',
    transition: 'all 0.15s',
    fontSize: '13px',
  },
  sidebarItemActive: {
    borderLeft: '2px solid #4ade80',
    background: 'rgba(74,222,128,0.06)',
  },
  sidebarItemRepo: {
    color: '#e0e0e0',
    fontWeight: '500',
    marginBottom: '2px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  sidebarItemDate: {
    color: '#555',
    fontSize: '11px',
  },
  sidebarEmpty: {
    padding: '24px 16px',
    color: '#444',
    fontSize: '13px',
    textAlign: 'center',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    padding: '20px 32px 16px',
    borderBottom: '1px solid #1a1a1a',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  headerDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#4ade80',
    boxShadow: '0 0 6px #4ade80',
  },
  headerTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#f0f0f0',
    margin: 0,
  },
  content: {
    flex: 1,
    padding: '32px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  inputRow: {
    display: 'flex',
    gap: '10px',
  },
  input: {
    flex: 1,
    background: '#111',
    border: '1px solid #222',
    borderRadius: '6px',
    padding: '10px 14px',
    color: '#e0e0e0',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.15s',
  },
  inputFocus: {
    borderColor: '#4ade80',
  },
  button: {
    background: '#4ade80',
    color: '#0d0d0d',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'opacity 0.15s',
  },
  buttonDisabled: {
    opacity: 0.45,
    cursor: 'not-allowed',
  },
  loadingBox: {
    background: '#111',
    border: '1px solid #1f1f1f',
    borderRadius: '8px',
    padding: '32px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    color: '#4ade80',
    fontSize: '14px',
  },
  spinner: {
    width: '16px',
    height: '16px',
    border: '2px solid #1f1f1f',
    borderTop: '2px solid #4ade80',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    flexShrink: 0,
  },
  resultBox: {
    background: '#111',
    border: '1px solid #1f1f1f',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  resultHeader: {
    padding: '12px 16px',
    borderBottom: '1px solid #1a1a1a',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: '#4ade80',
    fontWeight: '600',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
  },
  resultBody: {
    padding: '20px',
    fontSize: '14px',
    lineHeight: '1.7',
    color: '#ccc',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },
  errorBox: {
    background: '#1a0d0d',
    border: '1px solid #3a1a1a',
    borderRadius: '8px',
    padding: '16px',
    color: '#f87171',
    fontSize: '14px',
  },
  placeholder: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#333',
    gap: '12px',
    paddingBottom: '60px',
  },
  placeholderIcon: {
    fontSize: '40px',
  },
  placeholderText: {
    fontSize: '14px',
  },
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function extractRepoAndPR(url) {
  try {
    const match = url.match(/github\.com\/([^/]+\/[^/]+)\/pull\/(\d+)/)
    if (match) return `${match[1]} #${match[2]}`
  } catch {}
  return url
}

export default function App() {
  const [prUrl, setPrUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [history, setHistory] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [inputFocused, setInputFocused] = useState(false)

  useEffect(() => {
    fetchHistory()
  }, [])

  async function fetchHistory() {
    try {
      const res = await fetch('http://localhost:8000/reviews')
      if (res.ok) {
        const data = await res.json()
        setHistory(data)
      }
    } catch {}
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!prUrl.trim() || loading) return

    setLoading(true)
    setError(null)
    setResult(null)
    setSelectedId(null)

    try {
      const res = await fetch('http://localhost:8000/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pr_url: prUrl.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || data.error || 'Request failed')
      setResult(data)
      fetchHistory()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleHistoryClick(item) {
    setSelectedId(item.id)
    setResult(item)
    setError(null)
    setPrUrl(item.pr_url || '')
  }

  const reviewText = result?.review || result?.result || result?.content || JSON.stringify(result, null, 2)

  return (
    <>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 2px; }
        input::placeholder { color: #444; }
      `}</style>

      <div style={styles.app}>
        {/* Sidebar */}
        <div style={styles.sidebar}>
          <div style={styles.sidebarHeader}>Review History</div>
          <div style={styles.sidebarList}>
            {history.length === 0 ? (
              <div style={styles.sidebarEmpty}>No reviews yet</div>
            ) : (
              history.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleHistoryClick(item)}
                  style={{
                    ...styles.sidebarItem,
                    ...(selectedId === item.id ? styles.sidebarItemActive : {}),
                  }}
                >
                  <div style={styles.sidebarItemRepo}>
                    {extractRepoAndPR(item.pr_url || '')}
                  </div>
                  <div style={styles.sidebarItemDate}>
                    {formatDate(item.created_at || item.timestamp)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Main */}
        <div style={styles.main}>
          <div style={styles.header}>
            <div style={styles.headerDot} />
            <h1 style={styles.headerTitle}>PR Review Agent</h1>
          </div>

          <div style={styles.content}>
            <form onSubmit={handleSubmit} style={styles.inputRow}>
              <input
                type="text"
                value={prUrl}
                onChange={(e) => setPrUrl(e.target.value)}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                placeholder="https://github.com/owner/repo/pull/123"
                style={{
                  ...styles.input,
                  ...(inputFocused ? styles.inputFocus : {}),
                }}
                disabled={loading}
              />
              <button
                type="submit"
                style={{
                  ...styles.button,
                  ...(loading || !prUrl.trim() ? styles.buttonDisabled : {}),
                }}
                disabled={loading || !prUrl.trim()}
              >
                Review PR
              </button>
            </form>

            {loading && (
              <div style={styles.loadingBox}>
                <div style={styles.spinner} />
                Analyzing pull request...
              </div>
            )}

            {error && (
              <div style={styles.errorBox}>Error: {error}</div>
            )}

            {result && !loading && (
              <div style={styles.resultBox}>
                <div style={styles.resultHeader}>
                  <span>Review Result</span>
                </div>
                <div style={styles.resultBody}>{reviewText}</div>
              </div>
            )}

            {!result && !loading && !error && (
              <div style={styles.placeholder}>
                <div style={styles.placeholderIcon}>&#128269;</div>
                <div style={styles.placeholderText}>Paste a GitHub PR URL above to get started</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
