const { mockReq, mockRes } = require('../helpers/express')

const mockGetPlaylistVideos = jest.fn()
jest.mock('../../services/youtubeService', () => jest.fn().mockImplementation(() => ({
  getPlaylistVideos: mockGetPlaylistVideos
})))

const { getPlaylistVideos } = require('../../controllers/youtubeController')

describe('youtubeController.getPlaylistVideos', () => {
  beforeEach(() => jest.clearAllMocks())

  it('renvoie 200 avec les vidéos', async () => {
    mockGetPlaylistVideos.mockResolvedValueOnce({ videos: [], playlistUrl: 'url' })
    const res = mockRes()

    await getPlaylistVideos(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('renvoie 500 si le service échoue', async () => {
    mockGetPlaylistVideos.mockRejectedValueOnce(new Error('boom'))
    const res = mockRes()

    await getPlaylistVideos(mockReq(), res)

    expect(res.status).toHaveBeenCalledWith(500)
  })
})
