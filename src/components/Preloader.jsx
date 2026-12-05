import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const CRITICAL = ['./images/day-view.webp', './images/paradise-logo-gold.webp', './images/paradise-logo.webp']

function loadImage(src) {
  return new Promise((resolve) => {
    const i = new Image()
    i.onload = i.onerror = () => resolve()
    i.src = src
  })
}

/*
 * Branded preloader: the gold leaf draws itself while the counter follows
 * real loading (key images + fonts), then the two teal panels part to
 * reveal the page. Calls onDone once the page is visible.
 */
export default function Preloader({ onDone }) {
  const root = useRef(null)

  useEffect(() => {
    const el = root.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.documentElement.classList.add('is-loading')
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)

    const q = gsap.utils.selector(el)
    const count = { v: 0 }
    let target = 0
    let finished = false

    const assets = [...CRITICAL.map(loadImage), document.fonts ? document.fonts.ready : Promise.resolve()]
    let done = 0
    assets.forEach((p) => p.then(() => { done += 1; target = (done / assets.length) * 100 }))
    // never block the visitor on a slow asset
    const safety = setTimeout(() => { target = 100 }, 6000)

    const leaf = q('.pl-leaf path')
    leaf.forEach((p) => {
      const len = p.getTotalLength ? p.getTotalLength() : 300
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
    })
    gsap.set(q('.pl-logo'), { autoAlpha: 0, y: 14 })

    const intro = gsap.timeline()
    intro.to(leaf, { strokeDashoffset: 0, duration: reduce ? 0 : 1.6, ease: 'power2.inOut', stagger: 0.12 })
      .to(q('.pl-logo'), { autoAlpha: 1, y: 0, duration: reduce ? 0 : 0.8, ease: 'power3.out' }, reduce ? 0 : 0.5)

    const minTime = reduce ? 0 : 1.8
    const started = performance.now()

    const exit = () => {
      if (finished) return
      finished = true
      clearTimeout(safety)
      const tl = gsap.timeline({
        onComplete: () => {
          document.documentElement.classList.remove('is-loading')
          el.style.display = 'none'
        },
      })
      tl.to(q('.pl-center'), { autoAlpha: 0, y: -24, duration: reduce ? 0 : 0.6, ease: 'power2.in' })
        .add(() => onDone?.(), reduce ? 0 : '-=0.1')
        .to(q('.pl-top'), { yPercent: -100, duration: reduce ? 0 : 1.1, ease: 'expo.inOut' }, '<')
        .to(q('.pl-bottom'), { yPercent: 100, duration: reduce ? 0 : 1.1, ease: 'expo.inOut' }, '<')
    }

    const ticker = () => {
      count.v += (target - count.v) * 0.08
      if (target - count.v < 0.4) count.v = target
      const n = Math.round(count.v)
      const num = el.querySelector('.pl-num')
      if (num) num.textContent = String(n).padStart(2, '0')
      const bar = el.querySelector('.pl-bar span')
      if (bar) bar.style.transform = `scaleX(${count.v / 100})`
      if (n >= 100 && (performance.now() - started) / 1000 >= minTime) {
        gsap.ticker.remove(ticker)
        exit()
      }
    }
    gsap.ticker.add(ticker)

    return () => {
      gsap.ticker.remove(ticker)
      clearTimeout(safety)
      intro.kill()
      document.documentElement.classList.remove('is-loading')
    }
  }, [onDone])

  return (
    <div className="preloader" ref={root} role="status" aria-live="polite" aria-label="Loading Sri Nandana Paradise">
      <div className="pl-top leafy" />
      <div className="pl-bottom leafy" />
      <div className="pl-center">
        <svg className="pl-leaf" viewBox="0 0 120 120" aria-hidden="true">
          <path d="M60 112C38 88 30 58 44 30 50 18 58 10 66 6c8 20 12 44 4 70-3 12-6 24-10 36z" />
          <path d="M60 112C60 80 62 46 66 6" />
          <path d="M62 60c-8-6-14-8-20-8M63 40c-6-5-11-7-16-7M61 80c-8-5-15-7-22-6M64 50c6-5 10-6 15-6M63 70c6-4 11-5 16-4" />
        </svg>
        <img className="pl-logo" src="./images/paradise-logo-gold.webp" alt="" />
        <div className="pl-meta">
          <div className="pl-bar"><span /></div>
          <span className="pl-num">00</span>
        </div>
        <p className="pl-place">Hilalige Main Road, off Electronic City Phase-2</p>
      </div>
    </div>
  )
}
