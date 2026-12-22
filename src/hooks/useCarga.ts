import { useEffect, useState } from 'react'
/** Simula la espera de datos para mostrar el esqueleto (en producción sería la petición real). */
export function useCarga(ms = 700, clave: unknown = 0) {
  const [cargando, setCargando] = useState(true)
  useEffect(() => { setCargando(true); const t = setTimeout(() => setCargando(false), ms); return () => clearTimeout(t) }, [ms, clave])
  return cargando
}
