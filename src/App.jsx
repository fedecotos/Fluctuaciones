import { useState } from 'react'
import { Upload, RefreshCw } from 'lucide-react'
import UploadView from './components/UploadView'
import WeeklySummary from './components/WeeklySummary'
import Scorecard from './components/Scorecard'
import Heatmap from './components/Heatmap'
import Fluctuation from './components/Fluctuation'
import Monthly from './components/Monthly'
import { useStorage } from './hooks/useStorage'

const TABS = [
  { id: 'weekly',      label: 'Weekly Summary' },
  { id: 'scorecard',   label: 'Scorecard' },
  { id: 'heatmap',     label: 'Heatmap' },
  { id: 'fluctuation', label: 'Fluctuation' },
  { id: 'monthly',     label: 'Monthly' },
]

export default function App() {
  const { data, meta, save, clear } = useStorage()
  const [tab, setTab] = useState('weekly')

  function handleData(parsedData, fileName) {
    save(parsedData, fileName)
    setTab('weekly')
  }

  if (!data) {
    return <UploadView onData={handleData} />
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--sand-50)' }}>
      {/* Top bar */}
      <header style={{
        background: 'white',
        borderBottom: '1px solid var(--sand-200)',
        padding: '0 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '52px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '28px', height: '28px',
            background: 'var(--sand-200)',
            borderRadius: '6px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{
              width: '10px', height: '10px',
              background: 'var(--clay-500)',
              borderRadius: '2px',
            }} />
          </div>
          <span style={{
            fontFamily: 'Lora, Georgia, serif',
            fontSize: '0.95rem',
            fontWeight: 600,
            color: 'var(--slate-900)',
            letterSpacing: '-0.01em',
          }}>
            Utilization Tracker
          </span>
        </div>

        {/* Tabs */}
        <nav style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
          {TABS.map(t => (
            <button
              key={t.id}
              className={`tab-btn ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* Meta + actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {meta && (
            <span style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: '0.65rem',
              color: 'var(--slate-400)',
              letterSpacing: '0.04em',
              maxWidth: '180px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {meta.resourceCount} resources · {meta.weekCount} weeks
            </span>
          )}
          <button
            onClick={clear}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              fontFamily: 'DM Mono, monospace',
              fontSize: '0.68rem',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              color: 'var(--slate-500)',
              background: 'transparent',
              border: '1px solid var(--sand-300)',
              borderRadius: '6px',
              padding: '0.35rem 0.75rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--clay-600)'; e.currentTarget.style.borderColor = 'var(--clay-400)' }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--slate-500)'; e.currentTarget.style.borderColor = 'var(--sand-300)' }}
          >
            <Upload size={11} strokeWidth={2} />
            New Upload
          </button>
        </div>
      </header>

      {/* Page title */}
      <div style={{
        padding: '1.5rem 2rem 0',
        display: 'flex',
        alignItems: 'baseline',
        gap: '0.75rem',
      }}>
        <h1 style={{
          fontFamily: 'Lora, Georgia, serif',
          fontSize: '1.35rem',
          fontWeight: 600,
          color: 'var(--slate-900)',
          letterSpacing: '-0.02em',
        }}>
          {TABS.find(t => t.id === tab)?.label}
        </h1>
        {meta && (
          <span style={{
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.68rem',
            color: 'var(--slate-400)',
            letterSpacing: '0.04em',
          }}>
            {meta.fileName}
          </span>
        )}
      </div>

      {/* Content */}
      <main style={{ padding: '1.25rem 2rem 3rem' }} className="animate-fadeUp">
        {tab === 'weekly'      && <WeeklySummary data={data} />}
        {tab === 'scorecard'   && <Scorecard data={data} />}
        {tab === 'heatmap'     && <Heatmap data={data} />}
        {tab === 'fluctuation' && <Fluctuation data={data} />}
        {tab === 'monthly'     && <Monthly data={data} />}
      </main>
    </div>
  )
}
