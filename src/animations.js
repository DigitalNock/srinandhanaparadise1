import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

/*
 * All scroll choreography lives here, created in page order so pinned
 * sections measure correctly. Called once the preloader has finished.
 *   - motion:  everything except reduced-motion users
 *   - desktop: pinned / horizontal effects that need a wide screen
 */
export function setupAnimations(root, { timelapse }) {
  const q = gsap.utils.selector(root)
  const mm = gsap.matchMedia(root)

  mm.add(
    {
      motion: '(prefers-reduced-motion: no-preference)',
      reduce: '(prefers-reduced-motion: reduce)',
      desktop: '(min-width: 961px)',
    },
    (ctx) => {
      const { motion, reduce, desktop } = ctx.conditions

      if (reduce) {
        timelapse.current?.setProgress(1)
        gsap.set(q('.dn-night'), { clipPath: 'circle(150% at 72% 42%)' })
        gsap.set(q('.dn-caption-day'), { autoAlpha: 0 })
        gsap.set(q('.dn-caption-night'), { autoAlpha: 1 })
        return
      }
      if (!motion) return

      // ---- page progress line -------------------------------------------------
      gsap.to(q('.scroll-progress'), {
        scaleX: 1, ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
      })

      // ---- hero: entrance, then the render sinks behind the content ----------
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      const heroSplit = SplitText.create(q('.hero h1'), { type: 'lines', mask: 'lines' })
      heroTl
        .from(q('.hero-img img'), { scale: 1.18, duration: 1.8, ease: 'power2.out' })
        .from(q('.hero-panel'), { autoAlpha: 0, y: 40, duration: 0.9 }, 0.15)
        .from(heroSplit.lines, { yPercent: 110, duration: 1, stagger: 0.1 }, 0.35)
        .from(q('.hero-panel .reveal'), { autoAlpha: 0, y: 18, duration: 0.7, stagger: 0.08 }, 0.6)
        .from(q('.hero-form'), { autoAlpha: 0, x: 40, duration: 0.9 }, 0.5)

      gsap.to(q('.hero-img img'), {
        yPercent: 14, scale: 1.06, ease: 'none',
        scrollTrigger: { trigger: q('.hero')[0], start: 'top top', end: 'bottom top', scrub: true },
      })

      // ---- section headings: masked line reveal -----------------------------
      q('[data-split]').forEach((el) => {
        SplitText.create(el, {
          type: 'lines', mask: 'lines', autoSplit: true,
          onSplit: (self) => gsap.from(self.lines, {
            yPercent: 110, duration: 1, stagger: 0.1, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 86%', once: true },
          }),
        })
      })

      // ---- highlights marquee: speeds up and reverses with scroll velocity --
      const track = q('.marquee-track')[0]
      if (track) {
        const loop = gsap.to(track, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 })
        let dir = 1
        ScrollTrigger.create({
          start: 0, end: 'max',
          onUpdate: (self) => {
            const v = self.getVelocity()
            if (Math.abs(v) < 5) return
            dir = v > 0 ? 1 : -1
            gsap.to(loop, { timeScale: dir * Math.min(1 + Math.abs(v) / 250, 7), duration: 0.25, overwrite: true })
            gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.25, overwrite: false })
          },
        })
      }

      // ---- overview: image wipes open, stats count up -----------------------
      gsap.fromTo(q('.overview-img'), { clipPath: 'inset(0% 100% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: q('.overview')[0], start: 'top 75%', end: 'top 15%', scrub: 0.6 },
      })
      gsap.fromTo(q('.overview-img img'), { scale: 1.3 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: q('.overview')[0], start: 'top 75%', end: 'bottom 30%', scrub: 0.6 },
      })
      q('[data-count]').forEach((el) => {
        const end = Number(el.dataset.count)
        const o = { v: 0 }
        gsap.to(o, {
          v: end, duration: 1.6, ease: 'power2.out',
          onUpdate: () => { el.textContent = Math.round(o.v) },
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        })
      })

      // ---- promise: each line takes the light in turn -----------------------
      const lines = q('.promise-list li')
      if (desktop) {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: q('.promise')[0], start: 'top top', end: '+=160%', pin: true, scrub: 0.8 },
        })
        gsap.set(lines, { opacity: 0.22 })
        lines.forEach((li, i) => {
          tl.to(li, { opacity: 1, color: '#e8d5a0', x: 14, duration: 1 }, i)
          if (i > 0) tl.to(lines[i - 1], { color: '#eef4f2', x: 0, opacity: 0.55, duration: 1 }, i)
        })
        tl.fromTo(q('.promise-img'), { rotate: -4, scale: 1.04 }, { rotate: 3, scale: 1, duration: lines.length, ease: 'none' }, 0)
      } else {
        gsap.from(lines, {
          opacity: 0, x: -20, stagger: 0.12, duration: 0.7,
          scrollTrigger: { trigger: q('.promise-list')[0], start: 'top 80%', once: true },
        })
      }

      // ---- amenities: vertical scroll drives a horizontal gallery ----------
      const gallery = q('.gallery')[0]
      if (desktop && gallery) {
        const distance = () => gallery.scrollWidth - gallery.parentElement.clientWidth
        gsap.to(gallery, {
          x: () => -distance(), ease: 'none',
          scrollTrigger: {
            trigger: q('.amenity-pin')[0], start: 'top top', end: () => `+=${distance()}`,
            pin: true, scrub: 0.8, invalidateOnRefresh: true,
          },
        })
      }

      // ---- master plan: unfolds, legend follows ----------------------------
      gsap.fromTo(q('.masterplan .zoomable'), { clipPath: 'inset(45% 0% 45% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: q('.masterplan')[0], start: 'top 80%', end: 'top 30%', scrub: 0.6 },
      })
      gsap.from(q('.legend li'), {
        autoAlpha: 0, y: 12, stagger: 0.03, duration: 0.5,
        scrollTrigger: { trigger: q('.legend')[0], start: 'top 85%', once: true },
      })

      // ---- construction time-lapse: scroll scrubs the image sequence -------
      const tlProxy = { p: 0 }
      const tlTween = gsap.to(tlProxy, {
        p: 1, ease: 'none',
        onUpdate: () => timelapse.current?.setProgress(tlProxy.p),
        scrollTrigger: {
          trigger: q('.tl-stage')[0],
          start: 'top top', end: () => `+=${Math.round(window.innerHeight * 3)}`,
          pin: true, scrub: 0.6, invalidateOnRefresh: true,
          onRefresh: (self) => timelapse.current?.setScrollRange(self.start, self.end),
        },
      })
      if (tlTween.scrollTrigger) timelapse.current?.setScrollRange(tlTween.scrollTrigger.start, tlTween.scrollTrigger.end)
      gsap.from(q('.tl-rail li'), {
        autoAlpha: 0, y: 16, stagger: 0.06, duration: 0.6,
        scrollTrigger: { trigger: q('.tl-stage')[0], start: 'top 70%', once: true },
      })

      // ---- floor plans: tabs slide in ---------------------------------------
      gsap.from(q('.finder-filters, .tabs-list'), {
        autoAlpha: 0, y: 20, duration: 0.7, stagger: 0.12,
        scrollTrigger: { trigger: q('.plans')[0], start: 'top 70%', once: true },
      })

      // ---- day to night: the evening spreads from the lit entrance ----------
      const dn = gsap.timeline({
        scrollTrigger: { trigger: q('.daynight')[0], start: 'center center', end: '+=130%', pin: true, scrub: 0.8 },
      })
      dn.fromTo(q('.dn-night'), { clipPath: 'circle(0% at 72% 42%)' }, { clipPath: 'circle(150% at 72% 42%)', duration: 1, ease: 'power1.in' })
        .to(q('.dn-caption-day'), { autoAlpha: 0, y: -30, duration: 0.3 }, 0.1)
        .fromTo(q('.dn-caption-night'), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.35 }, 0.55)
        .fromTo(q('.dn-day img, .dn-night img'), { scale: 1.08 }, { scale: 1, duration: 1, ease: 'none' }, 0)

      // ---- specifications: accordion rows ripple in, interiors drift -------
      gsap.from(q('.spec-item'), {
        autoAlpha: 0, y: 24, stagger: 0.05, duration: 0.6,
        scrollTrigger: { trigger: q('.spec-accordion')[0], start: 'top 82%', once: true },
      })
      q('.interiors img').forEach((im, i) => {
        gsap.fromTo(im, { yPercent: 8 + i * 6 }, {
          yPercent: -8 - i * 4, ease: 'none',
          scrollTrigger: { trigger: q('.interiors')[0], start: 'top bottom', end: 'bottom top', scrub: true },
        })
      })

      // ---- location: map rises, groups follow ------------------------------
      gsap.fromTo(q('.loc-card'), { clipPath: 'inset(100% 0% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: q('.loc-grid')[0], start: 'top 85%', end: 'top 35%', scrub: 0.6 },
      })
      gsap.from(q('.loc-item, .within'), {
        autoAlpha: 0, y: 26, stagger: 0.08, duration: 0.6,
        scrollTrigger: { trigger: q('.loc-list')[0], start: 'top 80%', once: true },
      })

      // ---- contact ----------------------------------------------------------
      gsap.from(q('.contact-form'), {
        autoAlpha: 0, y: 50, duration: 0.9,
        scrollTrigger: { trigger: q('.contact')[0], start: 'top 75%', once: true },
      })

      return () => heroSplit.revert()
    }
  )

  // images and fonts can change heights after setup
  const refresh = () => ScrollTrigger.refresh()
  window.addEventListener('load', refresh)
  document.fonts?.ready.then(refresh)
  const t = setTimeout(refresh, 400)

  return () => {
    clearTimeout(t)
    window.removeEventListener('load', refresh)
    mm.revert()
  }
}
