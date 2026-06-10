import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useAuth } from '../../context/AuthContext'
import './AdminLayout.css'

const AdminConcerts = () => {
  const { token, logout } = useAuth()
  const [concerts, setConcerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ title: '', date: '', location: '', city: '', description: '', ticket_url: '', slug: '' })
  const [feedback, setFeedback] = useState(null)

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
  const emptyForm = { title: '', date: '', location: '', city: '', description: '', ticket_url: '', slug: '' }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const fetchConcerts = async () => {
    const res = await fetch('/api/concerts/admin/all', { headers })
    const data = await res.json()
    setConcerts(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  useEffect(() => { fetchConcerts() }, [])

  const generateSlug = (title) =>
    title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

  const handleChange = (e) => {
    const updated = { ...form, [e.target.name]: e.target.value }
    if (e.target.name === 'title') updated.slug = generateSlug(e.target.value)
    setForm(updated)
  }

  const openCreateForm = () => {
    resetForm()
    setShowForm((prev) => !prev)
  }

  const openEditForm = (concert) => {
    setEditingId(concert.id)
    setForm({
      title: concert.title || '',
      date: concert.date ? new Date(concert.date).toISOString().slice(0, 16) : '',
      location: concert.location || '',
      city: concert.city || '',
      description: concert.description || '',
      ticket_url: concert.ticket_url || '',
      slug: concert.slug || ''
    })
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const isEditing = Boolean(editingId)
    const res = await fetch(isEditing ? `/api/concerts/admin/${editingId}` : '/api/concerts/admin', {
      method: isEditing ? 'PUT' : 'POST', headers, body: JSON.stringify(form)
    })
    const data = await res.json()
    if (res.ok) {
      setFeedback({ type: 'success', msg: isEditing ? 'Concert modifié !' : 'Concert ajouté !' })
      setShowForm(false)
      resetForm()
      fetchConcerts()
    } else {
      setFeedback({ type: 'error', msg: data.error })
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce concert ?')) return
    const res = await fetch(`/api/concerts/admin/${id}`, { method: 'DELETE', headers })
    if (res.ok) {
      if (editingId === id) {
        setShowForm(false)
        resetForm()
      }
      fetchConcerts()
    }
  }

  const formatDate = (d) => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <>
      <Helmet><title>Concerts — Admin MATCHA</title><meta name="robots" content="noindex" /></Helmet>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-sidebar__logo">MATCHA</div>
          <nav className="admin-sidebar__nav">
            <Link to="/admin" className="admin-nav-link">Dashboard</Link>
            <Link to="/admin/concerts" className="admin-nav-link active">🎵 Concerts</Link>
            <Link to="/admin/courses" className="admin-nav-link">🎸 Réservations</Link>
            <Link to="/admin/blog" className="admin-nav-link">✍️ Blog</Link>
            <Link to="/admin/newsletter" className="admin-nav-link">📧 Newsletter</Link>
            <Link to="/admin/messages" className="admin-nav-link">💬 Messages</Link>
          </nav>
          <div className="admin-sidebar__footer">
            <button onClick={logout} className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}>Déconnexion</button>
          </div>
        </aside>

        <main className="admin-main">
          <div className="admin-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1>Concerts</h1>
              <p className="text-muted">{concerts.length} concert(s) au total</p>
            </div>
            <button className="btn btn-primary" onClick={openCreateForm}>
              {showForm ? 'Annuler' : '+ Ajouter un concert'}
            </button>
          </div>

          {feedback && (
            <div className={`alert alert-${feedback.type}`} style={{ marginBottom: '1rem' }}>{feedback.msg}</div>
          )}

          {showForm && (
            <form onSubmit={handleSubmit} style={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '1.5rem', marginBottom: '2rem' }}>
              <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>{editingId ? 'Modifier le concert' : 'Nouveau concert'}</h2>
              <div className="form-row">
                <div className="form-group"><label>Titre *</label><input name="title" value={form.title} onChange={handleChange} required /></div>
                <div className="form-group"><label>Date & heure *</label><input name="date" type="datetime-local" value={form.date} onChange={handleChange} required /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Lieu *</label><input name="location" value={form.location} onChange={handleChange} required /></div>
                <div className="form-group"><label>Ville</label><input name="city" value={form.city} onChange={handleChange} /></div>
              </div>
              <div className="form-group"><label>Description</label><textarea name="description" value={form.description} onChange={handleChange} rows={2} /></div>
              <div className="form-row">
                <div className="form-group"><label>Lien vers le site internet du lieu du concert</label><input name="ticket_url" value={form.ticket_url} onChange={handleChange} /></div>
                <div className="form-group"><label>Slug (URL)</label><input name="slug" value={form.slug} onChange={handleChange} required /></div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary">{editingId ? 'Mettre à jour' : 'Enregistrer'}</button>
                <button type="button" className="btn btn-outline" onClick={() => { setShowForm(false); resetForm() }}>Fermer</button>
              </div>
            </form>
          )}

          {loading ? <p className="text-muted">Chargement...</p> : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr><th>Date</th><th>Titre</th><th>Lieu</th><th>Ville</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {concerts.map(c => (
                    <tr key={c.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>{formatDate(c.date)}</td>
                      <td>{c.title}</td>
                      <td>{c.location}</td>
                      <td>{c.city || '—'}</td>
                      <td>
                        <button onClick={() => openEditForm(c)} className="btn btn-outline" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', marginRight: '0.4rem' }}>Modifier</button>
                        <button onClick={() => handleDelete(c.id)} className="btn btn-danger" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}>Supprimer</button>
                      </td>
                    </tr>
                  ))}
                  {concerts.length === 0 && (
                    <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>Aucun concert</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </>
  )
}

export default AdminConcerts
