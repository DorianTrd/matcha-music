import { useRef, useEffect } from 'react'
import { gsap } from '../utils/gsap'
import './PageHero.css'

const PageHero = ({ pageName }) => {
  const brandRef = useRef(null)
  const nameRef = useRef(null)
  const underlineRef = useRef(null)

  useEffect(() => {
    gsap.set([brandRef.current, nameRef.current], { opacity: 0, y: 24 })
    gsap.set(underlineRef.current, { clipPath: 'inset(0 100% 0 0)' })

    const tl = gsap.timeline({ delay: 0.1 })
    tl.to(brandRef.current, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
      .to(nameRef.current, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
      .to(underlineRef.current, { clipPath: 'inset(0 0% 0 0)', duration: 0.7, ease: 'power2.out' }, '-=0.2')
  }, [])

  return (
    <section className="page-hero">
      <div className="container page-hero__inner">
        <div className="page-hero__stack">
          <span ref={brandRef} className="page-hero__word page-hero__word--brand">Matcha</span>
          <span className="page-hero__word-group">
            <span ref={nameRef} className="page-hero__word page-hero__word--name">{pageName}</span>
            <svg ref={underlineRef} className="page-hero__underline" viewBox="0 0 220 24" preserveAspectRatio="none" aria-hidden="true">
              <path d="M4 16 Q 50 4, 110 12 T 216 10" fill="none" stroke="var(--amber)" strokeWidth="6" strokeLinecap="round" />
            </svg>
          </span>
        </div>
      </div>
    </section>
  )
}

export default PageHero
