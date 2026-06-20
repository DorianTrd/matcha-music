const { XMLParser } = require('fast-xml-parser')

const CACHE_TTL_MS = 60 * 60 * 1000 // 1h — évite de re-fetch le flux RSS à chaque visite
const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' })

let cache = { data: null, fetchedAt: 0 }

class YoutubeService {
  async getPlaylistVideos() {
    if (cache.data && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
      return cache.data
    }

    const playlistId = process.env.YOUTUBE_PLAYLIST_ID
    if (!playlistId) {
      throw new Error('YOUTUBE_PLAYLIST_ID manquant dans les variables d\'environnement.')
    }

    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`)
    if (!res.ok) {
      throw new Error(`Flux YouTube indisponible (${res.status}).`)
    }

    const xml = await res.text()
    const parsed = parser.parse(xml)
    const entries = parsed?.feed?.entry
    const list = Array.isArray(entries) ? entries : entries ? [entries] : []

    const videos = list
      .map(entry => ({
        id: entry['yt:videoId'],
        title: entry.title,
        thumbnail: entry['media:group']?.['media:thumbnail']?.['@_url'] || null,
        publishedAt: entry.published
      }))
      .filter(video => video.id)
      .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))

    const data = { videos, playlistUrl: `https://youtube.com/playlist?list=${playlistId}` }
    cache = { data, fetchedAt: Date.now() }
    return data
  }
}

module.exports = YoutubeService
