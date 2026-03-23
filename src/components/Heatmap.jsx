import { useState } from 'react'
import { Search } from 'lucide-react'
import { fmt, utilColor, utilTextColor, groupWeeksByMonth } from '../lib/utils'

export default function Heatmap({ data }) {
  const [search, setSearch] = useState('')
  const { weeks, resources } = data
  const { groups, order } = groupWeeksByMonth(weeks)

  const filtered = resources.filter(r =>
    !search || r.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', width: '260px' }}>
          <Search size={14} color="var(--slate-400)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Filter resource..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%',
              paddingLeft: '2.25rem',
              paddingRight: '0.75rem',
              paddingTop: '0.5rem',
              paddingBottom: '0.5rem',
              fontFamily: 'DM Mono, monospace',
              fontSize: '0.75rem',
              background: 'white',
              border: '1px solid var(--sand-300)',
              borderRadius: '7px',
              outline: 'none',
              color: 'var(--slate-800)',
            }}
          />
        </div>
        {/* Legend */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {[
            { color: '#fee2e2', label: '< 50%' },
            { color: '#fef08a', label: '75%' },
            { color: '#bbf7d0', label: '90%' },
            { color: '#bfdbfe', label: '> 100%' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: item.color }} />
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', color: 'var(--slate-500)' }}>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid var(--sand-200)', background: 'white' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: '900px' }}>
          <thead>
            <tr>
              <th style={{
                position: 'sticky', left: 0, zIndex: 3,
                background: 'var(--sand-100)',
                padding: '0.6rem 0.75rem',
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.68rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--slate-500)',
                textAlign: 'left',
                borderBottom: '1px solid var(--sand-300)',
                width: '180px',
              }}>
                Resource
              </th>
              <th style={{
                background: 'var(--sand-100)',
                padding: '0.6rem 0.5rem',
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.68rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--slate-500)',
                textAlign: 'center',
                borderBottom: '1px solid var(--sand-300)',
                whiteSpace: 'nowrap',
                minWidth: '60px',
              }}>
                Avg
              </th>
              {order.map(month => (
                <th
                  key={month}
                  colSpan={groups[month].length}
                  style={{
                    background: 'var(--sand-100)',
                    padding: '0.6rem 0.5rem',
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '0.68rem',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--slate-500)',
                    textAlign: 'center',
                    borderBottom: '1px solid var(--sand-300)',
                    borderLeft: '2px solid var(--sand-300)',
                  }}>
                  {month}
                </th>
              ))}
            </tr>
            <tr>
              <th style={{ position: 'sticky', left: 0, zIndex: 3, background: 'var(--sand-100)', borderBottom: '1px solid var(--sand-300)' }} />
              <th style={{ background: 'var(--sand-100)', borderBottom: '1px solid var(--sand-300)' }} />
              {weeks.map((wk, i) => {
                const isFirst = i === 0 || getMonth(weeks[i-1].label) !== getMonth(wk.label)
                return (
                  <th key={wk.shortLabel} style={{
                    background: 'var(--sand-100)',
                    padding: '0.3rem 0.2rem',
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '0.58rem',
                    color: 'var(--slate-400)',
                    textAlign: 'center',
                    borderBottom: '1px solid var(--sand-300)',
                    borderLeft: isFirst ? '2px solid var(--sand-300)' : 'none',
                    minWidth: '38px',
                  }}>
                    {wk.shortLabel}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {/* Team average row */}
            <tr style={{ background: 'var(--sand-50)' }}>
              <td style={{
                position: 'sticky', left: 0, zIndex: 1,
                background: 'var(--sand-50)',
                padding: '0.5rem 0.75rem',
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.72rem',
                fontWeight: 600,
                color: 'var(--slate-600)',
                borderBottom: '2px solid var(--sand-300)',
              }}>
                Team Average
              </td>
              <td style={{ textAlign: 'center', borderBottom: '2px solid var(--sand-300)', padding: '0.5rem' }}>
                {(() => {
                  const allVals = resources.flatMap(r => Object.values(r.weeks).filter(v => v !== null && v > 0))
                  const avg = allVals.length ? allVals.reduce((a,b)=>a+b,0)/allVals.length : null
                  return <HeatCell val={avg} />
                })()}
              </td>
              {weeks.map((wk, i) => {
                const isFirst = i === 0 || getMonth(weeks[i-1].label) !== getMonth(wk.label)
                const vals = resources.map(r => r.weeks[wk.shortLabel]).filter(v => v !== null && v > 0)
                const avg = vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : null
                return (
                  <td key={wk.shortLabel} style={{
                    textAlign: 'center',
                    padding: '0.4rem 0.2rem',
                    borderBottom: '2px solid var(--sand-300)',
                    borderLeft: isFirst ? '2px solid var(--sand-300)' : 'none',
                  }}>
                    <HeatCell val={avg} />
                  </td>
                )
              })}
            </tr>

            {/* Resource rows */}
            {filtered.map((r, ri) => (
              <tr key={r.name} style={{ background: ri % 2 === 0 ? 'white' : 'var(--sand-50)' }}>
                <td style={{
                  position: 'sticky', left: 0, zIndex: 1,
                  background: ri % 2 === 0 ? 'white' : 'var(--sand-50)',
                  padding: '0.45rem 0.75rem',
                  fontFamily: 'Lora, serif',
                  fontSize: '0.78rem',
                  color: 'var(--slate-800)',
                  borderBottom: '1px solid var(--sand-200)',
                  whiteSpace: 'nowrap',
                }}>
                  {r.name}
                </td>
                <td style={{ textAlign: 'center', borderBottom: '1px solid var(--sand-200)', padding: '0.4rem 0.2rem' }}>
                  {(() => {
                    const vals = Object.values(r.weeks).filter(v => v !== null && v > 0)
                    const avg = vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : null
                    return <HeatCell val={avg} bold />
                  })()}
                </td>
                {weeks.map((wk, i) => {
                  const isFirst = i === 0 || getMonth(weeks[i-1].label) !== getMonth(wk.label)
                  return (
                    <td key={wk.shortLabel} style={{
                      textAlign: 'center',
                      padding: '0.4rem 0.2rem',
                      borderBottom: '1px solid var(--sand-200)',
                      borderLeft: isFirst ? '2px solid var(--sand-300)' : 'none',
                    }}>
                      <HeatCell val={r.weeks[wk.shortLabel]} />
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

function HeatCell({ val, bold }) {
  if (val === null || val === undefined || val === 0) {
    return <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', color: 'var(--slate-300)' }}>—</span>
  }
  const bg = utilColor(val)
  const color = utilTextColor(val)
  return (
    <div style={{
      display: 'inline-block',
      background: bg,
      color,
      borderRadius: '3px',
      padding: '2px 4px',
      fontFamily: 'DM Mono, monospace',
      fontSize: '0.65rem',
      fontWeight: bold ? 700 : 500,
      minWidth: '34px',
      textAlign: 'center',
    }}>
      {fmt(val, 0)}
    </div>
  )
}

function getMonth(label) {
  if (!label) return ''
  return label.split('/')[0]
}
