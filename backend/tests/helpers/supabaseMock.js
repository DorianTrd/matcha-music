// Reconstitue le query-builder chainable de @supabase/supabase-js sous forme de mock,
// pour permettre aux services de faire .from().select().eq().single() sans vraie connexion DB.
function createBuilder(result) {
  const builder = {}
  const chainMethods = [
    'select', 'eq', 'neq', 'gt', 'gte', 'lt', 'lte',
    'order', 'insert', 'update', 'upsert', 'delete', 'limit', 'match', 'in'
  ]

  chainMethods.forEach((method) => {
    builder[method] = jest.fn(() => builder)
  })

  builder.single = jest.fn(() => Promise.resolve(result))
  builder.maybeSingle = jest.fn(() => Promise.resolve(result))
  builder.then = (onResolve, onReject) => Promise.resolve(result).then(onResolve, onReject)
  builder.catch = (onReject) => Promise.resolve(result).catch(onReject)

  return builder
}

function createStorageBuilder({ uploadResult, publicUrl, removeResult } = {}) {
  return {
    upload: jest.fn(() => Promise.resolve(uploadResult || { data: { path: 'file.jpg' }, error: null })),
    getPublicUrl: jest.fn(() => ({
      data: { publicUrl: publicUrl || 'https://test.supabase.co/storage/v1/object/public/blog-images/file.jpg' }
    })),
    remove: jest.fn(() => Promise.resolve(removeResult || { data: {}, error: null }))
  }
}

module.exports = { createBuilder, createStorageBuilder }
