function mockReq(overrides = {}) {
  return { body: {}, params: {}, query: {}, headers: {}, ...overrides }
}

function mockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis()
  }
}

module.exports = { mockReq, mockRes }
