import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useAuth } from '../../context/AuthContext'
import './AdminLayout.css'

// ─── AdminNewsletter ──────────────────────────────────────────
export const AdminNewsletter = () => {
  const { token, logout } = useAuth()
  const [subscribers, setSubscribers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/newsletter/subscribers', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => { setSubscribers(Array.isArray(data) ? data : []); setLoading(false) })
  }, [])

  const exportCSV = () => {
    const rows = [['Prénom', 'Email', 'Date inscription'], ...subscribers.map(s => [s.first_name || '', s.email, new Date(s.created_at).toLocaleDateString('fr-FR')])]
    const csv = rows.map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'abonnes-newsletter.csv'; a.click()
  }

  return (
    <>
      <Helmet><title>Newsletter — Admin MATCHA</title><meta name="robots" content="noindex" /></Helmet>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-sidebar__logo">MATCHA</div>
          <nav className="admin-sidebar__nav">
            <Link to="/admin" className="admin-nav-link">Dashboard</Link>
            <Link to="/admin/concerts" className="admin-nav-link">🎵 Concerts</Link>
            <Link to="/admin/courses" className="admin-nav-link">🎸 Réservations</Link>
            <Link to="/admin/blog" className="admin-nav-link">✍️ Blog</Link>
            <Link to="/admin/newsletter" className="admin-nav-link active">📧 Newsletter</Link>
            <Link to="/admin/messages" className="admin-nav-link">💬 Messages</Link>
          </nav>
          <div className="admin-sidebar__footer">
            <button onClick={logout} className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}>Déconnexion</button>
          </div>
        </aside>
        <main className="admin-main">
          <div className="admin-header" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
            <div>
              <h1>Newsletter</h1>
              <p className="text-muted">{subscribers.length} abonné(s) actif(s)</p>
            </div>
            <button className="btn btn-outline" onClick={exportCSV}>⬇ Exporter CSV</button>
          </div>
          {loading ? <p className="text-muted">Chargement...</p> : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead><tr><th>Prénom</th><th>Email</th><th>Date inscription</th></tr></thead>
                <tbody>
                  {subscribers.map(s => (
                    <tr key={s.id}>
                      <td>{s.first_name || '—'}</td>
                      <td>{s.email}</td>
                      <td>{new Date(s.created_at).toLocaleDateString('fr-FR')}</td>
                    </tr>
                  ))}
                  {subscribers.length === 0 && <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>Aucun abonné</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </>
  )
}

// ─── AdminMessages ────────────────────────────────────────────
export const AdminMessages = () => {
  const { token, logout } = useAuth()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    fetch('/api/contact/admin/messages', { headers })
      .then(r => r.json())
      .then(data => { setMessages(Array.isArray(data) ? data : []); setLoading(false) })
  }, [])

  const markRead = async (id) => {
    await fetch(`/api/contact/admin/messages/${id}/read`, { method: 'PUT', headers })
    setMessages(prev => prev.map(m => m.id === id ? { ...m, read: true } : m))
  }

  return (
    <>
      <Helmet><title>Messages — Admin MATCHA</title><meta name="robots" content="noindex" /></Helmet>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-sidebar__logo">MATCHA</div>
          <nav className="admin-sidebar__nav">
            <Link to="/admin" className="admin-nav-link">Dashboard</Link>
            <Link to="/admin/concerts" className="admin-nav-link">🎵 Concerts</Link>
            <Link to="/admin/courses" className="admin-nav-link">🎸 Réservations</Link>
            <Link to="/admin/blog" className="admin-nav-link">✍️ Blog</Link>
            <Link to="/admin/newsletter" className="admin-nav-link">📧 Newsletter</Link>
            <Link to="/admin/messages" className="admin-nav-link active">💬 Messages</Link>
          </nav>
          <div className="admin-sidebar__footer">
            <button onClick={logout} className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}>Déconnexion</button>
          </div>
        </aside>
        <main className="admin-main">
          <div className="admin-header">
            <h1>Messages</h1>
            <p className="text-muted">{messages.filter(m => !m.read).length} non lu(s)</p>
          </div>
          {loading ? <p className="text-muted">Chargement...</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {messages.map(m => (
                <div key={m.id} className="card" style={{ borderColor: m.read ? 'var(--color-border)' : 'var(--color-accent)', opacity: m.read ? 0.7 : 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <div>
                      <strong>{m.first_name} {m.last_name}</strong>
                      <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginLeft: '0.5rem' }}>{m.email}</span>
                      {m.phone && (
                        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginLeft: '0.5rem' }}>• {m.phone}</span>
                      )}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{new Date(m.created_at).toLocaleDateString('fr-FR')}</span>
                  </div>
                  {m.subject && <p style={{ fontSize: '0.85rem', color: 'var(--color-accent)', marginBottom: '0.25rem' }}>Objet : {m.subject}</p>}
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', lineHeight: 1.7 }}>{m.message}</p>
                  {!m.read && (
                    <button onClick={() => markRead(m.id)} className="btn btn-outline" style={{ marginTop: '0.75rem', fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}>
                      Marquer comme lu
                    </button>
                  )}
                </div>
              ))}
              {messages.length === 0 && <p className="text-muted">Aucun message</p>}
            </div>
          )}
        </main>
      </div>
    </>
  )
}

// ─── AdminBlog ────────────────────────────────────────────────
export const AdminBlog = () => {
  const { token, logout } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', slug: '', content: '', excerpt: '', meta_title: '', meta_description: '', category: '', published: false })
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }

  const fetchPosts = () => {
    fetch('/api/blog/admin/all', { headers })
      .then(r => r.json())
      .then(data => { setPosts(Array.isArray(data) ? data : []); setLoading(false) })
  }
  useEffect(() => { fetchPosts() }, [])

  const genSlug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

  const handleChange = (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    const updated = { ...form, [e.target.name]: v }
    if (e.target.name === 'title') updated.slug = genSlug(e.target.value)
    setForm(updated)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const res = await fetch('/api/blog/admin', { method: 'POST', headers, body: JSON.stringify(form) })
    if (res.ok) { setShowForm(false); fetchPosts() }
  }

  const togglePublish = async (post) => {
    await fetch(`/api/blog/admin/${post.id}`, {
      method: 'PUT', headers, body: JSON.stringify({ published: !post.published })
    })
    fetchPosts()
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cet article ?')) return
    await fetch(`/api/blog/admin/${id}`, { method: 'DELETE', headers })
    fetchPosts()
  }

  return (
    <>
      <Helmet><title>Blog — Admin MATCHA</title><meta name="robots" content="noindex" /></Helmet>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-sidebar__logo">MATCHA</div>
          <nav className="admin-sidebar__nav">
            <Link to="/admin" className="admin-nav-link">Dashboard</Link>
            <Link to="/admin/concerts" className="admin-nav-link">🎵 Concerts</Link>
            <Link to="/admin/courses" className="admin-nav-link">🎸 Réservations</Link>
            <Link to="/admin/blog" className="admin-nav-link active">✍️ Blog</Link>
            <Link to="/admin/newsletter" className="admin-nav-link">📧 Newsletter</Link>
            <Link to="/admin/messages" className="admin-nav-link">💬 Messages</Link>
          </nav>
          <div className="admin-sidebar__footer">
            <button onClick={logout} className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}>Déconnexion</button>
          </div>
        </aside>
        <main className="admin-main">
          <div className="admin-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div><h1>Blog</h1><p className="text-muted">{posts.length} article(s)</p></div>
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>{showForm ? 'Annuler' : '+ Nouvel article'}</button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} style={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '1.5rem', marginBottom: '2rem' }}>
              <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Nouvel article</h2>
              <div className="form-group"><label>Titre *</label><input name="title" value={form.title} onChange={handleChange} required /></div>
              <div className="form-row">
                <div className="form-group"><label>Slug (URL)</label><input name="slug" value={form.slug} onChange={handleChange} /></div>
                <div className="form-group"><label>Catégorie</label>
                  <select name="category" value={form.category} onChange={handleChange}>
                    <option value="">Choisir...</option>
                    <option value="concerts">Concerts</option>
                    <option value="cours-guitare">Cours de guitare</option>
                    <option value="actualite">Actualité</option>
                    <option value="coulisses">Coulisses</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Résumé (excerpt)</label><textarea name="excerpt" value={form.excerpt} onChange={handleChange} rows={2} /></div>
              <div className="form-group"><label>Contenu *</label><textarea name="content" value={form.content} onChange={handleChange} rows={8} required /></div>
              <div className="form-row">
                <div className="form-group"><label>Meta title (SEO)</label><input name="meta_title" value={form.meta_title} onChange={handleChange} /></div>
                <div className="form-group"><label>Meta description (SEO)</label><input name="meta_description" value={form.meta_description} onChange={handleChange} /></div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginBottom: '1rem' }}>
                <input type="checkbox" name="published" checked={form.published} onChange={handleChange} />
                Publier immédiatement
              </label>
              <button type="submit" className="btn btn-primary">Enregistrer</button>
            </form>
          )}

          {loading ? <p className="text-muted">Chargement...</p> : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead><tr><th>Titre</th><th>Catégorie</th><th>Statut</th><th>Date</th><th>Actions</th></tr></thead>
                <tbody>
                  {posts.map(p => (
                    <tr key={p.id}>
                      <td>{p.title}</td>
                      <td>{p.category || '—'}</td>
                      <td><span className={`badge ${p.published ? 'badge-confirmed' : 'badge-pending'}`}>{p.published ? 'Publié' : 'Brouillon'}</span></td>
                      <td>{p.published_at ? new Date(p.published_at).toLocaleDateString('fr-FR') : '—'}</td>
                      <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <button onClick={() => togglePublish(p)} className="btn btn-outline" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}>{p.published ? 'Dépublier' : 'Publier'}</button>
                        <button onClick={() => handleDelete(p.id)} className="btn btn-danger" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}>Supprimer</button>
                      </td>
                    </tr>
                  ))}
                  {posts.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>Aucun article</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </>
  )
}

export default AdminNewsletter
