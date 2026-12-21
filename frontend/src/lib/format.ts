const moneyFormatters = new Map<string, Intl.NumberFormat>()

/** Prices come from the server in the order's currency; never converted in the browser. */
export function formatMoney(value: number, currency = 'EGP'): string {
  const key = currency
  let formatter = moneyFormatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
    moneyFormatters.set(key, formatter)
  }
  // Whole amounts stay clean; anything with piastres keeps both digits.
  const rounded = Math.round(value * 100) / 100
  const text = formatter.format(rounded)
  return Number.isInteger(rounded) ? text : text.replace(/([.,]\d)$/, '$10')
}


export function formatPriceRange(min: number, max: number, currency = 'EGP'): string {
  if (!min && !max) return ''
  if (max > min) return `${formatMoney(min, currency)} – ${formatMoney(max, currency)}`
  return formatMoney(min, currency)
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

/** "3 days ago" for order lists; falls back to the date beyond a month. */
export function relativeDate(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const diff = Date.now() - date.getTime()
  const day = 86_400_000
  if (diff < 60_000) return 'just now'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} min ago`
  if (diff < day) return `${Math.floor(diff / 3_600_000)} h ago`
  if (diff < day * 30) return `${Math.floor(diff / day)} d ago`
  return formatDate(value)
}

export function maskAccount(accountNumber: string): string {
  const digits = accountNumber.replace(/\s/g, '')
  if (digits.length <= 4) return `•••• ${digits}`
  return `•••• ${digits.slice(-4)}`
}
