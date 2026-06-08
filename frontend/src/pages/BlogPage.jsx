import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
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

  const filtered = activeCategory === 'all' ? posts : posts.filter(p => p.category === activeCategory)

  const formatDate = (d) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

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
          <p className="page-subtitle">Concerts, musique & coulisses</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {/* Filtres catégories */}
          {categories.length > 1 && (
            <div className="blog-filters">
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

          {loading && <p className="text-muted">Chargement des articles...</p>}

          {!loading && filtered.length === 0 && (
            <p className="text-muted">Aucun article pour le moment. Revenez bientôt !</p>
          )}

          <div className="blog-grid">
            {filtered.map(post => (
              <article key={post.id} className="blog-card">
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
                  Lire l'article →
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
