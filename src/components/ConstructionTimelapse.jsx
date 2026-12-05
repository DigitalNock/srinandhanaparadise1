import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { BUILD_STAGES } from '../data.js'

/*
 * Scroll-scrubbed construction time-lapse drawn on a canvas from an image
 * sequence in /public/timelapse (see manifest.json). Frames load progressively
 * (keyframes first, then the in-betweens) so scrubbing works before everything
 * has arrived. To use an AI-generated or real time-lapse video instead, export
 * its frames with tools/video-to-frames.sh and update manifest.json.
 */
const BASE = './timelapse/'

const stageAt = (p) => {
  let i = 0
  BUILD_STAGES.forEach((s, k) => { if (p >= s.at) i = k })
  return i
}

const ConstructionTimelapse = forwardRef(function ConstructionTimelapse(_, ref) {
  const canvasRef = useRef(null)
  const pctRef = useRef(null)
  const railRef = useRef(null)
  const frames = useRef([])
  const state = useRef({ p: 0, drawn: -1, range: null, count: 0, w: 0, h: 0 })
  const [stage, setStage] = useState(0)
  const stageRef = useRef(0)

  const draw = (force = false) => {
    const st = state.current
    const c = canvasRef.current
    if (!c || !st.count) return
    let idx = Math.round(st.p * (st.count - 1))
    // nearest frame that has loaded
    let img = frames.current[idx]
    if (!img?.complete || !img.naturalWidth) {
      for (let d = 1; d < st.count; d++) {
        const a = frames.current[idx - d], b = frames.current[idx + d]
        if (a?.complete && a.naturalWidth) { img = a; idx -= d; break }
        if (b?.complete && b.naturalWidth) { img = b; idx += d; break }
      }
    }
    if (!img?.naturalWidth || (idx === st.drawn && !force)) return
    st.drawn = idx
    const ctx = c.getContext('2d')
    const cw = c.width, ch = c.height
    const ir = img.naturalWidth / img.naturalHeight
    const cr = cw / ch
    let dw, dh, dx, dy
    if (cr > ir) { dw = cw; dh = cw / ir; dx = 0; dy = (ch - dh) * 0.62 }
    else { dh = ch; dw = ch * ir; dy = 0; dx = (cw - dw) * 0.55 } // keep the main block in view on phones
    ctx.drawImage(img, dx, dy, dw, dh)
  }

  const setProgress = (p) => {
    const st = state.current
    st.p = Math.min(1, Math.max(0, p))
    draw()
    if (pctRef.current) pctRef.current.textContent = `${Math.round(st.p * 100)}%`
    if (railRef.current) railRef.current.style.setProperty('--fill', String(st.p))
    const s = stageAt(st.p)
    if (s !== stageRef.current) { stageRef.current = s; setStage(s) }
  }

  useImperativeHandle(ref, () => ({
    setProgress,
    setScrollRange: (start, end) => { state.current.range = [start, end] },
  }), [])

  // load manifest + frames progressively, only when the section gets close
  useEffect(() => {
    const c = canvasRef.current
    let cancelled = false
    const resize = () => {
      const r = c.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      c.width = Math.max(1, Math.round(r.width * dpr))
      c.height = Math.max(1, Math.round(r.height * dpr))
      draw(true)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(c)

    const start = async () => {
      let man = { count: 64, pattern: 'frame_{n}.webp', pad: 3 }
      try { man = { ...man, ...(await (await fetch(BASE + 'manifest.json')).json()) } } catch { /* use defaults */ }
      if (cancelled) return
      const n = man.count
      state.current.count = n
      const src = (i) => BASE + man.pattern.replace('{n}', String(i + 1).padStart(man.pad, '0'))
      // order: first + last, then every 8th, 4th, 2nd, all
      const order = [0, n - 1]
      ;[8, 4, 2, 1].forEach((step) => { for (let i = 0; i < n; i += step) if (!order.includes(i)) order.push(i) })
      let active = 0
      const queue = [...order]
      const next = () => {
        while (active < 6 && queue.length && !cancelled) {
          const i = queue.shift()
          const img = new Image()
          img.decoding = 'async'
          active++
          img.onload = img.onerror = () => {
            active--
            if (Math.abs(i - Math.round(state.current.p * (n - 1))) <= 8) draw(true)
            next()
          }
          img.src = src(i)
          frames.current[i] = img
        }
      }
      next()
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { io.disconnect(); start() }
    }, { rootMargin: '1200px 0px' })
    io.observe(c)
    return () => { cancelled = true; io.disconnect(); ro.disconnect() }
  }, [])

  const seek = (at) => {
    const r = state.current.range
    if (r) window.scrollTo({ top: r[0] + (r[1] - r[0]) * Math.min(at + 0.02, 1), behavior: 'smooth' })
    else setProgress(at)
  }

  const s = BUILD_STAGES[stage]
  return (
    <section className="tl" id="construction" aria-labelledby="tl-title">
      <div className="tl-stage">
        <canvas ref={canvasRef} className="tl-canvas" role="img" aria-label="Sri Nandana Paradise being built, from empty plot to finished building" />
        <div className="tl-shade" />
        <div className="wrap tl-top">
          <h2 id="tl-title" data-split>From groundwork to handover</h2>
          <p className="tl-pct"><span ref={pctRef}>0%</span> built</p>
        </div>
        <div className="wrap tl-bottom">
          <div className="tl-caption" key={stage} aria-live="polite">
            <p className="tl-step">Stage {stage + 1} of {BUILD_STAGES.length}</p>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
          <ol className="tl-rail" ref={railRef} style={{ '--fill': 0 }}>
            {BUILD_STAGES.map((b, i) => (
              <li key={b.title} className={i <= stage ? 'done' : ''} aria-current={i === stage ? 'step' : undefined}>
                <button type="button" onClick={() => seek(b.at)}>{b.title}</button>
              </li>
            ))}
          </ol>
          <p className="tl-note">Illustrative construction sequence created from the project render.</p>
        </div>
      </div>
    </section>
  )
})

export default ConstructionTimelapse
