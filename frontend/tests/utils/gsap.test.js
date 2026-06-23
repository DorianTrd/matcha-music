import { gsap, ScrollTrigger } from '../../src/utils/gsap'

describe('utils/gsap', () => {
  it('exporte gsap et ScrollTrigger avec le plugin enregistré', () => {
    expect(gsap).toBeDefined()
    expect(ScrollTrigger).toBeDefined()
    expect(gsap.core.globals().ScrollTrigger).toBe(ScrollTrigger)
  })
})
