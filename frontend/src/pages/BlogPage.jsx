import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useScrollReveal } from '../hooks/useScrollReveal'
import './BlogPage.css'

const BlogPage = () => {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('all')

  useEffect(() => {
    fetch('/api/blog')
      .then(r => r.json())
      .then(data => { setPosts(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const categories = ['all', ...new Set(posts.map(p => p.category).filter(Boolean))]

  const categoryLabel = {
    all: 'Tous',
    concerts: 'Concerts',
    'cours-guitare': 'Cours de guitare',
    actualite: 'Actualité',
    coulisses: 'Coulisses',
  }

  const categoryColor = {
    concerts: '#FFB703',
    'cours-guitare': '#219EBC',
    actualite: '#FB8500',
    coulisses: '#8ECAE6',
  }

  const filtered = activeCategory === 'all' ? posts : posts.filter(p => p.category === activeCategory)

  const formatDate = (d) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  const filtersRef = useScrollReveal({ delay: 0 })
  const gridRef    = useScrollReveal({ delay: 0.1 })

  return (
    <>
      <Helmet>
        <title>Blog — MATCHA | Concerts, Guitare & Actualités</title>
        <meta name="description" content="Suivez l'actualité de MATCHA : dates de concerts, conseils guitare, coulisses de la musique indépendante en Savoie et Haute-Savoie." />
      </Helmet>

      <section className="page-header">
        <div className="container">
          <p className="page-label">Journal</p>
          <h1>Blog</h1>
          <p className="page-subtitle">Concerts, musique &amp; coulisses</p>
        </div>
      </section>

      <section className="section">
        <div className="container">

          {categories.length > 1 && (
            <div ref={filtersRef} className="blog-filters">
              {categories.map(cat => (
                <button
                  key={cat}
                  className={`blog-filter-btn ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {categoryLabel[cat] || cat}
                </button>
              ))}
            </div>
          )}

          {loading && <p className="blog-state">Chargement des articles...</p>}

          {!loading && filtered.length === 0 && (
            <p className="blog-state">Aucun article pour le moment. Revenez bientôt !</p>
          )}

          <div ref={gridRef} className="blog-grid">
            {filtered.map(post => (
              <article
                key={post.id}
                className="blog-card"
                style={{ '--cat-color': categoryColor[post.category] || '#FFB703' }}
              >
                <div className="blog-card__accent" />
                <div className="blog-card__meta">
                  {post.category && (
                    <span className="blog-card__category">{categoryLabel[post.category] || post.category}</span>
                  )}
                  <span className="blog-card__date">{formatDate(post.published_at)}</span>
                </div>
                <h2 className="blog-card__title">
                  <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                {post.excerpt && (
                  <p className="blog-card__excerpt">{post.excerpt}</p>
                )}
                <Link to={`/blog/${post.slug}`} className="blog-card__link">
                  Lire l'article
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export default BlogPage
