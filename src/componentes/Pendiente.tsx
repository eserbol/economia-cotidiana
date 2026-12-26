import type { ReactNode } from 'react'

export const Pendiente = ({ children }: { children?: ReactNode }) => (
  <span className="pendiente">[PENDIENTE{children ? <>: {children}</> : null}]</span>
)
