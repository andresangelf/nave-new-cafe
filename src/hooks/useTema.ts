import { useCallback, useEffect, useState } from 'react'
export type Tema = 'claro' | 'oscuro'
export function useTema() {
  const [tema, setTema] = useState<Tema>(() => (document.documentElement.dataset.tema as Tema) || 'claro')
  useEffect(() => {
    document.documentElement.dataset.tema = tema
    try { localStorage.setItem('nave-tema', tema) } catch {}
  }, [tema])
  const alternar = useCallback(() => setTema(t => (t === 'claro' ? 'oscuro' : 'claro')), [])
  return { tema, alternar }
}
