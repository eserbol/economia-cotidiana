/** Cinco dibujos de baldosa hidráulica (uno por semana) y uno para los días ganados. */
const dibujo = [
  // Semana 1: cuartos de círculo y rombo
  (a: string, b: string, c: string) => <><path fill={b} d="M0 0h42A42 42 0 010 42zM100 0v42A42 42 0 0158 0zM0 100V58a42 42 0 0142 42zM100 100H58a42 42 0 0142-42z" /><path fill={a} d="M0 0h24A24 24 0 010 24zM100 0v24A24 24 0 0176 0zM0 100V76a24 24 0 0124 24zM100 100H76a24 24 0 0124-24z" /><path fill={c} d="M50 28l22 22-22 22-22-22z" /></>,
  // Semana 2: molinillo
  (_a: string, b: string, c: string) => <><path fill={b} d="M0 0h50v50zM100 0v50H50zM100 100H50V50zM0 100V50h50z" /><path fill={c} d="M50 34l16 16-16 16-16-16z" /></>,
  // Semana 3: flor de cuatro hojas
  (_a: string, b: string, c: string) => <><path fill={b} d="M50 50C18 46 6 26 6 6c20 0 40 12 44 44zM50 50C54 18 74 6 94 6c0 20-12 40-44 44zM50 50c32 4 44 24 44 44-20 0-40-12-44-44zM50 50C46 82 26 94 6 94c0-20 12-40 44-44z" /><circle cx="50" cy="50" r="11" fill={c} /><path fill={c} d="M50 0l9 14H41zM50 100l9-14H41zM0 50l14-9v18zM100 50l-14-9v18z" /></>,
  // Semana 4: estrella de ocho puntas
  (_a: string, b: string, c: string) => <><path fill={b} d="M50.0 3.0L61.5 22.3L83.2 16.8L77.7 38.5L97.0 50.0L77.7 61.5L83.2 83.2L61.5 77.7L50.0 97.0L38.5 77.7L16.8 83.2L22.3 61.5L3.0 50.0L22.3 38.5L16.8 16.8L38.5 22.3z" /><path fill={c} d="M50 30l20 20-20 20-20-20z" /></>,
  // Semana 5: rombos encajados
  (a: string, b: string, c: string) => <><path fill={b} d="M50 0l50 50-50 50L0 50z" /><path fill={a} d="M50 18l32 32-32 32-32-32z" /><path fill={c} d="M50 34l16 16-16 16-16-16z" /></>,
  // Ganado: ondas
  (_a: string, b: string, c: string) => <><path fill={b} d="M0 0a50 50 0 0050 50A50 50 0 00100 0zM0 100a50 50 0 0150-50 50 50 0 0150 50z" /><circle cx="50" cy="50" r="12" fill={c} /></>,
]
const colores = [
  ['#f3b73a', '#b8442c', '#fffdf7'], ['#c9563a', '#f0c987', '#14332c'], ['#0b5a4b', '#a9d3c0', '#f3b73a'],
  ['#26417f', '#c4dbea', '#d9694b'], ['#9cc9d6', '#26417f', '#f3b73a'], ['#f6b8ac', '#b8442c', '#fffdf7'],
]
export const GANADA = 5

export function Baldosa({ tipo }: { tipo: number }) {
  const [a, b, c] = colores[tipo]
  return <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path fill={a} d="M0 0h100v100H0z" />{dibujo[tipo](a, b, c)}</svg>
}
export const colorSemana = (orden: number) => colores[Math.floor((orden - 1) / 7)][0]
