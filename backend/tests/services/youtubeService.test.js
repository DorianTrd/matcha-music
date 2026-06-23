describe('YoutubeService', () => {
  beforeEach(() => {
    jest.resetModules()
    global.fetch = jest.fn()
  })

  function loadService() {
    const YoutubeService = require('../../services/youtubeService')
    return new YoutubeService()
  }

  const sampleXml = `<?xml version="1.0"?>
    <feed xmlns="http://www.w3.org/2005/Atom" xmlns:yt="x" xmlns:media="m">
      <entry>
        <yt:videoId>abc123</yt:videoId>
        <title>Vidéo 1</title>
        <published>2026-01-01T00:00:00Z</published>
        <media:group>
          <media:thumbnail url="https://img.test/abc123.jpg" />
        </media:group>
      </entry>
      <entry>
        <yt:videoId>def456</yt:videoId>
        <title>Vidéo 2</title>
        <published>2026-02-01T00:00:00Z</published>
      </entry>
    </feed>`

  it('récupère et parse les vidéos de la playlist YouTube', async () => {
    global.fetch.mockResolvedValueOnce({ ok: true, text: () => Promise.resolve(sampleXml) })
    const service = loadService()

    const result = await service.getPlaylistVideos()

    expect(result.videos).toHaveLength(2)
    expect(result.videos[0].id).toBe('def456') // trié par date décroissante
    expect(result.playlistUrl).toContain('PLtest123')
  })

  it('lève une erreur si le flux YouTube est indisponible', async () => {
    global.fetch.mockResolvedValueOnce({ ok: false, status: 503 })
    const service = loadService()

    await expect(service.getPlaylistVideos()).rejects.toThrow('503')
  })

  it('lève une erreur si YOUTUBE_PLAYLIST_ID est manquant', async () => {
    const previous = process.env.YOUTUBE_PLAYLIST_ID
    delete process.env.YOUTUBE_PLAYLIST_ID
    const service = loadService()

    await expect(service.getPlaylistVideos()).rejects.toThrow('YOUTUBE_PLAYLIST_ID')

    process.env.YOUTUBE_PLAYLIST_ID = previous
  })

  it('utilise le cache pour éviter un second appel réseau', async () => {
    global.fetch.mockResolvedValueOnce({ ok: true, text: () => Promise.resolve(sampleXml) })
    const service = loadService()

    await service.getPlaylistVideos()
    await service.getPlaylistVideos()

    expect(global.fetch).toHaveBeenCalledTimes(1)
  })
})
