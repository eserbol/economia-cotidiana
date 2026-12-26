import type { ReactNode } from 'react'

const T = '#1b1f3b', B = '#fffdf7', A = '#ffc53a', R = '#e2492c', V = '#1b9179', Z = '#4560d6', P = '#ffb3be', C = '#cbe8f3'

/** Dibujos propios en una rejilla de 64 × 64, con contorno de tinta. */
const dibujos: Record<string, ReactNode> = {
  llaves: <>
    <path d="M27 30l22 20v7h-8v-5h-5v-5h-5l-10-10z" fill={A} /><circle cx="21" cy="22" r="14" fill={A} /><circle cx="17" cy="18" r="4.5" fill={B} />
    <path d="M12 34l-3 20 4 3 5-3-3-4 4-3-2-11" fill={C} />
  </>,
  bombilla: <>
    <path d="M32 6c-11 0-19 8-19 18 0 8 5 11 8 17h22c3-6 8-9 8-17 0-10-8-18-19-18z" fill={A} /><path d="M22 41h20v8a6 6 0 01-6 6h-8a6 6 0 01-6-6z" fill={C} />
    <path d="M22 48h20M26 41l-3-14 5 4 4-5 4 5 5-4-3 14M28 59h8" fill="none" />
  </>,
  grifo: <>
    <path d="M8 26h26c12 0 19 7 19 18H41c0-4-3-6-7-6H8z" fill={C} /><path d="M20 26v-9h10v9M14 10h22v7H14z" fill={R} /><path d="M5 22h6v20H5z" fill={B} />
    <path d="M47 49c4 5 5 7 5 9a5 5 0 01-10 0c0-2 1-4 5-9z" fill={Z} />
  </>,
  movil: <><rect x="17" y="5" width="30" height="54" rx="6" fill={Z} /><rect x="22" y="12" width="20" height="36" rx="1.5" fill={B} /><path d="M27 41v-6M32 41V29M37 41V22M29 53.500h6" fill="none" /></>,
  tele: <><path d="M22 6l10 11L43 5" fill="none" /><rect x="6" y="17" width="52" height="35" rx="7" fill={R} /><rect x="12" y="23" width="31" height="23" rx="4" fill={C} /><path d="M24 29v11l9-5.500z" fill={B} /><circle cx="50.500" cy="28" r="2.500" fill={A} /><circle cx="50.500" cy="37" r="2.500" fill={A} /><path d="M17 52l-3 7M47 52l3 7" fill="none" /></>,
  nevera: <><rect x="14" y="4" width="36" height="53" rx="6" fill={C} /><path d="M14 23h36M20 11v7M20 29v11M20 57v4M44 57v4" fill="none" /><path d="M31 29l12-2 2 13-12 2z" fill={B} /><circle cx="37" cy="29" r="2.500" fill={R} /><path d="M34 34l8-1.300M35 38l5-.8" fill="none" strokeWidth="1.800" /></>,
  mochila: <><path d="M24 14v-3a8 8 0 0116 0v3" fill="none" /><path d="M12 32a20 19 0 0140 0v21a5 5 0 01-5 5H17a5 5 0 01-5-5z" fill={V} /><path d="M19 38h26v13a3 3 0 01-3 3H22a3 3 0 01-3-3z" fill={A} /><path d="M19 43h26M32 43v5M24 25h16" fill="none" /><path d="M12 38H8v14h4M52 38h4v14h-4" fill={R} /></>,
  recibo: <><path d="M14 5h36v54l-6-5-6 5-6-5-6 5-6-5-6 5z" fill={B} /><path d="M21 15h14M21 24h22M21 32h22" fill="none" /><path d="M31 39h12v8H31z" fill={P} /></>,
  zapatilla: <><path d="M6 22l12 3c5 0 9-3 12-8l22 18c5 3 7 6 6 13H6z" fill={R} /><path d="M5 45h54v5a5 5 0 01-5 5H10a5 5 0 01-5-5z" fill={B} /><path d="M29 28l5-5M35 33l5-5M41 38l5-5M6 35c6 2 11 1 14-3" fill="none" /></>,
  cesta: <><path d="M17 29c1-29 29-29 30 0" fill="none" /><path d="M20 29c-3-9 3-13 8-11 1 4 1 7-1 11z" fill={V} /><circle cx="38" cy="23" r="8" fill={R} /><path d="M38 15c0-3 2-5 4-5" fill="none" /><path d="M6 29h52l-6 26a4 4 0 01-4 3H16a4 4 0 01-4-3z" fill={A} /><path d="M8 38h48M11 48h42M24 30l3 28M40 30l-3 28" fill="none" /></>,
  sobre: <><rect x="5" y="15" width="54" height="37" rx="4" fill={B} /><path d="M6 17l26 21 26-21" fill={P} /><path d="M6 50l18-18M58 50L40 32" fill="none" /></>,
  monedero: <><path d="M15 24c-9 8-11 17-8 25 3 7 12 10 25 10s22-3 25-10c3-8 1-17-8-25z" fill={R} /><path d="M12 18h40v8a4 4 0 01-4 4H16a4 4 0 01-4-4z" fill={A} /><circle cx="27" cy="12" r="5" fill={A} /><circle cx="37" cy="12" r="5" fill={A} /><path d="M20 38c0 4 0 9 2 13M32 38v14M44 38c0 4 0 9-2 13" fill="none" stroke={B} /></>,
  telefono: <><path d="M10 26c0-24 44-24 44 0v6H42v-7H22v7H10z" fill={R} /><path d="M20 30h24l9 20v5a4 4 0 01-4 4H15a4 4 0 01-4-4v-5z" fill={V} /><circle cx="32" cy="45" r="9" fill={B} /><path d="M32 40v.1M37 45v.1M27 45v.1M32 50v.1" strokeWidth="3.500" /></>,
  calendario: <><rect x="8" y="11" width="48" height="46" rx="5" fill={B} /><path d="M8 25V16a5 5 0 015-5h38a5 5 0 015 5v9z" fill={Z} /><path d="M20 5v11M44 5v11" fill="none" /><rect x="16" y="32" width="9" height="8" fill={A} /><rect x="39" y="43" width="9" height="8" fill={P} /><path d="M26 36h11M33 32l5 4-4 5" fill="none" /></>,
  casa: <><path d="M12 28h40v30H12z" fill={B} /><path d="M4 31L32 6l28 25-5 4L32 15 9 35z" fill={R} /><path d="M26 40h13v18H26z" fill={V} /><circle cx="35.500" cy="50" r="1" /><path d="M17 38h5v7h-5zM44 38h5v7h-5z" fill={A} /></>,
}

export type Objeto = keyof typeof dibujos

export function Dibujo({ que, className = '' }: { que: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" className={className} fill={T} stroke={T} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      {dibujos[que] ?? dibujos.recibo}
    </svg>
  )
}

export const objetoDe: Record<string, string> = {
  vivienda: 'llaves', luz: 'bombilla', agua: 'grifo', comida: 'nevera', transporte: 'zapatilla', hijos: 'mochila',
  movil: 'movil', suscripciones: 'tele', deudas: 'recibo', otros: 'monedero', cobro: 'sobre', ayuda: 'telefono',
}
