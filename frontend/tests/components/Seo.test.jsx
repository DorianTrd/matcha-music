import { render, waitFor } from '@testing-library/react'
import { HelmetProvider } from 'react-helmet-async'
import Seo from '../../src/components/Seo'

async function renderSeo(props, expectedImageContent) {
  render(
    <HelmetProvider>
      <Seo {...props} />
    </HelmetProvider>
  )
  await waitFor(() => {
    expect(document.querySelector('meta[property="og:image"]')).toHaveAttribute('content', expectedImageContent)
  })
}

describe('Seo', () => {
  it('définit le titre, la description et les balises Open Graph', async () => {
    await renderSeo(
      { title: 'Mon titre', description: 'Ma description', path: '/concerts' },
      'http://localhost:5173/images/mathieu8.jpg'
    )

    expect(document.title).toBe('Mon titre')
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', 'Ma description')
    expect(document.querySelector('meta[property="og:title"]')).toHaveAttribute('content', 'Mon titre')
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'http://localhost:5173/concerts')
  })

  it('utilise une image absolue telle quelle si elle commence par http', async () => {
    await renderSeo({ title: 'T', description: 'D', image: 'https://cdn.test/img.jpg' }, 'https://cdn.test/img.jpg')
  })

  it('préfixe une image relative avec le SITE_URL', async () => {
    await renderSeo({ title: 'T', description: 'D', image: '/images/photo.jpg' }, 'http://localhost:5173/images/photo.jpg')
  })
})
