import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap, ScrollTrigger } from '../utils/gsap'
import Seo from '../components/Seo'
import VideoCarousel from '../components/VideoCarousel'
import './HomePage.css'

const statsData = [
  { start: 2000, end: 2024, suffix: '', label: 'En scène depuis' },
  { start: 0, end: 100,  suffix: '+', label: 'Concerts' },
  { start: 0, end: 7, suffix: '', label: 'Chansons originales' },
]

const HomePage = () => {
  const baseSlides = [
    { image: '/images/mathieu4.jfif', position: 'center' },
    { image: '/images/mathieu3.jfif', position: 'top center' },
    { image: '/images/mathieu6.jfif', position: 'center 48%' },
    { image: '/images/mathieu9.jfif', position: 'center 30%' },
    { image: '/images/mathieu11.jfif', position: 'center' },
    { image: '/images/mathieu13.jfif', position: 'center' },
    { image: '/images/mathieu10.jfif', position: 'center' },
    { image: '/images/mathieu14.jfif', position: 'center 30%' },
  ]
  const slides = [...baseSlides, baseSlides[0]]

  const [activeSlide, setActiveSlide] = useState(() => {
    const stored = Number(sessionStorage.getItem('hero-slide'))
    return Number.isInteger(stored) && stored >= 0 && stored < baseSlides.length ? stored : 0
  })
  const [isTransitioning, setIsTransitioning] = useState(true)
  const [nlEmail, setNlEmail] = useState('')
  const [nlFirstName, setNlFirstName] = useState('')
  const [nlStatus, setNlStatus]= useState(null)
  const [nlMsg, setNlMsg] = useState('')
  const [nlLoading, setNlLoading] = useState(false)

  // Refs
  const tagRef = useRef(null)
  const outlineRef = useRef(null)
  const bioRef = useRef(null)
  const statsRef = useRef(null)
  const statNumRefs = useRef([])
  const nlRef = useRef(null)

  /* ── Carousel ── */
  useEffect(() => {
    let interval
    const start = () => { interval = setInterval(() => setActiveSlide(p => p + 1), 6500) }
    const stop  = () => { if (interval) clearInterval(interval) }
    start()
    const onVisibility = () => { stop(); if (!document.hidden) start() }
    document.addEventListener('visibilitychange', onVisibility)
    return () => { stop(); document.removeEventListener('visibilitychange', onVisibility) }
  }, [])

  useEffect(() => {
    sessionStorage.setItem('hero-slide', String(activeSlide % baseSlides.length))
  }, [activeSlide])

  useEffect(() => {
    if (activeSlide === slides.length - 1) {
      const t = setTimeout(() => {
        setIsTransitioning(false)
        setActiveSlide(0)
        setTimeout(() => setIsTransitioning(true), 50)
      }, 900)
      return () => clearTimeout(t)
    }
  }, [activeSlide, slides.length])

  /* ── Hero tag: appear + border draw/erase on hover ── */
  useEffect(() => {
    const tag     = tagRef.current
    const outline = outlineRef.current
    if (!tag || !outline) return

    // Initial appear
    gsap.fromTo(tag, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.9, ease: 'power3.out' })
    // Initial border draw
    gsap.fromTo(outline,
      { clipPath: 'inset(0 100% 0 0)' },
      { clipPath: 'inset(0 0% 0 0)', duration: 0.7, delay: 1.1, ease: 'power2.out' }
    )

    const onEnter = () => {
      // Erase → snap → redraw from other side
      const tl = gsap.timeline()
      tl.to(outline, { clipPath: 'inset(0 100% 0 0)', duration: 0.3, ease: 'power3.in' })
        .set(outline, { clipPath: 'inset(0 0 0 100%)' })
        .to(outline, { clipPath: 'inset(0 0 0 0%)', duration: 0.5, ease: 'power3.out' })
    }

    tag.addEventListener('mouseenter', onEnter)
    return () => tag.removeEventListener('mouseenter', onEnter)
  }, [])

  /* ── Bio section: GSAP timeline on scroll ── */
  useEffect(() => {
    const section = bioRef.current
    if (!section) return

    const content  = section.querySelector('.bio-content')
    const imageWrap = section.querySelector('.bio-image-wrap')

    gsap.set(content.children, { opacity: 0, y: 28 })
    gsap.set(imageWrap, { opacity: 0, x: 50 })

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top 82%',
      onEnter: () => {
        gsap.timeline()
          .to(content.children, { opacity: 1, y: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out' })
          .to(imageWrap, { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' }, '-=0.5')
      },
    })

    return () => st.kill()
  }, [])

  /* ── Stats: count up on scroll ── */
  useEffect(() => {
    const section = statsRef.current
    if (!section) return

    gsap.set(section, { opacity: 0, y: 24 })

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(section, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })

        statsData.forEach((stat, i) => {
          const el = statNumRefs.current[i]
          if (!el) return
          const obj = { val: stat.start }
          gsap.to(obj, {
            val: stat.end,
            duration: 1.8,
            ease: 'power2.out',
            delay: i * 0.12,
            onUpdate: () => {
              el.textContent = Math.round(obj.val).toLocaleString('fr-FR') + stat.suffix
            },
          })
        })
      },
    })

    return () => st.kill()
  }, [])

  /* ── Newsletter reveal ── */
  useEffect(() => {
    const el = nlRef.current
    if (!el) return
    gsap.set(el, { opacity: 0, y: 24 })
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      onEnter: () => gsap.to(el, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }),
    })
    // Le carousel vidéo (au-dessus) charge ses données en async et décale cette section
    // une fois rendu : on recalcule la position du déclencheur une fois ce chargement passé.
    const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 1500)
    return () => { st.kill(); clearTimeout(refreshTimer) }
  }, [])

  const handleNlSubmit = async (e) => {
    e.preventDefault()
    setNlLoading(true)
    setNlStatus(null)
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: nlEmail, first_name: nlFirstName }),
      })
      const data = await res.json()
      if (!res.ok) {
        setNlStatus('error')
        setNlMsg(data.error || 'Une erreur est survenue.')
      } else {
        setNlStatus('success')
        setNlMsg('Bienvenue ! Vous recevrez les prochaines actus de MATCHA.')
        setNlEmail('')
        setNlFirstName('')
      }
    } catch {
      setNlStatus('error')
      setNlMsg('Impossible de contacter le serveur.')
    } finally {
      setNlLoading(false)
    }
  }

  return (
    <>
      <Seo
        title="MATCHA — Guitariste & Chanteur"
        description="MATCHA, musicien guitariste et chanteur indépendant en Savoie & Haute-Savoie."
        path="/"
      />

      {/* ────────────── HERO ────────────── */}
      <section className="hero">
        <div className="hero__carousel">
          <div className="hero__carousel-frame" />
          <div className="hero__carousel-image">
            <div
              className="hero__track"
              style={{
                transform: `translateX(-${activeSlide * 100}%)`,
                transition: isTransitioning ? 'transform 1.1s cubic-bezier(0.77,0,0.175,1)' : 'none',
              }}
            >
              {slides.map((slide, index) => (
                <div className="hero__slide" key={index}>
                  <img src={slide.image} alt={`Slide ${index + 1}`} style={{ objectPosition: slide.position }} />
                </div>
              ))}
            </div>
          </div>
          <div className="hero__dots">
            {baseSlides.map((_, index) => (
              <button
                key={index}
                className={`hero__dot ${index === activeSlide % baseSlides.length ? 'is-active' : ''}`}
                onClick={() => setActiveSlide(index)}
                aria-label={`Aller à la diapositive ${index + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="container hero__grid">
          <div className="hero__content">
            <span ref={tagRef} className="hero__tag" style={{ opacity: 0 }}>
              <span ref={outlineRef} className="hero__tag-outline" aria-hidden="true" />
              Guitariste &amp; Chanteur
            </span>
            <h1 className="hero__title">MATCHA</h1>
            <Link to="/concerts" className="btn-hero-concerts">
              Voir les concerts
            </Link>
          </div>
        </div>
      </section>

      {/* ────────────── BIOGRAPHIE ────────────── */}
      <section ref={bioRef} className="section bio-section">
        <div className="container">
          <div className="bio-grid">
            <div className="bio-content">
              <p className="page-label">À propos</p>
              <h2 className="bio-title">Mathieu,<br />alias MATCHA</h2>
              <div className="section-divider" />
              <p className="bio-text">
                Guitariste et chanteur originaire de Savoie, Mathieu mêle Jazz, Soul et Pop
                acoustique pour créer une musique intimiste et enveloppante. Depuis 2024, il
                parcourt les scènes de Savoie et Haute-Savoie, entre plaines et montagnes, apportant chaleur et émotion
                à chaque concert.
              </p>
              <p className="bio-text">
                Passionné par la transmission musicale, il propose également des cours de
                guitare et de ukulélé pour tous niveaux, avec une pédagogie bienveillante et adaptée à chaque élève.
              </p>
              <Link to="/contact" className="btn btn-primary">
                Prendre contact
              </Link>
            </div>
            <div className="bio-image-wrap">
              <img
                src="/images/mathieu.jfif"
                alt="Mathieu – MATCHA Guitariste"
                className="bio-image"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ────────────── VIDÉOS ────────────── */}
      <VideoCarousel />

      {/* ────────────── STATS ────────────── */}
      <div ref={statsRef} className="stats-band">
        <div className="container">
          <div className="stats-grid">
            {statsData.map((stat, i) => (
              <div key={stat.label} className="stat-item">
                <span
                  ref={el => (statNumRefs.current[i] = el)}
                  className="stat-item__num"
                >
                  {stat.start.toLocaleString('fr-FR') + stat.suffix}
                </span>
                <span className="stat-item__label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ────────────── NEWSLETTER ────────────── */}
      <section ref={nlRef} className="nl-section">
        <div className="container">
          <div className="nl-inner">
            <div className="nl-text">
              <p className="page-label">Newsletter</p>
              <h2 className="nl-title">Restez dans la boucle</h2>
              <p className="nl-desc">
                Concerts, nouvelles sorties, coulisses : recevez les actus de MATCHA
                directement dans votre boîte mail. Pas de spam, désabonnement en un clic.
              </p>
            </div>
            <div className="nl-form-wrap">
              {nlStatus === 'success' ? (
                <div className="nl-success">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                  <p>{nlMsg}</p>
                </div>
              ) : (
                <form className="nl-form" onSubmit={handleNlSubmit}>
                  {nlStatus === 'error' && <p className="nl-error">{nlMsg}</p>}
                  <div className="nl-fields">
                    <div className="nl-field">
                      <label htmlFor="nl-firstname">Prénom</label>
                      <input
                        id="nl-firstname"
                        type="text"
                        placeholder="Votre prénom"
                        value={nlFirstName}
                        onChange={e => setNlFirstName(e.target.value)}
                      />
                    </div>
                    <div className="nl-field">
                      <label htmlFor="nl-email">Email *</label>
                      <input
                        id="nl-email"
                        type="email"
                        placeholder="votre@email.com"
                        value={nlEmail}
                        onChange={e => setNlEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <button type="submit" className="nl-submit" disabled={nlLoading}>
                    {nlLoading ? 'Inscription...' : "S'inscrire →"}
                  </button>
                  <p className="nl-legal">Pas de spam. Désabonnement possible à tout moment.</p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default HomePage
