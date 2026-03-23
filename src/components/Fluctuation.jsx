import { useState } from 'react'
import { Search } from 'lucide-react'
import { fmtDelta, groupWeeksByMonth } from '../lib/utils'

function deltaColor(val) {
  if (val === null) return { bg: 'transparent', text: 'var(--slate-300)' }
  if (val > 0.1)  return { bg: '#d1fae5', text: '#065f46' }
  if (val > 0)    return { bg: '#ecfdf5', text: '#166534' }
  if (val === 0)  return { bg: 'var(--sand-100)', text: 'var(--slate-500)' }
  if (val > -0.1) return { bg: '#fff7ed', text: '#9a3412' }
  return { bg: '#fee2e2', text: '#991b1b' }
}

export default function Fluctuation({ data }) {
  const [search, setSearch] = useState('')
  const { weeks, fluctuation } = data

  // Delta weeks = weeks[1..n]
  const deltaWeeks = weeks.slice(1)
  const { groups, order } = groupWeeksByMonth(deltaWeeks)

  const filtered = fluctuation.filter(r =>
    !search || r.name.toLowerCase().includes(search.toLowerCase())
  )

  // Team avg delta per week
  const teamDeltas = {}
  for (const wk of deltaWeeks) {
    const vals = fluctuation.map(r => r.deltas[wk.shortLabel]).filter(v => v !== null)
    teamDeltas[wk.shortLabel] = vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : null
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
        {/* Legend */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {[
            { color: '#d1fae5', text: '#065f46', label: '+10%+' },
            { color: '#ecfdf5', text: '#166534', label: '+' },
            { color: '#fff7ed', text: '#9a3412', label: '-' },
            { color: '#fee2e2', text: '#991b1b', label: '-10%-' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '2px', background: item.color }} />
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.65rem', color: item.text }}>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid var(--sand-200)', background: 'white' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: '800px' }}>
          <thead>
            <tr>
              <th style={{
                position: 'sticky', left: 0, zIndex: 3,
                background: 'var(--sand-100)',
                padding: '0.6rem 0.75rem',
                fontFamily: 'DM Mono, monospace', fontSize: '0.68rem',
                letterSpacing: '0.08em', textTransform: 'uppercase',
                color: 'var(--slate-500)', textAlign: 'left',
                borderBottom: '1px solid var(--sand-300)', width: '200px',
              }}>
                Resource
              </th>
              {order.map(month => (
                <th key={month} colSpan={groups[month].length} style={{
                  background: 'var(--sand-100)',
                  padding: '0.6rem 0.5rem',
                  fontFamily: 'DM Mono, monospace', fontSize: '0.68rem',
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                  color: 'var(--slate-500)', textAlign: 'center',
                  borderBottom: '1px solid var(--sand-300)',
                  borderLeft: '2px solid var(--sand-300)',
                }}>
                  {month}
                </th>
              ))}
            </tr>
            <tr>
              <th style={{ position: 'sticky', left: 0, zIndex: 3, background: 'var(--sand-100)', borderBottom: '1px solid var(--sand-300)' }} />
              {deltaWeeks.map((wk, i) => {
                const isFirst = i === 0 || getMonth(deltaWeeks[i-1].label) !== getMonth(wk.label)
                return (
                  <th key={wk.shortLabel} style={{
                    background: 'var(--sand-100)',
                    padding: '0.3rem 0.2rem',
                    fontFamily: 'DM Mono, monospace', fontSize: '0.58rem',
                    color: 'var(--slate-400)', textAlign: 'center',
                    borderBottom: '1px solid var(--sand-300)',
                    borderLeft: isFirst ? '2px solid var(--sand-300)' : 'none',
                    minWidth: '48px',
                  }}>
                    {wk.shortLabel}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {/* Team avg delta */}
            <tr style={{ background: 'var(--sand-50)' }}>
              <td style={{
                position: 'sticky', left: 0, zIndex: 1, background: 'var(--sand-50)',
                padding: '0.5rem 0.75rem',
                fontFamily: 'DM Mono, monospace', fontSize: '0.72rem',
                fontWeight: 600, color: 'var(--slate-600)',
                borderBottom: '2px solid var(--sand-300)',
              }}>
                Team Average
              </td>
              {deltaWeeks.map((wk, i) => {
                const isFirst = i === 0 || getMonth(deltaWeeks[i-1].label) !== getMonth(wk.label)
                const val = teamDeltas[wk.shortLabel]
                const { bg, text } = deltaColor(val)
                return (
                  <td key={wk.shortLabel} style={{
                    textAlign: 'center', padding: '0.4rem 0.25rem',
                    borderBottom: '2px solid var(--sand-300)',
                    borderLeft: isFirst ? '2px solid var(--sand-300)' : 'none',
                  }}>
                    {val !== null ? (
                      <span style={{
                        display: 'inline-block',
                        background: bg, color: text,
                        fontFamily: 'DM Mono, monospace', fontSize: '0.68rem',
                        fontWeight: 600, padding: '2px 5px', borderRadius: '3px',
                      }}>
                        {fmtDelta(val)}
                      </span>
                    ) : <span style={{ color: 'var(--slate-200)', fontSize: '0.65rem' }}>—</span>}
                  </td>
                )
              })}
            </tr>

            {/* Resources */}
            {filtered.map((r, ri) => (
              <tr key={r.name} style={{ background: ri % 2 === 0 ? 'white' : 'var(--sand-50)' }}>
                <td style={{
                  position: 'sticky', left: 0, zIndex: 1,
                  background: ri % 2 === 0 ? 'white' : 'var(--sand-50)',
                  padding: '0.45rem 0.75rem',
                  fontFamily: 'Lora, serif', fontSize: '0.78rem',
                  color: 'var(--slate-800)',
                  borderBottom: '1px solid var(--sand-200)',
                }}>
                  {r.name}
                </td>
                {deltaWeeks.map((wk, i) => {
                  const isFirst = i === 0 || getMonth(deltaWeeks[i-1].label) !== getMonth(wk.label)
                  const val = r.deltas[wk.shortLabel]
                  const { bg, text } = deltaColor(val)
                  return (
                    <td key={wk.shortLabel} style={{
                      textAlign: 'center', padding: '0.35rem 0.2rem',
                      borderBottom: '1px solid var(--sand-200)',
                      borderLeft: isFirst ? '2px solid var(--sand-300)' : 'none',
                    }}>
                      {val !== null ? (
                        <span style={{
                          display: 'inline-block',
                          background: bg, color: text,
                          fontFamily: 'DM Mono, monospace', fontSize: '0.65rem',
                          fontWeight: 500, padding: '1px 4px', borderRadius: '3px',
                        }}>
                          {fmtDelta(val)}
                        </span>
                      ) : <span style={{ color: 'var(--slate-200)', fontSize: '0.62rem' }}>—</span>}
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

function getMonth(label) {
  if (!label) return ''
  return label.split('/')[0]
}
