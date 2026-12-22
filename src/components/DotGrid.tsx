import { useEffect, useRef } from 'react'

/**
 * Trama de puntos (nota de Figma 1227:5390).
 * - Puntos fijos; los cercanos al cursor crecen hasta 1.8x en radio de 120 px, con caída suave.
 * - Entrada 180 ms, salida 600 ms, ease-out. Se apaga al salir de la sección.
 * - Un solo canvas, redibuja solo con el cursor encima. Sin eventos de puntero.
 * - Solo con (hover:hover) y (pointer:fine) y sin prefers-reduced-motion; si no, queda quieta.
 */
type Props = { paso?: number; radio?: number; className?: string }
export function DotGrid({ paso = 24, radio = 1.6, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const host = (canvas.closest('[data-trama]') as HTMLElement) ?? canvas.parentElement!
    const caja = canvas.parentElement!
    const ctx = canvas.getContext('2d')!
    const R = 120, MAX = 1.8
    const anim = matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches
    let w = 0, h = 0, dpr = 1, raf = 0
    let cx = -9999, cy = -9999, fuerza = 0, objetivo = 0, t0 = 0

    const css = () => getComputedStyle(canvas).getPropertyValue('--dots') || '#0067de'
    const ease = (t: number) => 1 - Math.pow(1 - t, 3)

    const pintar = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = css().trim()
      let fila = 0
      for (let y = paso / 2; y < h; y += paso, fila++) {
        const off = fila % 2 ? paso / 2 : 0
        for (let x = paso / 2 + off; x < w; x += paso) {
          let k = 1
          if (fuerza > 0) {
            const d = Math.hypot(x - cx, y - cy)
            if (d < R) k = 1 + (MAX - 1) * ease(1 - d / R) * fuerza
          }
          ctx.beginPath(); ctx.arc(x, y, radio * k, 0, 6.2832); ctx.fill()
        }
      }
    }
    const medir = () => {
      dpr = Math.min(devicePixelRatio || 1, 2)
      w = caja.clientWidth; h = caja.clientHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      pintar()
    }
    const paso_anim = (now: number) => {
      const dur = objetivo > fuerza ? 180 : 600
      const dt = now - t0; t0 = now
      const d = dt / dur
      fuerza = objetivo > fuerza ? Math.min(objetivo, fuerza + d) : Math.max(objetivo, fuerza - d)
      pintar()
      raf = fuerza !== objetivo ? requestAnimationFrame(paso_anim) : 0   // deja de redibujar en reposo
    }
    const arrancar = () => { if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(paso_anim) } }
    const mover = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect(); cx = e.clientX - r.left; cy = e.clientY - r.top
      objetivo = 1; arrancar(); if (fuerza === objetivo) pintar()
    }
    const salir = () => { objetivo = 0; arrancar() }

    medir()
    const ro = new ResizeObserver(medir); ro.observe(caja)
    const mo = new MutationObserver(pintar); mo.observe(document.documentElement, { attributes: true })
    if (anim) { host.addEventListener('pointermove', mover); host.addEventListener('pointerleave', salir) }
    return () => {
      ro.disconnect(); mo.disconnect(); cancelAnimationFrame(raf)
      host.removeEventListener('pointermove', mover); host.removeEventListener('pointerleave', salir)
    }
  }, [paso, radio])

  return (
    <canvas ref={ref} aria-hidden className={className}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }} />
  )
}
