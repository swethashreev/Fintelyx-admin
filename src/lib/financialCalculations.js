export function toNumber(value) {
  if (value === null || value === undefined || value === '') return 0
  const cleaned = typeof value === 'string' ? value.replace(/[,₹\s]/g, '') : value
  const num = Number(cleaned)
  return Number.isFinite(num) ? num : 0
}

export function formatINR(value) {
  const num = toNumber(value)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num)
}

export function maskSensitiveValue(value) {
  if (value === null || value === undefined || value === '') return '—'
  const str = String(value).trim()
  if (str.length <= 4) return '••••'
  return `${'•'.repeat(Math.min(str.length - 4, 8))}${str.slice(-4)}`
}

export function isSensitiveKey(key) {
  const k = String(key || '').toLowerCase()
  return (
    k.includes('pan') ||
    k.includes('aadhaar') ||
    k.includes('aadhar') ||
    k.includes('folio') ||
    k.includes('account_no') ||
    k.includes('account_number')
  )
}

export function calculateFutureValue(presentValue, inflationRatePct, years) {
  const pv = toNumber(presentValue)
  const r = toNumber(inflationRatePct) / 100
  const n = toNumber(years)
  if (pv <= 0 || n <= 0) return pv
  return pv * Math.pow(1 + r, n)
}

export function calculateIndicativeSip(futureValue, existingCorpus, annualReturnPct, years) {
  const fv = toNumber(futureValue)
  const corpus = toNumber(existingCorpus)
  const rAnnual = toNumber(annualReturnPct) / 100
  const nYears = toNumber(years)
  const months = nYears * 12
  if (months <= 0) return 0

  const grownCorpus = corpus * Math.pow(1 + rAnnual, nYears)
  const shortfall = Math.max(0, fv - grownCorpus)
  if (shortfall === 0) return 0

  const rMonthly = rAnnual / 12
  if (rMonthly === 0) return shortfall / months
  return (shortfall * rMonthly) / (Math.pow(1 + rMonthly, months) - 1)
}

/**
 * Safely computes summary totals from a section snapshot object or array of rows.
 * Never mutates source values and handles missing keys gracefully.
 */
export function computeSectionSummary(sectionNumber, snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return []

  const rows = Array.isArray(snapshot)
    ? snapshot
    : Array.isArray(snapshot.entries)
    ? snapshot.entries
    : Array.isArray(snapshot.items)
    ? snapshot.items
    : [snapshot]

  switch (Number(sectionNumber)) {
    case 2: {
      const selfGross = rows.reduce((s, r) => s + toNumber(r?.self_gross), 0)
      const spouseGross = rows.reduce((s, r) => s + toNumber(r?.spouse_gross), 0)
      const netApprox = rows.reduce((s, r) => s + toNumber(r?.net_approx), 0)
      return [
        { label: 'Total Gross – Self', value: formatINR(selfGross) },
        { label: 'Total Gross – Spouse', value: formatINR(spouseGross) },
        { label: 'Net Approx Income', value: formatINR(netApprox) },
      ]
    }
    case 3: {
      const totalExpenses = rows.reduce((s, r) => s + toNumber(r?.amount), 0)
      return [{ label: 'Total Monthly Expenses', value: formatINR(totalExpenses) }]
    }
    case 4: {
      const totalAssets = rows.reduce((s, r) => s + toNumber(r?.current_value), 0)
      return [{ label: 'Total Assets', value: formatINR(totalAssets) }]
    }
    case 5: {
      const totalLiabilities = rows.reduce((s, r) => s + toNumber(r?.outstanding_balance), 0)
      const totalEmi = rows.reduce((s, r) => s + toNumber(r?.emi), 0)
      return [
        { label: 'Total Liabilities', value: formatINR(totalLiabilities) },
        { label: 'Total Monthly EMI', value: formatINR(totalEmi) },
      ]
    }
    case 7: {
      const totalPortfolio = rows.reduce((s, r) => {
        const direct = toNumber(r?.current_value)
        if (direct > 0) return s + direct
        return s + toNumber(r?.units_qty) * toNumber(r?.current_nav_price)
      }, 0)
      return [{ label: 'Total Portfolio Value', value: formatINR(totalPortfolio) }]
    }
    case 9: {
      const totalTarget = rows.reduce((s, r) => s + toNumber(r?.target_amount_today), 0)
      const totalFv = rows.reduce((s, r) => s + toNumber(r?.future_value_required), 0)
      return [
        { label: "Total Target (Today's Value)", value: formatINR(totalTarget) },
        { label: 'Total Future Value Required', value: formatINR(totalFv) },
      ]
    }
    default:
      return []
  }
}
