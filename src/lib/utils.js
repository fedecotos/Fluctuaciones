export function fmt(val, decimals = 1) {
  if (val === null || val === undefined) return '—'
  return (val * 100).toFixed(decimals) + '%'
}

export function fmtDelta(val) {
  if (val === null || val === undefined) return '—'
  const pct = (val * 100).toFixed(1)
  return val >= 0 ? `+${pct}%` : `${pct}%`
}

export function fmtHours(val) {
  if (val === null || val === undefined) return '—'
  return val % 1 === 0 ? val.toString() : val.toFixed(1)
}

export function statusBadge(status) {
  const map = {
    'Strong':    'badge-strong',
    'Over 100%': 'badge-over',
    'On Target': 'badge-ontarget',
    'Near':      'badge-near',
    'Below':     'badge-below',
    'No Data':   'badge-nodata',
  }
  return map[status] || 'badge-nodata'
}

export function utilColor(val) {
  if (val === null || val === undefined) return '#f0ead8'
  if (val > 1.0)  return '#bfdbfe'  // over 100% - blue
  if (val >= 0.90) return '#bbf7d0' // 90-100% - green
  if (val >= 0.85) return '#d1fae5' // 85-90% - light green
  if (val >= 0.75) return '#fef08a' // 75-85% - yellow
  if (val >= 0.50) return '#fed7aa' // 50-75% - orange
  if (val >= 0.25) return '#fca5a5' // 25-50% - light red
  if (val > 0)    return '#f87171'  // <25% - red
  return '#e5e7eb'                   // zero - gray
}

export function utilTextColor(val) {
  if (val === null || val === undefined) return '#7d6b43'
  if (val > 1.0)  return '#1e40af'
  if (val >= 0.85) return '#166534'
  if (val >= 0.75) return '#713f12'
  if (val >= 0.50) return '#9a3412'
  return '#991b1b'
}

export function getMonthFromWeekLabel(label) {
  if (!label) return ''
  const parts = label.split('/')[0]
  const monthNum = parseInt(parts)
  const months = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  return months[monthNum] || ''
}

// Group weeks by month for display headers
export function groupWeeksByMonth(weeks) {
  const groups = {}
  const order = []
  for (const wk of weeks) {
    const m = getMonthFromWeekLabel(wk.label)
    if (!groups[m]) { groups[m] = []; order.push(m) }
    groups[m].push(wk)
  }
  return { groups, order }
}
