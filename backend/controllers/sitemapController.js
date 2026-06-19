const BlogService = require('../services/blogService')

const blogService = new BlogService()
const SITE_URL = process.env.FRONTEND_URL && process.env.FRONTEND_URL.startsWith('http')
  ? process.env.FRONTEND_URL
  : 'https://matcha-music.fr'

const STATIC_PAGES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/concerts', changefreq: 'weekly', priority: '0.8' },
  { path: '/cours-guitare', changefreq: 'monthly', priority: '0.8' },
  { path: '/blog', changefreq: 'weekly', priority: '0.7' },
  { path: '/contact', changefreq: 'monthly', priority: '0.5' },
]

const urlEntry = (loc, lastmod, changefreq, priority) => `
  <url>
    <loc>${loc}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`

// GET /sitemap.xml (public)
const getSitemap = async (req, res) => {
  try {
    const posts = await blogService.getPosts()

    const staticEntries = STATIC_PAGES.map(({ path, changefreq, priority }) =>
      urlEntry(`${SITE_URL}${path}`, null, changefreq, priority)
    )

    const blogEntries = posts.map((post) =>
      urlEntry(
        `${SITE_URL}/blog/${post.slug}`,
        post.published_at ? new Date(post.published_at).toISOString().split('T')[0] : null,
        'monthly',
        '0.6'
      )
    )

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${staticEntries.join('')}${blogEntries.join('')}
</urlset>`

    res.set('Content-Type', 'application/xml')
    return res.status(200).send(xml)
  } catch (err) {
    console.error('Erreur génération sitemap:', err)
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

module.exports = { getSitemap }
