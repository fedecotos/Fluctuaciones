import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { fmt, fmtDelta, fmtHours, utilColor, utilTextColor, groupWeeksByMonth } from '../lib/utils'

const BAND_DEFS = [
  { key: 'zero',    label: '0%',            color: '#f3f4f6', text: '#6b7280' },
  { key: 'lt10',    label: '>0% – <10%',    color: '#fee2e2', text: '#991b1b' },
  { key: 'b10_25',  label: '10% – <25%',    color: '#fecaca', text: '#991b1b' },
  { key: 'b25_50',  label: '25% – <50%',    color: '#fed7aa', text: '#9a3412' },
  { key: 'b50_75',  label: '50% – <75%',    color: '#fef08a', text: '#713f12' },
  { key: 'b75_90',  label: '75% – <90%',    color: '#bbf7d0', text: '#166534' },
  { key: 'b90_100', label: '90% – 100%',    color: '#6ee7b7', text: '#065f46' },
  { key: 'over100', label: '>100%',          color: '#bfdbfe', text: '#1e40af' },
]

function WeekCell({ wk, metric, field, fmt: fmtFn = fmt, bold }) {
  const val = metric?.[field]
  return (
    <td style={{
      padding: '0.5rem 0.6rem',
      fontFamily: 'DM Mono, monospace',
      fontSize: '0.75rem',
      textAlign: 'center',
      color: val !== null && val !== undefined ? 'var(--slate-800)' : 'var(--slate-300)',
      fontWeight: bold ? 600 : 400,
      borderBottom: '1px solid var(--sand-200)',
      whiteSpace: 'nowrap',
    }}>
      {val !== null && val !== undefined ? fmtFn(val) : '—'}
    </td>
  )
}

function ExpandRow({ label, items, fmtVal, isExpanded, onToggle, accent }) {
  return (
    <>
      <tr
        style={{ cursor: 'pointer', background: accent + '22' }}
        onClick={onToggle}
      >
        <td style={{
          padding: '0.55rem 0.75rem',
          fontFamily: 'DM Mono, monospace',
          fontSize: '0.72rem',
          fontWeight: 600,
          color: accent,
          letterSpacing: '0.02em',
          borderBottom: '1px solid var(--sand-200)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          userSelect: 'none',
        }}>
          {isExpanded
            ? <ChevronDown size={13} strokeWidth={2} />
            : <ChevronRight size={13} strokeWidth={2} />
          }
          {label}
        </td>
        {items.weeks.map(wk => {
          const val = items.data[wk.shortLabel]?.headerVal
          return (
            <td key={wk.shortLabel} style={{
              padding: '0.5rem 0.6rem',
              fontFamily: 'DM Mono, monospace',
              fontSize: '0.75rem',
              textAlign: 'center',
              color: 'var(--slate-800)',
              fontWeight: 600,
              borderBottom: '1px solid var(--sand-200)',
              background: accent + '11',
            }}>
              {val !== null && val !== undefined ? fmtVal(val) : '—'}
            </td>
          )
        })}
      </tr>
      {isExpanded && items.rows.map((row, ri) => (
        <tr key={ri} style={{ background: accent + '08' }}>
          <td style={{
            padding: '0.45rem 0.75rem 0.45rem 2rem',
            fontFamily: 'Lora, serif',
            fontSize: '0.78rem',
            color: 'var(--slate-600)',
            fontStyle: 'italic',
            borderBottom: '1px solid var(--sand-200)',
          }}>
            {ri + 1}. {row.label}
          </td>
          {items.weeks.map(wk => {
            const entry = row.data[wk.shortLabel]
            return (
              <td key={wk.shortLabel} style={{
                padding: '0.45rem 0.6rem',
                fontFamily: 'DM Mono, monospace',
                fontSize: '0.72rem',
                textAlign: 'left',
                color: 'var(--slate-600)',
                borderBottom: '1px solid var(--sand-200)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                maxWidth: '120px',
              }}>
                {entry ? `${entry.name}  ${fmt(entry.val)}` : '—'}
              </td>
            )
          })}
        </tr>
      ))}
    </>
  )
}

export default function WeeklySummary({ data }) {
  const [showTop, setShowTop] = useState(false)
  const [showBottom, setShowBottom] = useState(false)

  const { weeks, weeklyMetrics } = data
  const { groups, order } = groupWeeksByMonth(weeks)

  // Build expand data structures
  const topData = {
    weeks,
    data: Object.fromEntries(weeks.map(wk => [wk.shortLabel, { headerVal: weeklyMetrics[wk.shortLabel]?.highest }])),
    rows: [0,1,2,3,4].map(rank => ({
      label: `#${rank+1}`,
      data: Object.fromEntries(weeks.map(wk => {
        const entry = weeklyMetrics[wk.shortLabel]?.top5?.[rank]
        return [wk.shortLabel, entry || null]
      }))
    }))
  }

  const bottomData = {
    weeks,
    data: Object.fromEntries(weeks.map(wk => [wk.shortLabel, { headerVal: weeklyMetrics[wk.shortLabel]?.lowest }])),
    rows: [0,1,2,3,4].map(rank => ({
      label: `#${rank+1}`,
      data: Object.fromEntries(weeks.map(wk => {
        const entry = weeklyMetrics[wk.shortLabel]?.bottom5?.[rank]
        return [wk.shortLabel, entry || null]
      }))
    }))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

      {/* Core metrics table */}
      <section>
        <p className="section-header">Core Metrics</p>
        <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid var(--sand-200)', background: 'white' }}>
          <table className="data-table" style={{ minWidth: '800px' }}>
            <thead>
              <tr>
                <th style={{ width: '200px', position: 'sticky', left: 0, background: 'var(--sand-100)', zIndex: 2 }}>Metric</th>
                {order.map(month => (
                  <th
                    key={month}
                    colSpan={groups[month].length}
                    style={{ textAlign: 'center', borderLeft: '2px solid var(--sand-300)', background: 'var(--sand-100)' }}
                  >
                    {month}
                  </th>
                ))}
              </tr>
              <tr>
                <th style={{ position: 'sticky', left: 0, background: 'var(--sand-100)', zIndex: 2 }}></th>
                {weeks.map((wk, i) => {
                  const isFirst = i === 0 || getMonthFromLabel(weeks[i-1].label) !== getMonthFromLabel(wk.label)
                  return (
                    <th key={wk.shortLabel} style={{
                      textAlign: 'center',
                      minWidth: '80px',
                      borderLeft: isFirst ? '2px solid var(--sand-300)' : 'none',
                      fontSize: '0.6rem',
                      letterSpacing: '0.04em',
                      fontWeight: 400,
                      color: 'var(--slate-500)',
                    }}>
                      {wk.shortLabel}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {/* Team Average */}
              <tr style={{ background: '#f0fdf4' }}>
                <td style={{
                  padding: '0.55rem 0.75rem',
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  color: '#166534',
                  borderBottom: '1px solid var(--sand-200)',
                  position: 'sticky', left: 0, background: '#f0fdf4', zIndex: 1,
                }}>
                  Team Average
                </td>
                {weeks.map(wk => {
                  const avg = weeklyMetrics[wk.shortLabel]?.avg
                  return (
                    <td key={wk.shortLabel} style={{
                      padding: '0.5rem 0.6rem',
                      textAlign: 'center',
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: avg ? utilTextColor(avg) : 'var(--slate-300)',
                      background: avg ? utilColor(avg) + '66' : 'transparent',
                      borderBottom: '1px solid var(--sand-200)',
                    }}>
                      {avg ? fmt(avg) : '—'}
                    </td>
                  )
                })}
              </tr>

              {/* Std Dev */}
              <MetricRow label="Std Dev" weeks={weeks} metrics={weeklyMetrics} field="stddev" fmtFn={fmt} muted />

              {/* Highest — expandable */}
              <ExpandRow
                label="Highest"
                items={topData}
                fmtVal={fmt}
                isExpanded={showTop}
                onToggle={() => setShowTop(!showTop)}
                accent="var(--clay-600)"
              />

              {/* Lowest — expandable */}
              <ExpandRow
                label="Lowest (active)"
                items={bottomData}
                fmtVal={fmt}
                isExpanded={showBottom}
                onToggle={() => setShowBottom(!showBottom)}
                accent="var(--clay-400)"
              />

              {/* On target / Below */}
              <MetricRow label="On Target (>= 85%)" weeks={weeks} metrics={weeklyMetrics} field="onTarget" fmtFn={v => String(v)} accent="#166534" bg="#f0fdf4" />
              <MetricRow label="Below Target (< 85%)" weeks={weeks} metrics={weeklyMetrics} field="belowTarget" fmtFn={v => String(v)} accent="#991b1b" bg="#fff1f2" />
            </tbody>
          </table>
        </div>
      </section>

      {/* Band distribution */}
      <section>
        <p className="section-header">Utilization Band Distribution  ·  resources per week</p>
        <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid var(--sand-200)', background: 'white' }}>
          <table className="data-table" style={{ minWidth: '800px' }}>
            <thead>
              <tr>
                <th style={{ width: '200px', position: 'sticky', left: 0, background: 'var(--sand-100)', zIndex: 2 }}>Band</th>
                {order.map(month => (
                  <th key={month} colSpan={groups[month].length} style={{ textAlign: 'center', borderLeft: '2px solid var(--sand-300)' }}>{month}</th>
                ))}
              </tr>
              <tr>
                <th style={{ position: 'sticky', left: 0, background: 'var(--sand-100)', zIndex: 2 }}></th>
                {weeks.map((wk, i) => {
                  const isFirst = i === 0 || getMonthFromLabel(weeks[i-1].label) !== getMonthFromLabel(wk.label)
                  return (
                    <th key={wk.shortLabel} style={{
                      textAlign: 'center', minWidth: '56px',
                      borderLeft: isFirst ? '2px solid var(--sand-300)' : 'none',
                      fontSize: '0.6rem', letterSpacing: '0.04em', fontWeight: 400, color: 'var(--slate-500)',
                    }}>
                      {wk.shortLabel}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {BAND_DEFS.map(band => (
                <tr key={band.key}>
                  <td style={{
                    padding: '0.5rem 0.75rem',
                    fontFamily: 'DM Mono, monospace',
                    fontSize: '0.72rem',
                    fontWeight: 500,
                    color: band.text,
                    background: band.color + '55',
                    borderBottom: '1px solid var(--sand-200)',
                    position: 'sticky', left: 0, zIndex: 1,
                  }}>
                    {band.label}
                  </td>
                  {weeks.map(wk => {
                    const val = weeklyMetrics[wk.shortLabel]?.bands?.[band.key]
                    return (
                      <td key={wk.shortLabel} style={{
                        padding: '0.5rem 0.6rem',
                        textAlign: 'center',
                        fontFamily: 'DM Mono, monospace',
                        fontSize: '0.78rem',
                        fontWeight: val > 0 ? 600 : 400,
                        color: val > 0 ? band.text : 'var(--slate-300)',
                        background: val > 0 ? band.color + '44' : 'transparent',
                        borderBottom: '1px solid var(--sand-200)',
                      }}>
                        {val !== undefined ? val : '—'}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FTO */}
      <section>
        <p className="section-header">FTO Hours  ·  team total per week</p>
        <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid var(--sand-200)', background: 'white' }}>
          <table className="data-table" style={{ minWidth: '800px' }}>
            <thead>
              <tr>
                <th style={{ width: '200px', position: 'sticky', left: 0, background: 'var(--sand-100)', zIndex: 2 }}></th>
                {order.map(month => (
                  <th key={month} colSpan={groups[month].length} style={{ textAlign: 'center', borderLeft: '2px solid var(--sand-300)' }}>{month}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{
                  padding: '0.55rem 0.75rem',
                  fontFamily: 'DM Mono, monospace',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  color: 'var(--slate-700)',
                  position: 'sticky', left: 0, background: 'white', zIndex: 1,
                  borderBottom: '1px solid var(--sand-200)',
                }}>
                  Total FTO Hours
                </td>
                {weeks.map(wk => {
                  const val = data.fto?.[wk.shortLabel]
                  return (
                    <td key={wk.shortLabel} style={{
                      padding: '0.5rem 0.6rem',
                      textAlign: 'center',
                      fontFamily: 'DM Mono, monospace',
                      fontSize: '0.78rem',
                      color: val ? 'var(--clay-600)' : 'var(--slate-300)',
                      fontWeight: val ? 600 : 400,
                      borderBottom: '1px solid var(--sand-200)',
                    }}>
                      {val !== null && val !== undefined ? fmtHours(val) : '—'}
                    </td>
                  )
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

function MetricRow({ label, weeks, metrics, field, fmtFn = fmt, muted, accent, bg }) {
  return (
    <tr style={{ background: bg || 'white' }}>
      <td style={{
        padding: '0.55rem 0.75rem',
        fontFamily: 'DM Mono, monospace',
        fontSize: '0.72rem',
        fontWeight: muted ? 400 : 500,
        color: accent || (muted ? 'var(--slate-400)' : 'var(--slate-700)'),
        borderBottom: '1px solid var(--sand-200)',
        position: 'sticky', left: 0,
        background: bg || 'white',
        zIndex: 1,
      }}>
        {label}
      </td>
      {weeks.map(wk => {
        const val = metrics[wk.shortLabel]?.[field]
        return (
          <td key={wk.shortLabel} style={{
            padding: '0.5rem 0.6rem',
            textAlign: 'center',
            fontFamily: 'DM Mono, monospace',
            fontSize: '0.75rem',
            color: val !== null && val !== undefined ? (accent || 'var(--slate-700)') : 'var(--slate-300)',
            borderBottom: '1px solid var(--sand-200)',
          }}>
            {val !== null && val !== undefined ? fmtFn(val) : '—'}
          </td>
        )
      })}
    </tr>
  )
}

function getMonthFromLabel(label) {
  if (!label) return ''
  return label.split('/')[0]
}
