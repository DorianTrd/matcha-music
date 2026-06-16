import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../utils/gsap'

export function useScrollReveal(opts = {}) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    gsap.set(el, { opacity: 0, y: opts.y ?? 32 })

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      onEnter: () =>
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: opts.duration ?? 0.75,
          ease: 'power3.out',
          delay: opts.delay ?? 0,
        }),
    })

    return () => st.kill()
  }, [])

  return ref
}
