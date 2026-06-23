import { render, screen, waitFor, fireEvent } from '@testing-library/react'

vi.mock('../../src/utils/gsap', () => ({
  gsap: { set: vi.fn(), timeline: vi.fn(() => ({ to: vi.fn().mockReturnThis() })) },
  ScrollTrigger: { create: vi.fn(() => ({ kill: vi.fn() })) }
}))

const { default: VideoCarousel } = await import('../../src/components/VideoCarousel')

const sampleVideos = [
  { id: 'v1', title: 'Vidéo 1', thumbnail: 'https://img.test/v1.jpg' },
  { id: 'v2', title: 'Vidéo 2', thumbnail: 'https://img.test/v2.jpg' },
  { id: 'v3', title: 'Vidéo 3', thumbnail: 'https://img.test/v3.jpg' }
]

describe('VideoCarousel', () => {
  beforeEach(() => {
    global.fetch = vi.fn()
  })

  it('ne rend rien si aucune vidéo n\'est chargée', async () => {
    global.fetch.mockResolvedValueOnce({ ok: false })
    const { container } = render(<VideoCarousel />)

    await waitFor(() => expect(container).toBeEmptyDOMElement())
  })

  it('ne rend rien si le fetch échoue', async () => {
    global.fetch.mockRejectedValueOnce(new Error('network down'))
    const { container } = render(<VideoCarousel />)

    await waitFor(() => expect(container).toBeEmptyDOMElement())
  })

  it('affiche les vidéos et navigue avec les flèches', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ videos: sampleVideos, playlistUrl: 'https://youtube.com/playlist?list=PL1' })
    })

    render(<VideoCarousel />)

    await waitFor(() => expect(screen.getByText('Vidéo 1')).toBeInTheDocument())
    expect(screen.getByText(/Voir toute la playlist/)).toHaveAttribute('href', 'https://youtube.com/playlist?list=PL1')

    fireEvent.click(screen.getByLabelText('Vidéo suivante'))
    await waitFor(() => expect(screen.getByText('Vidéo 2')).toBeInTheDocument())

    fireEvent.click(screen.getByLabelText('Vidéo précédente'))
    await waitFor(() => expect(screen.getByText('Vidéo 1')).toBeInTheDocument())
  })

  it('lit la vidéo active au clic (affiche un iframe)', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ videos: sampleVideos, playlistUrl: 'https://youtube.com/playlist?list=PL1' })
    })

    const { container } = render(<VideoCarousel />)
    await waitFor(() => expect(screen.getByText('Vidéo 1')).toBeInTheDocument())

    fireEvent.click(container.querySelector('.video-card--active'))

    await waitFor(() => expect(container.querySelector('iframe')).toBeInTheDocument())
  })
})
