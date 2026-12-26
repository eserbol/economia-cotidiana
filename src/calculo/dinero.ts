/** Todo el dinero se guarda en céntimos enteros. */
export type Cents = number

export const MAXIMO: Cents = 100_000_00

/** 1.234,56 €. Sin decimales si son ceros: 150 €. */
export function euros(cents: Cents, siempreDecimales = false): string {
  return `${numero(cents, siempreDecimales)}\u00a0€`
}

export function numero(cents: Cents, siempreDecimales = false): string {
  const c = Math.round(Math.abs(cents)) || 0
  const signo = cents < 0 && c > 0 ? '−' : ''
  const enteros = String(Math.floor(c / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  const resto = c % 100
  return signo + enteros + (resto || siempreDecimales ? ',' + String(resto).padStart(2, '0') : '')
}

/** Lee lo que escribe una persona: "1.234,56", "1234.5", "1.200", "60 €". Vacío o ilegible: null. */
export function leerEuros(texto: string): Cents | null {
  let t = texto.replace(/[\s\u00a0€]/g, '')
  if (!t) return null
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '')
  if (!/^(\d+\.?\d*|\.\d+)$/.test(t)) return null
  return Math.min(MAXIMO, Math.round(Number(t) * 100))
}
