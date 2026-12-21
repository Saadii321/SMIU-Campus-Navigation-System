import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CampusMap from '../src/components/CampusMap'
import AlgorithmComparison from '../src/components/AlgorithmComparison'
import useExplorationPlayback from '../src/hooks/useExplorationPlayback'
import { routeLinks } from '../src/map/geometry'

// This test-only graph lets exploration visit nodes that share no walking edge.
const graph = {
  nodes: [
    { id: 'start', name: 'Test start', coordinates: { x: 0, y: 0 } },
    { id: 'branch', name: 'Test branch', coordinates: { x: 1, y: 1 } },
    { id: 'goal', name: 'Test goal', coordinates: { x: 2, y: 0 } },
  ],
  edges: [
    { from_node_id: 'start', to_node_id: 'branch', distance_m: 2 },
    { from_node_id: 'start', to_node_id: 'goal', distance_m: 3 },
  ],
}
const names = new Map(graph.nodes.map(({ id, name }) => [id, name]))
const observations = ['start', 'branch', 'goal']

function PlaybackFixture({ sequence = observations, route = ['start', 'goal'] }) {
  const [order, setOrder] = useState(sequence)
  const playback = useExplorationPlayback(order)
  return (
    <>
      <button onClick={() => { playback.reset(); setOrder(['branch']) }}>Replace displayed result</button>
      <CampusMap graph={graph} route={route} segments={routeLinks(route, graph.edges)} playback={playback} names={names} />
    </>
  )
}

let container
let root
let preference

function control(selector) {
  return container.querySelector(selector)
}

function click(name) {
  return act(async () => control('[aria-label="' + name + '"]').click())
}

function render(element) {
  return act(async () => root.render(element))
}

beforeEach(() => {
  vi.stubEnv('VITE_GOOGLE_MAPS_API_KEY', '')
  vi.useFakeTimers()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  preference = new EventTarget()
  preference.matches = false
  vi.stubGlobal('matchMedia', () => preference)
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  if (root) await act(async () => root.unmount())
  container.remove()
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('Exploration playback', () => {
  it('starts paused, steps through selection order, and draws only the final route edges', async () => {
    await render(<PlaybackFixture />)
    expect(control('[data-current]').dataset.current).toBe('start')
    expect(control('[aria-label="Previous step"]').disabled).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
    await click('Next step')
    expect(control('[data-current]').dataset.current).toBe('branch')
    expect(control('[data-earlier]').dataset.earlier).toBe('start')
    const overlay = control('.route-links').innerHTML
    await click('Next step')
    expect(control('[data-current]').dataset.current).toBe('goal')
    expect(control('.route-links').innerHTML).toBe(overlay)
    expect(control('#playback-step').textContent).toBe('Step 3 / 3 · Test goal')
    expect(control('[aria-label="Next step"]').disabled).toBe(true)
    expect(control('[aria-label="Play exploration"]').disabled).toBe(true)
    await click('Previous step')
    expect(control('#playback-step').textContent).toContain('Step 2 / 3')
    await click('Restart exploration')
    expect(control('#playback-step').textContent).toContain('Step 1 / 3')
  })

  it('advances on a timer, pauses, resumes, and stops at the last entry', async () => {
    await render(<PlaybackFixture />)
    await click('Play exploration')
    await act(async () => vi.advanceTimersByTime(700))
    expect(control('#playback-step').textContent).toContain('Step 2 / 3')
    await click('Pause exploration')
    expect(vi.getTimerCount()).toBe(0)
    await act(async () => vi.advanceTimersByTime(2100))
    expect(control('#playback-step').textContent).toContain('Step 2 / 3')
    await click('Play exploration')
    await act(async () => vi.advanceTimersByTime(700))
    expect(control('#playback-step').textContent).toContain('Step 3 / 3')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('scrubs with native range input, resetting the autoplay timer', async () => {
    await render(<PlaybackFixture />)
    await click('Play exploration')
    const slider = control('input[type="range"]')
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(slider, '2')
      slider.dispatchEvent(new Event('input', { bubbles: true }))
      slider.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(slider.getAttribute('aria-valuetext')).toBe('Step 3 / 3 · Test goal')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('cleans up timers on result replacement and unmount', async () => {
    await render(<PlaybackFixture />)
    await click('Play exploration')
    await act(async () => control('button').click())
    expect(control('#playback-step').textContent).toBe('Step 1 / 1 · Test branch')
    expect(vi.getTimerCount()).toBe(0)
    await act(async () => root.unmount())
    root = createRoot(container)
    await render(<PlaybackFixture />)
    await click('Play exploration')
    expect(vi.getTimerCount()).toBeGreaterThan(0)
    await act(async () => root.unmount())
    root = null
    expect(vi.getTimerCount()).toBe(0)
  })

  it('disables automatic playback when the reduced-motion preference changes', async () => {
    await render(<PlaybackFixture />)
    await click('Play exploration')
    await act(async () => {
      preference.matches = true
      preference.dispatchEvent(Object.assign(new Event('change'), { matches: true }))
    })
    expect(vi.getTimerCount()).toBe(0)
    expect(control('[aria-label="Play exploration"]').disabled).toBe(true)
    expect(control('input[type="range"]').disabled).toBe(false)
    await click('Next step')
    expect(control('#playback-step').textContent).toContain('Step 2 / 3')
  })

  it('disables controls for an empty sequence and supports a single entry', async () => {
    await render(<PlaybackFixture sequence={[]} />)
    expect(control('[data-current]')).toBeNull()
    expect(control('input[type="range"]').disabled).toBe(true)
    expect([...container.querySelectorAll('.playback button')].every((button) => button.disabled)).toBe(true)
    await act(async () => control('button').click())
    expect(control('[data-current]').dataset.current).toBe('branch')
    expect(control('input[type="range"]').disabled).toBe(true)
  })

  it('can select an unreachable result with unavailable costs and a playable exploration', async () => {
    const unreachable = {
      algorithm: 'DFS', found: false, route: [], visited_nodes: ['start', 'branch'],
      exploration_order: ['start', 'branch'], nodes_expanded: 2,
      hop_count: null, distance_m: null, elapsed_seconds: 0,
    }
    function UnreachableFixture() {
      const [active, setActive] = useState(null)
      const playback = useExplorationPlayback(active?.exploration_order ?? [])
      return (
        <>
          <AlgorithmComparison results={[unreachable]} names={names} activeAlgorithm={active?.algorithm}
            onSelect={(result) => { playback.reset(); setActive(result) }} />
          <CampusMap graph={graph} route={[]} segments={[]} playback={playback} names={names} />
        </>
      )
    }
    await render(<UnreachableFixture />)
    expect(control('.comparison .badge').textContent).toBe('No route found')
    expect([...container.querySelectorAll('.comparison .metrics dd')].map((value) => value.textContent))
      .toEqual(['—', '—', '2', '0.000 ms'])
    await click('Show on map: DFS')
    expect(container.querySelectorAll('.route-links line')).toHaveLength(0)
    expect(control('#playback-step').textContent).toBe('Step 1 / 2 · Test start')
    await click('Next step')
    expect(control('#playback-step').textContent).toBe('Step 2 / 2 · Test branch')
  })
})
