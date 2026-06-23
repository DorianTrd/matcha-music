const { createBuilder } = require('../helpers/supabaseMock')

jest.mock('../../config/supabase', () => ({ from: jest.fn() }))
const supabase = require('../../config/supabase')
const ConcertsService = require('../../services/concertsService')

describe('ConcertsService', () => {
  let service

  beforeEach(() => {
    service = new ConcertsService()
    jest.clearAllMocks()
  })

  it('getConcerts renvoie la liste des concerts à venir', async () => {
    const concerts = [{ id: 1, title: 'Concert A' }]
    supabase.from.mockReturnValueOnce(createBuilder({ data: concerts, error: null }))

    const result = await service.getConcerts()

    expect(result).toEqual(concerts)
  })

  it('getConcerts propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('db down') }))

    await expect(service.getConcerts()).rejects.toThrow('db down')
  })

  it('getAllConcerts renvoie tous les concerts', async () => {
    const concerts = [{ id: 1 }, { id: 2 }]
    supabase.from.mockReturnValueOnce(createBuilder({ data: concerts, error: null }))

    const result = await service.getAllConcerts()

    expect(result).toEqual(concerts)
  })

  it('getAllConcerts propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('db down') }))

    await expect(service.getAllConcerts()).rejects.toThrow('db down')
  })

  it('getConcertBySlug renvoie le concert trouvé', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: { id: 1, slug: 'concert-a' }, error: null }))

    const result = await service.getConcertBySlug('concert-a')

    expect(result).toEqual({ id: 1, slug: 'concert-a' })
  })

  it('getConcertBySlug renvoie null si introuvable', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: { message: 'not found' } }))

    const result = await service.getConcertBySlug('inconnu')

    expect(result).toBeNull()
  })

  it('createConcert insère et renvoie le concert créé', async () => {
    const payload = { title: 'A', date: '2026-01-01', location: 'L', city: 'C', description: 'd', ticket_url: 'u', slug: 's' }
    const builder = createBuilder({ data: { id: 1, ...payload }, error: null })
    supabase.from.mockReturnValueOnce(builder)

    const result = await service.createConcert(payload)

    expect(builder.insert).toHaveBeenCalledWith([payload])
    expect(result).toEqual({ id: 1, ...payload })
  })

  it('createConcert propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('insert failed') }))

    await expect(service.createConcert({})).rejects.toThrow('insert failed')
  })

  it('updateConcert met à jour et renvoie le concert', async () => {
    const builder = createBuilder({ data: { id: 1, title: 'Modifié' }, error: null })
    supabase.from.mockReturnValueOnce(builder)

    const result = await service.updateConcert(1, { title: 'Modifié' })

    expect(builder.update).toHaveBeenCalledWith({ title: 'Modifié' })
    expect(builder.eq).toHaveBeenCalledWith('id', 1)
    expect(result).toEqual({ id: 1, title: 'Modifié' })
  })

  it('updateConcert propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('update failed') }))

    await expect(service.updateConcert(1, {})).rejects.toThrow('update failed')
  })

  it('deleteConcert supprime sans erreur', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: null }))

    await expect(service.deleteConcert(1)).resolves.toBeUndefined()
  })

  it('deleteConcert propage l\'erreur Supabase', async () => {
    supabase.from.mockReturnValueOnce(createBuilder({ data: null, error: new Error('delete failed') }))

    await expect(service.deleteConcert(1)).rejects.toThrow('delete failed')
  })
})
