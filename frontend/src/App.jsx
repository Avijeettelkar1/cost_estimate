import { useState } from 'react'
import FileUpload from './components/FileUpload'
import SummaryCards from './components/SummaryCards'
import CostTable from './components/CostTable'
import { downloadCSV } from './utils/export'

const PROVIDERS = [
  {
    id: 'openai',
    label: 'GPT-4o-mini',
    color: '#10a37f',
    keyPlaceholder: 'sk-proj-...',
    keyHint: 'platform.openai.com/api-keys',
  },
  {
    id: 'gemini',
    label: 'Gemini 2.0 Flash',
    color: '#4285f4',
    keyPlaceholder: 'AIza...',
    keyHint: 'aistudio.google.com/app/apikey',
  },
]

export default function App() {
  const [provider, setProvider] = useState('openai')
  const [apiKeys, setApiKeys] = useState({ openai: '', gemini: '' })
  const [showKey, setShowKey] = useState(false)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [fileName, setFileName] = useState(null)

  const activeProvider = PROVIDERS.find(p => p.id === provider)
  const currentKey = apiKeys[provider] || ''

  async function handleFileUpload(file) {
    if (!currentKey.trim()) {
      setError(`Please enter your ${activeProvider.label} API key before uploading.`)
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)
    setFileName(file.name)

    const formData = new FormData()
    formData.append('file', file)
    formData.append('provider', provider)
    formData.append('api_key', currentKey.trim())

    try {
      const base = import.meta.env.VITE_API_URL || ''
      const res = await fetch(`${base}/api/analyze`, { method: 'POST', body: formData })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Analysis failed')
      }
      const data = await res.json()
      setResult(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setResult(null)
    setError(null)
    setFileName(null)
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 16px' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{
            background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
            borderRadius: 10, width: 40, height: 40,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontSize: 20, fontWeight: 700,
          }}>€</div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b' }}>
            BOM Cost Estimator
          </h1>
        </div>
        <p style={{ color: '#64748b', fontSize: 14 }}>
          Upload a Bill of Materials (CSV or Excel) to get AI-powered cost estimates, cost drivers, and risk flags.
        </p>
      </div>

      {/* Provider + API key config — hidden while results are shown */}
      {!result && !loading && (
        <div style={{
          background: 'white', borderRadius: 12, padding: '20px 24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.07)', marginBottom: 20,
        }}>
          {/* Provider toggle */}
          <p style={{ fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 10 }}>
            AI Provider
          </p>
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {PROVIDERS.map(p => (
              <button
                key={p.id}
                onClick={() => { setProvider(p.id); setError(null) }}
                style={{
                  padding: '7px 18px', fontSize: 13, fontWeight: 600,
                  borderRadius: 8,
                  border: `2px solid ${provider === p.id ? p.color : '#e2e8f0'}`,
                  background: provider === p.id ? p.color : 'white',
                  color: provider === p.id ? 'white' : '#64748b',
                  cursor: 'pointer', transition: 'all 0.15s ease',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* API key input */}
          <p style={{ fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 6 }}>
            {activeProvider.label} API Key
          </p>
          <div style={{ position: 'relative', maxWidth: 520 }}>
            <input
              type={showKey ? 'text' : 'password'}
              value={currentKey}
              onChange={e => setApiKeys(k => ({ ...k, [provider]: e.target.value }))}
              placeholder={activeProvider.keyPlaceholder}
              style={{
                width: '100%', padding: '9px 44px 9px 12px',
                fontSize: 13, borderRadius: 8,
                border: '1.5px solid #e2e8f0',
                outline: 'none', fontFamily: 'monospace',
                boxSizing: 'border-box',
                color: '#1e293b',
              }}
            />
            <button
              onClick={() => setShowKey(s => !s)}
              style={{
                position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 15, color: '#94a3b8', padding: 0,
              }}
              title={showKey ? 'Hide key' : 'Show key'}
            >
              {showKey ? '🙈' : '👁️'}
            </button>
          </div>
          <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 6 }}>
            Your key is never stored — it's sent only with each request and stays in memory.
            Get yours at <span style={{ color: activeProvider.color }}>{activeProvider.keyHint}</span>
          </p>
        </div>
      )}

      {/* Upload zone */}
      {!result && !loading && <FileUpload onUpload={handleFileUpload} />}

      {/* Loading */}
      {loading && (
        <div style={{
          background: 'white', borderRadius: 12, padding: 48,
          textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>⏳</div>
          <p style={{ color: '#475569', fontSize: 15 }}>
            Analyzing <strong>{fileName}</strong> with{' '}
            <strong style={{ color: activeProvider.color }}>{activeProvider.label}</strong>…
          </p>
          <p style={{ color: '#94a3b8', fontSize: 13, marginTop: 6 }}>
            This usually takes 10–20 seconds depending on BOM size.
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          background: '#fef2f2', border: '1px solid #fecaca',
          borderRadius: 10, padding: 20, marginBottom: 20,
        }}>
          <p style={{ color: '#dc2626', fontWeight: 600, marginBottom: 4 }}>Analysis failed</p>
          <p style={{ color: '#7f1d1d', fontSize: 14 }}>{error}</p>
          <button onClick={() => setError(null)} style={{
            marginTop: 12, padding: '6px 16px',
            background: '#dc2626', color: 'white',
            border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13,
          }}>Dismiss</button>
        </div>
      )}

      {/* Results */}
      {result && (
        <>
          <div style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', marginBottom: 20,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 13, color: '#64748b' }}>Results for </span>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{fileName}</span>
              {result.provider && (() => {
                const p = PROVIDERS.find(x => x.id === result.provider)
                return p ? (
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: '2px 8px',
                    borderRadius: 20, background: p.color + '18', color: p.color,
                    border: `1px solid ${p.color}44`,
                  }}>{p.label}</span>
                ) : null
              })()}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => downloadCSV(result.items, fileName)}
                style={{
                  padding: '7px 16px', fontSize: 13, fontWeight: 500,
                  background: '#f1f5f9', color: '#334155',
                  border: '1px solid #e2e8f0', borderRadius: 7, cursor: 'pointer',
                }}
              >
                ⬇ Export CSV
              </button>
              <button
                onClick={handleReset}
                style={{
                  padding: '7px 16px', fontSize: 13, fontWeight: 500,
                  background: '#2563eb', color: 'white',
                  border: 'none', borderRadius: 7, cursor: 'pointer',
                }}
              >
                Upload new BOM
              </button>
            </div>
          </div>

          <SummaryCards summary={result.summary} />
          <CostTable items={result.items} />
        </>
      )}
    </div>
  )
}
