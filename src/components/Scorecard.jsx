import { useState } from 'react'
import { ChevronUp, ChevronDown, Search } from 'lucide-react'
import { fmt, fmtDelta, statusBadge } from '../lib/utils'

export default function Scorecard({ data }) {
  const [sort, setSort] = useState({ field: 'avg', dir: 'desc' })
  const [search, setSearch] = useState('')

  const sorted = [...data.scorecard]
    .filter(r => r.name && r.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const av = a[sort.field] ?? -Infinity
      const bv = b[sort.field] ?? -Infinity
      return sort.dir === 'desc' ? bv - av : av - bv
    })

  function toggle(field) {
    setSort(s => s.field === field
      ? { field, dir: s.dir === 'desc' ? 'asc' : 'desc' }
      : { field, dir: 'desc' }
    )
  }

  function SortIcon({ field }) {
    if (sort.field !== field) return <span style={{ opacity: 0.2 }}><ChevronDown size={10} /></span>
    return sort.dir === 'desc'
      ? <ChevronDown size={10} color="var(--clay-500)" />
      : <ChevronUp size={10} color="var(--clay-500)" />
  }

  const cols = [
    { field: 'avg',    label: 'Avg %',       fmt: fmt },
    { field: 'min',    label: 'Min %',        fmt: fmt },
    { field: 'max',    label: 'Max %',        fmt: fmt },
    { field: 'range',  label: 'Range',        fmt: fmt },
    { field: 'wksOn',  label: 'Wks ≥ 85%',   fmt: v => String(v) },
    { field: 'wksOff', label: 'Wks < 85%',   fmt: v => String(v) },
    { field: 'trend',  label: 'Trend',        fmt: fmtDelta },
    { field: 'stddev', label: 'Volatility',   fmt: fmt },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Search */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          position: 'relative',
          width: '260px',
        }}>
          <Search size={14} color="var(--slate-400)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search resource..."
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
              color: 'var(--slate-800)',
              background: 'white',
              border: '1px solid var(--sand-300)',
              borderRadius: '7px',
              outline: 'none',
            }}
          />
        </div>
        <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '0.7rem', color: 'var(--slate-400)', letterSpacing: '0.04em' }}>
          {sorted.length} resources
        </span>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid var(--sand-200)', background: 'white' }}>
        <table className="data-table" style={{ minWidth: '900px' }}>
          <thead>
            <tr>
              <th style={{ position: 'sticky', left: 0, background: 'var(--sand-100)', zIndex: 2, width: '220px' }}>
                Resource
              </th>
              <th>Status</th>
              {cols.map(col => (
                <th key={col.field} style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => toggle(col.field)}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px', justifyContent: 'center' }}>
                    {col.label}
                    <SortIcon field={col.field} />
                  </span>
                </th>
              ))}
              <th>Best Week</th>
              <th>Worst Week</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((r, i) => (
              <tr key={r.name} style={{ background: i % 2 === 0 ? 'white' : 'var(--sand-50)' }}>
                <td style={{
                  fontFamily: 'Lora, serif',
                  fontSize: '0.82rem',
                  fontWeight: 500,
                  color: 'var(--slate-900)',
                  position: 'sticky', left: 0,
                  background: i % 2 === 0 ? 'white' : 'var(--sand-50)',
                  zIndex: 1,
                }}>
                  {r.name}
                </td>
                <td style={{ textAlign: 'center' }}>
                  <span className={`badge ${statusBadge(r.status)}`}>{r.status}</span>
                </td>
                {cols.map(col => {
                  const val = r[col.field]
                  let color = 'var(--slate-700)'
                  if (col.field === 'trend' && val !== null) {
                    color = val > 0 ? '#166534' : val < 0 ? '#991b1b' : 'var(--slate-500)'
                  }
                  return (
                    <td key={col.field} style={{ textAlign: 'center', color }}>
                      {val !== null && val !== undefined ? col.fmt(val) : '—'}
                    </td>
                  )
                })}
                <td style={{ fontSize: '0.7rem', color: 'var(--slate-500)', whiteSpace: 'nowrap' }}>
                  {r.bestWeek ? r.bestWeek.split(' - ')[0] : '—'}
                </td>
                <td style={{ fontSize: '0.7rem', color: 'var(--slate-500)', whiteSpace: 'nowrap' }}>
                  {r.worstWeek ? r.worstWeek.split(' - ')[0] : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
