import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import NewsletterWidget from '../components/NewsletterWidget'
import './HomePage.css'

const HomePage = () => {

  const baseSlides = [
    { image: '/images/mathieu4.jfif', position: 'center' },
    { image: '/images/mathieu3.jfif', position: 'top center' },
    { image: '/images/mathieu6.jfif', position: 'center 48%' },
    { image: '/images/mathieu9.jfif', position: 'center 30%' },
    { image: '/images/mathieu10.jfif', position: 'center' },
    { image: '/images/mathieu11.jfif', position: 'center' },
    { image: '/images/mathieu12.jfif', position: 'center' },
    { image: '/images/mathieu13.jfif', position: 'center' },
    { image: '/images/mathieu14.jfif', position: 'center 30%' },
  ]

  const slides = [...baseSlides, baseSlides[0]]

  const [activeSlide, setActiveSlide] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(true)

  useEffect(() => {
    let interval

    const start = () => {
      interval = setInterval(() => {
        setActiveSlide((prev) => prev + 1)
      }, 6500)
    }

    const stop = () => {
      if (interval) clearInterval(interval)
    }

    start()

    const handleVisibility = () => {
      if (document.hidden) {
        stop()
      } else {
        stop()
        start()
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      stop()
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  useEffect(() => {
    if (activeSlide === slides.length - 1) {
      const timeout = setTimeout(() => {
        setIsTransitioning(false)
        setActiveSlide(0)

        setTimeout(() => {
          setIsTransitioning(true)
        }, 50)
      }, 900)

      return () => clearTimeout(timeout)
    }
  }, [activeSlide, slides.length])

  return (
    <>
      <Helmet>
        <title>MATCHA — Guitariste & Chanteur</title>
      </Helmet>

      <section className="hero">

        <div className="hero__carousel">
          <div className="hero__carousel-frame"></div>

          <div className="hero__carousel-image">
            <div
              className="hero__track"
              style={{
                transform: `translateX(-${activeSlide * 100}%)`,
                transition: isTransitioning
                  ? 'transform 1.1s cubic-bezier(0.77, 0, 0.175, 1)'
                  : 'none'
              }}
            >
              {slides.map((slide, index) => (
                <div className="hero__slide" key={index}>
                  <img
                    src={slide.image}
                    alt={`Slide ${index + 1}`}
                    style={{ objectPosition: slide.position }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="hero__dots">
            {baseSlides.map((_, index) => (
              <button
                key={index}
                className={`hero__dot ${
                  index === activeSlide % baseSlides.length ? 'is-active' : ''
                }`}
                onClick={() => setActiveSlide(index)}
              />
            ))}
          </div>

        </div>

        <div className="container hero__grid">
          <div className="hero__content">
            <h1 className="hero__title">MATCHA</h1>

            <div className="hero__actions">
              <Link to="/concerts" className="btn-hero-concerts">
                Voir les concerts
              </Link>
            </div>
          </div>
        </div>

      </section>

      <section className="section">
        <NewsletterWidget />
      </section>
    </>
  )
}

export default HomePage