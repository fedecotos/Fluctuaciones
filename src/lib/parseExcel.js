import * as XLSX from 'xlsx'

// Convert Excel serial date to readable label
function excelDateToLabel(serial) {
  if (!serial || typeof serial !== 'number') return String(serial || '')
  const date = new Date(Math.round((serial - 25569) * 86400 * 1000))
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function parsePercent(val) {
  if (val === null || val === undefined || val === '') return null
  if (typeof val === 'number') {
    // If < 2, treat as decimal (0.909 = 90.9%)
    if (val < 2) return val
    // Otherwise treat as percentage number (90.9 = 90.9%)
    return val / 100
  }
  if (typeof val === 'string') {
    const clean = val.replace(',', '.').replace('%', '').trim()
    const num = parseFloat(clean)
    if (isNaN(num)) return null
    return num / 100
  }
  return null
}

export function parseWorkbook(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result)
        const wb = XLSX.read(data, { type: 'array', cellDates: false })

        const result = {
          weeks: [],
          resources: [],
          weeklyMetrics: {},
          scorecard: [],
          fluctuation: [],
          monthly: {},
          fto: [],
          rawInput: [],
        }

        // ── Parse Input sheet ──────────────────────────────────────────
        const inputSheet = wb.Sheets['Input'] || wb.Sheets['📥 Input']
        if (!inputSheet) throw new Error('Could not find "Input" sheet in the workbook.')

        const inputData = XLSX.utils.sheet_to_json(inputSheet, { header: 1, defval: null })

        // Row index 3 (0-based) = row 4 = headers with week date ranges
        const headerRow = inputData[3] || []
        // Col 0 = Person Name, Col 1 = Spacer, Col 2+ = weeks, last col = Total
        const weekCols = []
        for (let c = 2; c < headerRow.length - 1; c++) {
          const hdr = headerRow[c]
          if (hdr) {
            const label = typeof hdr === 'string'
              ? hdr.split('\n')[0].trim()
              : String(hdr)
            weekCols.push({ col: c, label, shortLabel: `W${String(weekCols.length + 1).padStart(2, '0')}` })
          }
        }
        result.weeks = weekCols

        // Data rows start at index 4 (row 5)
        for (let r = 4; r < inputData.length; r++) {
          const row = inputData[r]
          if (!row) continue
          const name = row[0]
          if (!name || typeof name !== 'string' || name.startsWith('=') || name.trim() === '') continue

          const weekValues = {}
          let hasAnyData = false
          for (const wk of weekCols) {
            const raw = row[wk.col]
            const pct = parsePercent(raw)
            weekValues[wk.shortLabel] = pct
            if (pct !== null && pct > 0) hasAnyData = true
          }
          if (!hasAnyData) continue

          result.resources.push({ name, weeks: weekValues })
        }

        // ── Parse Paste Here / raw upload sheet ────────────────────────
        const pasteSheet = wb.Sheets['Paste Here'] || wb.Sheets['📋 Paste Here']
        if (pasteSheet) {
          const pasteData = XLSX.utils.sheet_to_json(pasteSheet, { header: 1, defval: null })
          result.rawInput = pasteData
        }

        // ── Parse FTO Weekly ───────────────────────────────────────────
        const ftoSheet = wb.Sheets['FTO Weekly'] || wb.Sheets['📅 FTO Weekly']
        if (ftoSheet) {
          const ftoData = XLSX.utils.sheet_to_json(ftoSheet, { header: 1, defval: null })
          // Row 4 (index 4) = data row "Total FTO Hours"
          const ftoRow = ftoData[4] || []
          const ftoValues = {}
          for (let i = 0; i < weekCols.length; i++) {
            const val = ftoRow[1 + i] // FTO starts at col B (index 1)
            ftoValues[weekCols[i].shortLabel] = typeof val === 'number' ? val : null
          }
          result.fto = ftoValues
        }

        // ── Compute weekly metrics from resources ─────────────────────
        for (const wk of weekCols) {
          const vals = result.resources
            .map(r => r.weeks[wk.shortLabel])
            .filter(v => v !== null && v > 0)

          if (vals.length === 0) {
            result.weeklyMetrics[wk.shortLabel] = null
            continue
          }

          const avg = vals.reduce((a, b) => a + b, 0) / vals.length
          const sorted = [...vals].sort((a, b) => a - b)
          const mean = avg
          const variance = vals.reduce((sum, v) => sum + (v - mean) ** 2, 0) / vals.length
          const stddev = Math.sqrt(variance)

          // Bands
          const band = (lo, hi) => vals.filter(v =>
            (lo === null ? true : v >= lo) && (hi === null ? true : v < hi)
          ).length

          result.weeklyMetrics[wk.shortLabel] = {
            avg,
            stddev,
            highest: sorted[sorted.length - 1],
            lowest: sorted[0],
            onTarget: vals.filter(v => v >= 0.85).length,
            belowTarget: vals.filter(v => v < 0.85).length,
            count: vals.length,
            bands: {
              zero:      vals.filter(v => v === 0).length,
              lt10:      band(0.001, 0.10),
              b10_25:    band(0.10, 0.25),
              b25_50:    band(0.25, 0.50),
              b50_75:    band(0.50, 0.75),
              b75_90:    band(0.75, 0.90),
              b90_100:   vals.filter(v => v >= 0.90 && v <= 1.0).length,
              over100:   vals.filter(v => v > 1.0).length,
            },
            // Top 5 / Bottom 5 names
            top5: result.resources
              .map(r => ({ name: r.name, val: r.weeks[wk.shortLabel] }))
              .filter(x => x.val !== null && x.val > 0)
              .sort((a, b) => b.val - a.val)
              .slice(0, 5),
            bottom5: result.resources
              .map(r => ({ name: r.name, val: r.weeks[wk.shortLabel] }))
              .filter(x => x.val !== null && x.val > 0)
              .sort((a, b) => a.val - b.val)
              .slice(0, 5),
            fto: result.fto[wk.shortLabel] || null,
          }
        }

        // ── Compute scorecard ──────────────────────────────────────────
        result.scorecard = result.resources.map(r => {
          const vals = Object.values(r.weeks).filter(v => v !== null && v > 0)
          if (vals.length === 0) return { name: r.name, avg: null, status: 'No Data' }

          const avg = vals.reduce((a, b) => a + b, 0) / vals.length
          const min = Math.min(...vals)
          const max = Math.max(...vals)
          const variance = vals.reduce((sum, v) => sum + (v - avg) ** 2, 0) / vals.length
          const stddev = Math.sqrt(variance)
          const wksOn = vals.filter(v => v >= 0.85).length
          const wksOff = vals.filter(v => v < 0.85).length

          // Trend: last 4 avg - first 4 avg
          const wkKeys = result.weeks.map(w => w.shortLabel)
          const first4 = wkKeys.slice(0, 4).map(k => r.weeks[k]).filter(v => v !== null && v > 0)
          const last4  = wkKeys.slice(-4).map(k => r.weeks[k]).filter(v => v !== null && v > 0)
          const trend = first4.length && last4.length
            ? (last4.reduce((a,b) => a+b,0)/last4.length) - (first4.reduce((a,b) => a+b,0)/first4.length)
            : null

          // Status
          let status = 'Below'
          if (avg > 1.0) status = 'Over 100%'
          else if (avg >= 0.9) status = 'Strong'
          else if (avg >= 0.85) status = 'On Target'
          else if (avg >= 0.75) status = 'Near'

          // Best/Worst week
          let bestWeek = null, worstWeek = null, bestVal = -Infinity, worstVal = Infinity
          for (const wk of result.weeks) {
            const v = r.weeks[wk.shortLabel]
            if (v !== null && v > 0) {
              if (v > bestVal)  { bestVal = v;  bestWeek = wk.label }
              if (v < worstVal) { worstVal = v; worstWeek = wk.label }
            }
          }

          return { name: r.name, avg, min, max, range: max - min, stddev, wksOn, wksOff, trend, status, bestWeek, worstWeek, weeks: r.weeks }
        }).sort((a, b) => (b.avg || 0) - (a.avg || 0))

        // ── Compute monthly rollup ─────────────────────────────────────
        const monthGroups = {}
        for (const wk of weekCols) {
          // Parse month from label like "03/02/2025 - 03/08/2025"
          const parts = wk.label.split(' - ')[0].split('/')
          if (parts.length >= 2) {
            const monthNum = parseInt(parts[0])
            const months = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
            const mLabel = months[monthNum] || `M${monthNum}`
            if (!monthGroups[mLabel]) monthGroups[mLabel] = []
            monthGroups[mLabel].push(wk.shortLabel)
          }
        }

        for (const [month, wkKeys] of Object.entries(monthGroups)) {
          result.monthly[month] = result.resources.map(r => {
            const vals = wkKeys.map(k => r.weeks[k]).filter(v => v !== null && v > 0)
            const avg = vals.length ? vals.reduce((a,b) => a+b,0) / vals.length : null
            return { name: r.name, avg }
          })
        }

        // ── Fluctuation ────────────────────────────────────────────────
        result.fluctuation = result.resources.map(r => {
          const deltas = {}
          for (let i = 1; i < result.weeks.length; i++) {
            const prev = r.weeks[result.weeks[i-1].shortLabel]
            const curr = r.weeks[result.weeks[i].shortLabel]
            if (prev !== null && curr !== null && prev > 0 && curr > 0) {
              deltas[result.weeks[i].shortLabel] = curr - prev
            } else {
              deltas[result.weeks[i].shortLabel] = null
            }
          }
          return { name: r.name, deltas }
        })

        resolve(result)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}
