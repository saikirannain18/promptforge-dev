import { useEffect, useRef } from 'react'

export default function Cursor() {
  const dotRef   = useRef(null)
  const ringRef  = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const dot    = dotRef.current
    const ring   = ringRef.current
    const canvas = canvasRef.current
    if (!dot || !ring || !canvas) return
    const ctx = canvas.getContext('2d')

    let mx = 0, my = 0, rx = 0, ry = 0, trail = [], rafId

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight }
    resize()
    window.addEventListener('resize', resize)

    const onMove = (e) => {
      mx = e.clientX; my = e.clientY
      dot.style.left = mx + 'px'; dot.style.top = my + 'px'
      trail.push({ x: mx, y: my, l: 1 })
      if (trail.length > 42) trail.shift()
    }
    const onDown = () => {
      ring.classList.add('click')
      setTimeout(() => ring.classList.remove('click'), 170)
    }

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mousedown', onDown)

    const attachHover = () => {
      document.querySelectorAll('button,a,textarea,input,.rule-toggle')
        .forEach(el => {
          el.addEventListener('mouseenter', () => ring.classList.add('hov'))
          el.addEventListener('mouseleave', () => ring.classList.remove('hov'))
        })
    }
    const hoverInt = setInterval(attachHover, 600)

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      rx += (mx - rx) * 0.1; ry += (my - ry) * 0.1
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px'
      trail = trail.map(p => ({ ...p, l: p.l - 0.026 })).filter(p => p.l > 0)
      for (let i = 0; i < trail.length - 1; i++) {
        const a = trail[i], b = trail[i + 1]
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
        ctx.strokeStyle = `rgba(0,212,255,${a.l * 0.28})`
        ctx.lineWidth = a.l * 2; ctx.lineCap = 'round'; ctx.stroke()
      }
      rafId = requestAnimationFrame(loop)
    }
    loop()

    return () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('resize', resize)
      clearInterval(hoverInt)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} className="trail-canvas" />
      <div ref={dotRef}  className="cur-dot" />
      <div ref={ringRef} className="cur-ring" />
    </>
  )
}
