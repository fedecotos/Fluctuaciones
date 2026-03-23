import { useRef, useState } from 'react'
import { Upload, FileSpreadsheet, AlertCircle } from 'lucide-react'
import { parseWorkbook } from '../lib/parseExcel'

export default function UploadView({ onData }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function process(file) {
    if (!file) return
    if (!file.name.match(/\.xlsx?$/i)) {
      setError('Please upload an .xlsx file.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const result = await parseWorkbook(file)
      if (!result.resources.length) throw new Error('No resource data found. Make sure you\'re uploading the correct tracker file.')
      onData(result, file.name)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    process(file)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6" style={{ background: 'var(--sand-50)' }}>

      {/* Wordmark */}
      <div className="mb-16 text-center animate-fadeUp">
        <div style={{
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.65rem',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: 'var(--slate-400)',
          marginBottom: '0.75rem'
        }}>
          Cognizant · Commerce
        </div>
        <h1 style={{
          fontFamily: 'Lora, Georgia, serif',
          fontSize: '2rem',
          fontWeight: '600',
          color: 'var(--slate-900)',
          letterSpacing: '-0.02em',
          lineHeight: 1.2,
        }}>
          Utilization Tracker
        </h1>
        <p style={{
          marginTop: '0.5rem',
          fontFamily: 'Lora, Georgia, serif',
          fontSize: '0.9rem',
          color: 'var(--slate-500)',
          fontStyle: 'italic',
        }}>
          Billable utilization · Mar – Dec 2025
        </p>
      </div>

      {/* Upload zone */}
      <div
        className={`upload-zone ${dragging ? 'drag-over' : ''} animate-fadeUp`}
        style={{
          width: '100%',
          maxWidth: '480px',
          padding: '3rem 2.5rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.25rem',
          cursor: 'pointer',
          animationDelay: '0.1s',
          opacity: 0,
        }}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls"
          style={{ display: 'none' }}
          onChange={(e) => process(e.target.files[0])}
        />

        {loading ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: '32px', height: '32px',
              border: '2px solid var(--sand-300)',
              borderTopColor: 'var(--clay-500)',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 1rem',
            }} />
            <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.75rem', color: 'var(--slate-500)', letterSpacing: '0.06em' }}>
              Parsing workbook...
            </p>
          </div>
        ) : (
          <>
            <div style={{
              width: '52px', height: '52px',
              background: 'var(--sand-200)',
              borderRadius: '12px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Upload size={22} color="var(--clay-500)" strokeWidth={1.5} />
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{
                fontFamily: 'Lora, Georgia, serif',
                fontSize: '0.95rem',
                color: 'var(--slate-800)',
                marginBottom: '0.3rem',
              }}>
                Drop your tracker file here
              </p>
              <p style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.72rem',
                color: 'var(--slate-400)',
                letterSpacing: '0.06em',
              }}>
                or click to browse · .xlsx
              </p>
            </div>
          </>
        )}
      </div>

      {error && (
        <div className="animate-fadeIn" style={{
          marginTop: '1.25rem',
          maxWidth: '480px',
          width: '100%',
          background: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '8px',
          padding: '0.75rem 1rem',
          display: 'flex',
          gap: '0.6rem',
          alignItems: 'flex-start',
        }}>
          <AlertCircle size={15} color="#dc2626" style={{ marginTop: '1px', flexShrink: 0 }} />
          <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.75rem', color: '#dc2626', lineHeight: 1.5 }}>
            {error}
          </p>
        </div>
      )}

      {/* Instructions */}
      <div className="animate-fadeUp" style={{
        marginTop: '3rem',
        maxWidth: '480px',
        width: '100%',
        animationDelay: '0.2s',
        opacity: 0,
      }}>
        <p className="section-header">How it works</p>
        <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {[
            'Paste your source report into the "Paste Here" tab of the tracker',
            'Save the file, then upload it here',
            'Your data is saved in the browser — no server, no login',
            'Re-upload anytime to refresh with new data',
          ].map((step, i) => (
            <li key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <span style={{
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.65rem',
                color: 'var(--clay-500)',
                marginTop: '1px',
                letterSpacing: '0.04em',
                flexShrink: 0,
              }}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span style={{ fontFamily: 'Lora, serif', fontSize: '0.83rem', color: 'var(--slate-600)', lineHeight: 1.5 }}>
                {step}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
