import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../utils/gsap'
import './VideoCarousel.css'

const SLOT_OFFSETS = [-1, 0, 1]

const VideoCarousel = () => {
  const [videos, setVideos] = useState([])
  const [playlistUrl, setPlaylistUrl] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [playingId, setPlayingId] = useState(null)
  const sectionRef = useRef(null)

  useEffect(() => {
    fetch('/api/youtube/playlist', { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : Promise.reject()))
      .then(data => {
        setVideos(data.videos)
        setPlaylistUrl(data.playlistUrl)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    if (!section || videos.length === 0) return

    const header = section.querySelector('.video-section__header')
    const carousel = section.querySelector('.video-carousel')

    gsap.set(header.children, { opacity: 0, y: 24 })
    gsap.set(carousel, { opacity: 0, y: 30 })

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.timeline()
          .to(header.children, { opacity: 1, y: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out' })
          .to(carousel, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.4')
      },
    })
    return () => st.kill()
  }, [videos.length])

  if (videos.length === 0) return null

  const goTo = (index) => {
    setActiveIndex(Math.max(0, Math.min(videos.length - 1, index)))
    setPlayingId(null)
  }

  return (
    <section ref={sectionRef} className="video-section">
      <div className="container">
        <div className="video-section__header">
          <p className="page-label">Dernières vidéos</p>
          <h2 className="video-section__title">Sur scène<br />avec MATCHA</h2>
          <div className="section-divider" />
        </div>

        <div className="video-carousel">
          <button
            type="button"
            className="video-carousel__arrow video-carousel__arrow--prev"
            onClick={() => goTo(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Vidéo précédente"
          >
            ‹
          </button>

          <div className="video-carousel__track">
            {SLOT_OFFSETS.map(offset => {
              const index = activeIndex + offset
              const video = videos[index]
              const isActive = offset === 0

              if (!video) {
                return <div key={offset} className="video-card video-card--empty" data-offset={offset} />
              }

              const isPlaying = isActive && playingId === video.id

              return (
                <div
                  key={video.id}
                  data-offset={offset}
                  className={`video-card ${isActive ? 'video-card--active' : 'video-card--side'}`}
                  onClick={() => (isActive ? setPlayingId(video.id) : goTo(index))}
                >
                  {isPlaying ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
                      title={video.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <img src={video.thumbnail} alt={video.title} loading="lazy" />
                  )}

                  {!isPlaying && isActive && <span className="video-card__play" aria-hidden="true">▶</span>}
                  {!isPlaying && <p className="video-card__title">{video.title}</p>}
                </div>
              )
            })}
          </div>

          <button
            type="button"
            className="video-carousel__arrow video-carousel__arrow--next"
            onClick={() => goTo(activeIndex + 1)}
            disabled={activeIndex === videos.length - 1}
            aria-label="Vidéo suivante"
          >
            ›
          </button>
        </div>

        {playlistUrl && (
          <a href={playlistUrl} target="_blank" rel="noreferrer" className="video-carousel__link">
            Voir toute la playlist sur YouTube →
          </a>
        )}
      </div>
    </section>
  )
}

export default VideoCarousel
