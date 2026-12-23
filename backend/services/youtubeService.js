const CACHE_TTL_MS = 60 * 60 * 1000

let cache = { data: null, fetchedAt: 0 }

class YoutubeService {
  async getPlaylistVideos() {
    if (cache.data && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
      return cache.data
    }

    const { YOUTUBE_PLAYLIST_ID: playlistId, YOUTUBE_API_KEY: key } = process.env
    if (!playlistId || !key) {
      throw new Error('YOUTUBE_PLAYLIST_ID ou YOUTUBE_API_KEY manquant.')
    }

    const items = []
    let pageToken = ''
    do {
      const params = new URLSearchParams({
        part: 'snippet,contentDetails,status',
        maxResults: '50',
        playlistId,
        key,
        pageToken
      })
      const res = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?${params}`)
      if (!res.ok) throw new Error(`API YouTube indisponible (${res.status}).`)
      const page = await res.json()
      items.push(...page.items)
      pageToken = page.nextPageToken || ''
    } while (pageToken)

    const videos = items
      .filter(item => item.status.privacyStatus === 'public')
      .map(item => ({
        id: item.contentDetails.videoId,
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails?.high?.url || null,
        publishedAt: item.contentDetails.videoPublishedAt
      }))
      .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
      .slice(0, 50)

    const data = { videos, playlistUrl: `https://youtube.com/playlist?list=${playlistId}` }
    cache = { data, fetchedAt: Date.now() }
    return data
  }
}

module.exports = YoutubeService