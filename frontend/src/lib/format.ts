/**
 * A API trabalha com centavos (inteiros) para nao perder precisao com ponto
 * flutuante. A conversao para/de reais acontece toda aqui.
 */

export function centsToCurrency(cents: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100)
}

/** Converte o valor digitado pelo usuario ("1.234,56" ou "1234.56") em centavos. */
export function currencyToCents(value: string) {
  const normalized = value
    .replace(/[^\d,.-]/g, '')
    .replace(/\.(?=\d{3}\b)/g, '')
    .replace(',', '.')

  const amount = Number(normalized)

  return Number.isNaN(amount) ? Number.NaN : Math.round(amount * 100)
}

export function centsToInputValue(cents: number) {
  return (cents / 100).toFixed(2).replace('.', ',')
}

export function formatDate(isoDate: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  }).format(new Date(isoDate))
}

export function formatLongDate(isoDate: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date(isoDate))
}

/** Converte uma data ISO para o formato aceito por `<input type="date">`. */
export function toDateInputValue(isoDate: string | Date) {
  const date = typeof isoDate === 'string' ? new Date(isoDate) : isoDate
  const offsetInMs = date.getTimezoneOffset() * 60 * 1000

  return new Date(date.getTime() - offsetInMs).toISOString().slice(0, 10)
}

/** O `<input type="date">` devolve "2026-12-09"; o meio-dia evita virar o dia por fuso. */
export function fromDateInputValue(value: string) {
  return new Date(`${value}T12:00:00`).toISOString()
}

export function getInitials(name: string) {
  const [first = '', second = ''] = name.trim().split(/\s+/)

  return `${first.charAt(0)}${second.charAt(0)}`.toUpperCase() || '?'
}

/** Primeiro e ultimo instante do mes corrente, para os totais do dashboard. */
export function getCurrentMonthRange() {
  const now = new Date()
  const from = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0)
  const to = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)

  return { from: from.toISOString(), to: to.toISOString() }
}

/** Nome do mes corrente, ex.: "dezembro". */
export function getCurrentMonthName() {
  return new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(new Date())
}
