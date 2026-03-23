import { useState } from 'react'
import { Search } from 'lucide-react'
import { fmt, utilColor, utilTextColor } from '../lib/utils'

const MONTHS = ['Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function Monthly({ data }) {
  const [search, setSearch] = useState('')
  const { monthly, resources } = data

  const availableMonths = MONTHS.filter(m => monthly[m]?.some(r => r.avg !== null))
  const resourceNames = resources.map(r => r.name).filter(n => n)

  const filtered = resourceNames.filter(name =>
    !search || name.toLowerCase().includes(search.toLowerCase())
  )

  function getMonthly(name, month) {
    const entry = monthly[month]?.find(r => r.name === name)
    return entry?.avg ?? null
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ position: 'relative', width: '260px' }}>
          <Search size={14} color="var(--slate-400)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Filter resource..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%',
              paddingLeft: '2.25rem', paddingRight: '0.75rem',
              paddingTop: '0.5rem', paddingBottom: '0.5rem',
              fontFamily: 'DM Mono, monospace', fontSize: '0.75rem',
              background: 'white', border: '1px solid var(--sand-300)',
              borderRadius: '7px', outline: 'none', color: 'var(--slate-800)',
            }}
          />
        </div>
      </div>

      <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid var(--sand-200)', background: 'white' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th style={{
                position: 'sticky', left: 0, zIndex: 2,
                background: 'var(--sand-100)',
                padding: '0.6rem 0.75rem',
                fontFamily: 'DM Mono, monospace', fontSize: '0.68rem',
                letterSpacing: '0.08em', textTransform: 'uppercase',
                color: 'var(--slate-500)', textAlign: 'left',
                borderBottom: '1px solid var(--sand-300)', width: '200px',
              }}>
                Resource
              </th>
              {availableMonths.map(m => (
                <th key={m} style={{
                  background: 'var(--sand-100)',
                  padding: '0.6rem 1rem',
                  fontFamily: 'DM Mono, monospace', fontSize: '0.68rem',
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                  color: 'var(--slate-500)', textAlign: 'center',
                  borderBottom: '1px solid var(--sand-300)',
                  borderLeft: '1px solid var(--sand-300)',
                  minWidth: '90px',
                }}>
                  {m}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Team average */}
            <tr style={{ background: 'var(--sand-50)' }}>
              <td style={{
                position: 'sticky', left: 0, zIndex: 1, background: 'var(--sand-50)',
                padding: '0.55rem 0.75rem',
                fontFamily: 'DM Mono, monospace', fontSize: '0.72rem',
                fontWeight: 600, color: 'var(--slate-600)',
                borderBottom: '2px solid var(--sand-300)',
              }}>
                Team Average
              </td>
              {availableMonths.map(m => {
                const vals = (monthly[m] || []).map(r => r.avg).filter(v => v !== null && v > 0)
                const avg = vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : null
                return (
                  <td key={m} style={{
                    textAlign: 'center', padding: '0.5rem 0.75rem',
                    borderBottom: '2px solid var(--sand-300)',
                    borderLeft: '1px solid var(--sand-200)',
                  }}>
                    <MonthCell val={avg} bold />
                  </td>
                )
              })}
            </tr>

            {filtered.map((name, ri) => (
              <tr key={name} style={{ background: ri % 2 === 0 ? 'white' : 'var(--sand-50)' }}>
                <td style={{
                  position: 'sticky', left: 0, zIndex: 1,
                  background: ri % 2 === 0 ? 'white' : 'var(--sand-50)',
                  padding: '0.5rem 0.75rem',
                  fontFamily: 'Lora, serif', fontSize: '0.82rem',
                  color: 'var(--slate-800)',
                  borderBottom: '1px solid var(--sand-200)',
                  whiteSpace: 'nowrap',
                }}>
                  {name}
                </td>
                {availableMonths.map(m => {
                  const val = getMonthly(name, m)
                  return (
                    <td key={m} style={{
                      textAlign: 'center', padding: '0.4rem 0.5rem',
                      borderBottom: '1px solid var(--sand-200)',
                      borderLeft: '1px solid var(--sand-200)',
                    }}>
                      <MonthCell val={val} />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function MonthCell({ val, bold }) {
  if (val === null || val === undefined || val === 0) {
    return <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.72rem', color: 'var(--slate-300)' }}>—</span>
  }
  const bg = utilColor(val)
  const color = utilTextColor(val)
  return (
    <div style={{
      display: 'inline-block',
      background: bg, color,
      borderRadius: '5px',
      padding: '3px 8px',
      fontFamily: 'DM Mono, monospace',
      fontSize: '0.75rem',
      fontWeight: bold ? 700 : 500,
      minWidth: '50px',
      textAlign: 'center',
    }}>
      {fmt(val)}
    </div>
  )
}
