const express = require('express')
const router = express.Router()
const { getPlaylistVideos } = require('../controllers/youtubeController')

router.get('/playlist', getPlaylistVideos)

module.exports = router
