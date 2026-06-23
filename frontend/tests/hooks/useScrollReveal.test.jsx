import { render } from '@testing-library/react'

const gsapSet = vi.fn()
const gsapTo = vi.fn()
const stKill = vi.fn()
let lastScrollTriggerOpts = null

vi.mock('../../src/utils/gsap', () => ({
  gsap: { set: (...args) => gsapSet(...args), to: (...args) => gsapTo(...args) },
  ScrollTrigger: {
    create: (opts) => {
      lastScrollTriggerOpts = opts
      return { kill: stKill }
    }
  }
}))

const { useScrollReveal } = await import('../../src/hooks/useScrollReveal')

function TestComponent({ opts }) {
  const ref = useScrollReveal(opts)
  return <div ref={ref}>contenu</div>
}

describe('useScrollReveal', () => {
  beforeEach(() => {
    gsapSet.mockClear()
    gsapTo.mockClear()
    stKill.mockClear()
    lastScrollTriggerOpts = null
  })

  it('initialise l\'élément en opacité 0 et configure le ScrollTrigger', () => {
    render(<TestComponent opts={{}} />)

    expect(gsapSet).toHaveBeenCalledWith(expect.anything(), { opacity: 0, y: 32 })
    expect(lastScrollTriggerOpts.start).toBe('top 90%')
  })

  it('applique les options personnalisées (y, duration, delay)', () => {
    render(<TestComponent opts={{ y: 10, duration: 0.5, delay: 0.3 }} />)

    expect(gsapSet).toHaveBeenCalledWith(expect.anything(), { opacity: 0, y: 10 })
  })

  it('anime l\'élément quand onEnter est déclenché', () => {
    render(<TestComponent opts={{ duration: 1, delay: 0.2 }} />)

    lastScrollTriggerOpts.onEnter()

    expect(gsapTo).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      opacity: 1, y: 0, duration: 1, delay: 0.2
    }))
  })

  it('détruit le ScrollTrigger au démontage', () => {
    const { unmount } = render(<TestComponent opts={{}} />)
    unmount()

    expect(stKill).toHaveBeenCalledTimes(1)
  })
})
