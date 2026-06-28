import { useState, useEffect } from 'react'
import { Helmet } from 'react-helmet-async'
import { useAuth } from '../../context/AuthContext'
import AdminLayout from './AdminLayout'

// ─── AdminNewsletter ──────────────────────────────────────────
export const AdminNewsletter = () => {
  const { token } = useAuth()
  const [subscribers, setSubscribers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCampaignForm, setShowCampaignForm] = useState(false)
  const [campaign, setCampaign] = useState({ subject: '', message: '' })
  const [sending, setSending] = useState(false)
  const [campaignResult, setCampaignResult] = useState(null)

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

  const deleteSubscriber = async (id) => {
    if (!window.confirm('Supprimer cet abonné ?')) return
    await fetch(`/api/newsletter/admin/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
    setSubscribers(prev => prev.filter(s => s.id !== id))
  }

  const handleCampaignChange = (e) => setCampaign({ ...campaign, [e.target.name]: e.target.value })

  const handleSendCampaign = async (e) => {
    e.preventDefault()
    if (!window.confirm(`Envoyer cette newsletter à ${subscribers.length} abonné(s) ? Cette action est irréversible.`)) return

    setSending(true)
    setCampaignResult(null)
    try {
      const res = await fetch('/api/newsletter/admin/send', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(campaign)
      })
      const data = await res.json()
      if (res.ok) {
        setCampaignResult({ type: 'success', text: data.message })
        setCampaign({ subject: '', message: '' })
        setShowCampaignForm(false)
      } else {
        setCampaignResult({ type: 'error', text: data.error || 'Une erreur est survenue.' })
      }
    } catch {
      setCampaignResult({ type: 'error', text: 'Impossible de contacter le serveur.' })
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <Helmet><title>Newsletter — Admin MATCHA</title><meta name="robots" content="noindex" /></Helmet>
      <AdminLayout active="newsletter">
          <div className="admin-header" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
            <div>
              <h1>Newsletter</h1>
              <p className="text-muted">{subscribers.length} abonné(s) actif(s)</p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-outline" onClick={exportCSV}>⬇ Exporter CSV</button>
              <button className="btn btn-primary" onClick={() => setShowCampaignForm((prev) => !prev)}>
                {showCampaignForm ? 'Annuler' : '✉ Composer une newsletter'}
              </button>
            </div>
          </div>

          {campaignResult && (
            <div className={`alert alert-${campaignResult.type}`} style={{ marginBottom: '1.5rem' }}>{campaignResult.text}</div>
          )}

          {showCampaignForm && (
            <form onSubmit={handleSendCampaign} style={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '1.5rem', marginBottom: '2rem' }}>
              <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Nouvelle newsletter</h2>
              <div className="form-group">
                <label>Sujet *</label>
                <input name="subject" value={campaign.subject} onChange={handleCampaignChange} required />
              </div>
              <div className="form-group">
                <label>Message *</label>
                <textarea name="message" value={campaign.message} onChange={handleCampaignChange} rows={8} required />
              </div>
              <button type="submit" className="btn btn-primary" disabled={sending}>
                {sending ? 'Envoi en cours...' : `Envoyer à ${subscribers.length} abonné(s)`}
              </button>
            </form>
          )}

          {loading ? <p className="text-muted">Chargement...</p> : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead><tr><th>Prénom</th><th>Email</th><th>Date inscription</th><th>Actions</th></tr></thead>
                <tbody>
                  {subscribers.map(s => (
                    <tr key={s.id}>
                      <td>{s.first_name || '—'}</td>
                      <td>{s.email}</td>
                      <td>{new Date(s.created_at).toLocaleDateString('fr-FR')}</td>
                      <td>
                        <button onClick={() => deleteSubscriber(s.id)} className="btn btn-danger" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}>Supprimer</button>
                      </td>
                    </tr>
                  ))}
                  {subscribers.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>Aucun abonné</td></tr>}
                </tbody>
              </table>
            </div>
          )}
      </AdminLayout>
    </>
  )
}

// ─── AdminMessages ────────────────────────────────────────────
export const AdminMessages = () => {
  const { token } = useAuth()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    fetch('/api/contact/admin/messages', { headers })
      .then(r => r.json())
      .then(data => { setMessages(Array.isArray(data) ? data : []); setLoading(false) })
  }, [])

  const markRead = async (id) => {
    await fetch(`/api/contact/admin/messages/${id}/read`, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ read: true })
    })
    setMessages(prev => prev.map(m => m.id === id ? { ...m, read: true } : m))
  }

  const markUnread = async (id) => {
    await fetch(`/api/contact/admin/messages/${id}/read`, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ read: false })
    })
    setMessages(prev => prev.map(m => m.id === id ? { ...m, read: false } : m))
  }

  const deleteMessage = async (id) => {
    if (!window.confirm('Supprimer ce message ?')) return
    await fetch(`/api/contact/admin/messages/${id}`, { method: 'DELETE', headers })
    setMessages(prev => prev.filter(m => m.id !== id))
  }

  const replyToMessage = (message) => {
    const subject = encodeURIComponent(`Re: ${message.subject || 'Votre message'}`)
    const body = encodeURIComponent(`Bonjour ${message.first_name || ''},\n\n`)
    const mailto = `mailto:${message.email}?subject=${subject}&body=${body}`
    window.open(mailto, '_blank', 'noopener,noreferrer')
  }

  return (
    <>
      <Helmet><title>Messages — Admin MATCHA</title><meta name="robots" content="noindex" /></Helmet>
      <AdminLayout active="messages">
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
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
                    <button onClick={() => replyToMessage(m)} className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}>
                      Répondre
                    </button>
                    {m.read ? (
                      <button onClick={() => markUnread(m.id)} className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}>
                        Marquer non lu
                      </button>
                    ) : (
                      <button onClick={() => markRead(m.id)} className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}>
                        Marquer comme lu
                      </button>
                    )}
                    <button onClick={() => deleteMessage(m.id)} className="btn btn-danger" style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}>
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
              {messages.length === 0 && <p className="text-muted">Aucun message</p>}
            </div>
          )}
      </AdminLayout>
    </>
  )
}

// ─── AdminBlog ────────────────────────────────────────────────
export const AdminBlog = () => {
  const { token } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ title: '', slug: '', content: '', category: '', published: false, author_name: 'MATCHA' })
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [formError, setFormError] = useState('')
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }

  const emptyForm = { title: '', slug: '', content: '', category: '', published: false, author_name: 'MATCHA' }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setImageFile(null)
    setImagePreview(null)
    setFormError('')
  }

  const fetchPosts = () => {
    fetch('/api/blog/admin/all', { headers })
      .then(r => r.json())
      .then(data => { setPosts(Array.isArray(data) ? data : []); setLoading(false) })
  }
  useEffect(() => { fetchPosts() }, [])

  const genSlug = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

  const handleChange = (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    const updated = { ...form, [e.target.name]: v }
    if (e.target.name === 'title') updated.slug = genSlug(e.target.value)
    setForm(updated)
  }

  const openCreateForm = () => {
    resetForm()
    setShowForm((prev) => !prev)
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null
    setImageFile(file)
    setImagePreview(file ? URL.createObjectURL(file) : null)
  }

  const openEditForm = (post) => {
    setEditingId(post.id)
    setForm({
      title: post.title || '',
      slug: post.slug || '',
      content: post.content || '',
      category: post.category || '',
      published: Boolean(post.published),
      author_name: post.author_name || 'MATCHA'
    })
    setImageFile(null)
    setImagePreview(post.image_url || null)
    setFormError('')
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    const url = editingId ? `/api/blog/admin/${editingId}` : '/api/blog/admin'
    const method = editingId ? 'PUT' : 'POST'

    const fd = new FormData()
    Object.entries(form).forEach(([key, value]) => {
      fd.append(key, typeof value === 'boolean' ? String(value) : value ?? '')
    })
    if (imageFile) fd.append('image', imageFile)

    const res = await fetch(url, {
      method,
      headers: { Authorization: `Bearer ${token}` },
      body: fd
    })

    if (res.ok) {
      setShowForm(false)
      resetForm()
      fetchPosts()
    } else {
      const data = await res.json().catch(() => ({}))
      setFormError(data.error || 'Une erreur est survenue, vérifiez les champs.')
    }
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
    if (editingId === id) {
      setShowForm(false)
      resetForm()
    }
    fetchPosts()
  }

  return (
    <>
      <Helmet><title>Blog — Admin MATCHA</title><meta name="robots" content="noindex" /></Helmet>
      <AdminLayout active="blog">
          <div className="admin-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div><h1>Blog</h1><p className="text-muted">{posts.length} article(s)</p></div>
            <button className="btn btn-primary" onClick={openCreateForm}>{showForm ? 'Annuler' : '+ Nouvel article'}</button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} style={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: '1.5rem', marginBottom: '2rem' }}>
              <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>{editingId ? 'Modifier l’article' : 'Nouvel article'}</h2>
              {formError && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{formError}</div>}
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
              <div className="form-row">
                <div className="form-group">
                  <label>Auteur</label>
                  <input name="author_name" value={form.author_name} onChange={handleChange} placeholder="MATCHA" />
                </div>
                <div className="form-group">
                  <label>Image de couverture</label>
                  <input type="file" name="image" accept="image/*" onChange={handleImageChange} />
                </div>
              </div>
              {imagePreview && (
                <div style={{ marginBottom: '1rem' }}>
                  <img src={imagePreview} alt="Aperçu" style={{ maxWidth: '220px', borderRadius: 'var(--radius-sm)' }} />
                </div>
              )}
              <div className="form-group"><label>Contenu *</label><textarea name="content" value={form.content} onChange={handleChange} rows={8} required /></div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginBottom: '1rem' }}>
                <input type="checkbox" name="published" checked={form.published} onChange={handleChange} />
                Publier immédiatement
              </label>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary">{editingId ? 'Mettre à jour' : 'Enregistrer'}</button>
                <button type="button" className="btn btn-outline" onClick={() => { setShowForm(false); resetForm() }}>Fermer</button>
              </div>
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
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <button onClick={() => openEditForm(p)} className="btn btn-outline" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}>Modifier</button>
                          <button onClick={() => togglePublish(p)} className="btn btn-outline" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}>{p.published ? 'Dépublier' : 'Publier'}</button>
                          <button onClick={() => handleDelete(p.id)} className="btn btn-danger" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}>Supprimer</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {posts.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>Aucun article</td></tr>}
                </tbody>
              </table>
            </div>
          )}
      </AdminLayout>
    </>
  )
}

export default AdminNewsletter
