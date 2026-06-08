import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import './BlogPostPage.css'

const BlogPostPage = () => {
  const { slug } = useParams()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    fetch(`/api/blog/${slug}`)
      .then(r => {
        if (r.status === 404) { setNotFound(true); setLoading(false); return null }
        return r.json()
      })
      .then(data => {
        if (data) { setPost(data); setLoading(false) }
      })
      .catch(() => { setNotFound(true); setLoading(false) })
  }, [slug])

  const formatDate = (d) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  if (loading) return (
    <div className="container" style={{ padding: '4rem 1.25rem' }}>
      <p className="text-muted">Chargement...</p>
    </div>
  )

  if (notFound) return (
    <div className="container" style={{ padding: '4rem 1.25rem', textAlign: 'center' }}>
      <h1>Article introuvable</h1>
      <p className="text-muted" style={{ margin: '1rem 0' }}>Cet article n'existe pas ou a été supprimé.</p>
      <Link to="/blog" className="btn btn-outline">← Retour au blog</Link>
    </div>
  )

  return (
    <>
      <Helmet>
        <title>{post.meta_title || post.title} — MATCHA</title>
        <meta name="description" content={post.meta_description || post.excerpt || ''} />
        <meta property="og:title" content={post.meta_title || post.title} />
        <meta property="og:description" content={post.meta_description || post.excerpt || ''} />
        <link rel="canonical" href={`https://matcha-music.fr/blog/${post.slug}`} />
      </Helmet>

      <article className="blog-post">
        <div className="container blog-post__container">

          <div className="blog-post__back">
            <Link to="/blog">← Retour au blog</Link>
          </div>

          <header className="blog-post__header">
            <div className="blog-post__meta">
              {post.category && (
                <span className="blog-card__category">{post.category}</span>
              )}
              {post.published_at && (
                <span className="blog-card__date">{formatDate(post.published_at)}</span>
              )}
            </div>
            <h1 className="blog-post__title">{post.title}</h1>
            {post.excerpt && (
              <p className="blog-post__excerpt">{post.excerpt}</p>
            )}
          </header>

          <div className="blog-post__content">
            {post.content.split('\n').map((para, i) =>
              para.trim() ? <p key={i}>{para}</p> : <br key={i} />
            )}
          </div>

          <footer className="blog-post__footer">
            <p>Article écrit par <strong>MATCHA</strong> — Mathieu Chapignac</p>
            <Link to="/blog" className="btn btn-outline">← Voir tous les articles</Link>
          </footer>
        </div>
      </article>
    </>
  )
}

export default BlogPostPage
