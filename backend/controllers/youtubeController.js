const YoutubeService = require('../services/youtubeService')

const youtubeService = new YoutubeService()

// GET /api/youtube/playlist (public)
const getPlaylistVideos = async (req, res) => {
  try {
    const data = await youtubeService.getPlaylistVideos()
    return res.status(200).json(data)
  } catch (err) {
    console.error('Erreur getPlaylistVideos:', err)
    return res.status(500).json({ error: 'Erreur serveur.' })
  }
}

module.exports = { getPlaylistVideos }
