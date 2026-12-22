import type { ReactNode, InputHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'

export const Select = ({ etiqueta, children, ...p }: { etiqueta: string; children: ReactNode } & React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <label className="campo"><span>{etiqueta}</span>
    <span className="sel"><select {...p}>{children}</select><ChevronDown size={18} aria-hidden /></span>
  </label>
)
export const Texto = ({ etiqueta, error, ...p }: { etiqueta: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) => (
  <label className="campo"><span>{etiqueta}</span>
    <input className={error ? 'err' : ''} aria-invalid={!!error} {...p} />
    {error && <em className="campo-err">{error}</em>}
  </label>
)
