import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import graph from '../../data/campus_graph.json'
import NavigationDashboard from '../src/NavigationDashboard'

const route = graph.nodes.map(({ id }) => id)
const [start, garden, , goal] = route
const locations = graph.nodes.map(({ id, name }) => ({ id, name }))

// The approved route with a deterministic timing value for display assertions.
const endToEnd = {
  algorithm: 'A*',
  found: true,
  route,
  visited_nodes: route,
  exploration_order: route,
  nodes_expanded: 3,
  hop_count: 3,
  distance_m: 246.15,
  elapsed_seconds: 0.000432,
}

function comparisonResult(overrides = {}) {
  return {
    start_id: start,
    goal_id: overrides.route?.at(-1) ?? goal,
    results: ['BFS', 'DFS', 'A*'].map((algorithm) => ({ ...endToEnd, ...overrides, algorithm })),
  }
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

let container
let root
let compareResponse
let searchResponse
let campusResponse
let requests

function control(selector) {
  return container.querySelector(selector)
}

async function render() {
  await act(async () => { root.render(<NavigationDashboard />) })
}

async function change(id, value) {
  await act(async () => {
    const select = control('#' + id)
    select.value = value
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })
}

async function selectEndpoints(first = start, last = goal) {
  await change('start_id', first)
  await change('goal_id', last)
}

async function compare() {
  await act(async () => container.querySelector('.planner-actions button[type="button"]').click())
}

async function submit() {
  await act(async () => {
    control('.planner').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
}

function deferred() {
  let resolve
  const response = new Promise((done) => { resolve = done })
  return { resolve, response }
}

beforeEach(() => {
  vi.stubEnv('VITE_GOOGLE_MAPS_API_KEY', '')
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  requests = []
  searchResponse = () => json(endToEnd)
  compareResponse = () => json(comparisonResult())
  campusResponse = () => json({ locations })
  vi.stubGlobal('fetch', vi.fn(async (url, options) => {
    const path = new URL(url).pathname
    requests.push({ path, options })
    if (path === '/api/locations') return campusResponse()
    if (path === '/api/graph') return json(graph)
    if (path === '/api/health') return json({ status: 'ok' })
    if (path === '/api/routes/search') return searchResponse(options)
    if (path === '/api/routes/compare') return compareResponse(options)
    throw new Error('Unexpected request: ' + path)
  }))
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('Navigation dashboard', () => {
  it('loads the approved network, starts blank, and defaults to A*', async () => {
    await render()
    expect(control('#start_id').value).toBe('')
    expect(control('#goal_id').value).toBe('')
    expect(control('input[value="astar"]').checked).toBe(true)
    expect([...control('#start_id').options].slice(1).map((option) => option.value)).toEqual(route)
    expect(container.querySelectorAll('.graph-links line')).toHaveLength(3)
    expect(control('.planner button[type="submit"], .planner button').disabled).toBe(true)
    expect(control('.playback button').disabled).toBe(true)
    expect(control('.route-summary')).toBeNull()
  })

  it.each([['bfs', 'BFS'], ['dfs', 'DFS'], ['astar', 'A*']])(
    'sends %s and displays the backend route, metrics, and timing', async (algorithm, label) => {
      searchResponse = () => json({ ...endToEnd, algorithm: label })
      await render()
      await selectEndpoints()
      await act(async () => control('input[value="' + algorithm + '"]').click())
      await submit()

      const search = requests.find(({ path }) => path === '/api/routes/search')
      expect(JSON.parse(search.options.body)).toEqual({ start_id: start, goal_id: goal, algorithm })
      expect(control('.route-summary .muted').textContent).toBe(label)
      expect([...container.querySelectorAll('.metrics dd')].map((item) => item.textContent)).toEqual([
        '246.15 m', '3', '3', '0.432 ms',
      ])
      expect(container.querySelectorAll('.route-links line')).toHaveLength(3)
      expect(container.querySelectorAll('.itinerary li')).toHaveLength(4)
    },
  )

  it('preserves zeros and marks one stop for a same-location route', async () => {
    searchResponse = () => json({
      ...endToEnd, route: [start], visited_nodes: [start], exploration_order: [start],
      nodes_expanded: 0, hop_count: 0, distance_m: 0, elapsed_seconds: 0,
    })
    await render()
    await selectEndpoints(start, start)
    await submit()
    expect(control('.map-role').textContent).toBe('Start and destination')
    expect([...container.querySelectorAll('.metrics dd')].map((item) => item.textContent))
      .toEqual(['0.00 m', '0', '0', '0.000 ms'])
    expect(container.querySelectorAll('.itinerary li')).toHaveLength(1)
    expect(container.querySelectorAll('.route-links line')).toHaveLength(0)
  })

  it('shows no-route status, missing costs, and the actual search metrics', async () => {
    searchResponse = () => json({
      ...endToEnd, found: false, route: [], distance_m: null, hop_count: null,
    })
    await render()
    await selectEndpoints()
    await submit()
    expect(control('.route-summary .badge').textContent).toBe('No route found')
    expect([...container.querySelectorAll('.metrics dd')].map((item) => item.textContent))
      .toEqual(['—', '—', '3', '0.432 ms'])
    expect(container.querySelectorAll('.graph-links line')).toHaveLength(3)
    expect(container.querySelectorAll('.route-links line')).toHaveLength(0)
  })

  it('disables pending submissions and disregards a superseded response', async () => {
    const oldSearch = deferred()
    searchResponse = () => oldSearch.response
    await render()
    await selectEndpoints()
    await submit()
    expect(control('.planner-actions button').disabled).toBe(true)
    expect(control('[role="status"]').textContent).toBe('Finding route…')
    await change('goal_id', garden)
    const first = requests.find(({ path }) => path === '/api/routes/search')
    expect(first.options.signal.aborted).toBe(true)

    searchResponse = () => json({ ...endToEnd, route: [start, garden], hop_count: 1, distance_m: 12.93 })
    await submit()
    await act(async () => oldSearch.resolve(json(endToEnd)))
    expect(control('.metrics dd').textContent).toBe('12.93 m')
    expect(container.querySelectorAll('.route-links line')).toHaveLength(1)
  })

  it('refreshes an unknown location and associates feedback with its field', async () => {
    searchResponse = () => json({ detail: 'Unknown campus node for goal_id: ' + goal }, 404)
    await render()
    await selectEndpoints()
    await submit()
    expect(control('#start_id').value).toBe(start)
    expect(control('#goal_id').value).toBe('')
    expect(control('#goal_id').getAttribute('aria-describedby')).toBe('goal_id-error')
    expect(requests.filter(({ path }) => path === '/api/locations')).toHaveLength(2)
  })

  it('shows validation feedback without clearing valid inputs', async () => {
    searchResponse = () => json({ detail: [{ loc: ['body', 'algorithm'] }] }, 422)
    await render()
    await selectEndpoints()
    await submit()
    expect(control('#algorithm-error').textContent).toBe('Choose BFS, DFS, or A*.')
    expect(control('#start_id').value).toBe(start)
    expect(control('#goal_id').value).toBe(goal)
  })

  it('retries a failed route without discarding the form or campus graph', async () => {
    searchResponse = () => json({ detail: 'Campus graph is unavailable.' }, 503)
    await render()
    await selectEndpoints()
    await submit()
    expect(control('#goal_id').value).toBe(goal)
    expect(container.querySelectorAll('.graph-links line')).toHaveLength(3)
    searchResponse = () => json(endToEnd)
    await act(async () => control('.retry-button').click())
    expect(control('.route-summary .badge').textContent).toBe('Route found')
    expect(requests.filter(({ path }) => path === '/api/routes/search')).toHaveLength(2)
  })

  it('compares the endpoints, renders ordered cards, and selects the result on the map', async () => {
    await render()
    await selectEndpoints()
    await compare()
    const request = requests.find(({ path }) => path === '/api/routes/compare')
    expect(JSON.parse(request.options.body)).toEqual({ start_id: start, goal_id: goal })
    expect([...container.querySelectorAll('.comparison-card h3')].map((node) => node.textContent))
      .toEqual(['BFS', 'DFS', 'A*'])
    expect(container.querySelectorAll('.comparison-card .itinerary li')).toHaveLength(12)
    expect(control('.route-summary .muted').textContent).toBe('A*')
    expect(control('#playback-step').textContent).toBe('Step 1 / 4 · SMIU Main Building')

    await act(async () => control('[aria-label="Next step"]').click())
    expect(control('#playback-step').textContent).toContain('Step 2 / 4')
    await act(async () => control('[aria-label="Show on map: DFS"]').click())
    expect(control('.route-summary .muted').textContent).toBe('DFS')
    expect(control('#playback-step').textContent).toContain('Step 1 / 4')
    expect(control('[aria-label="Showing on map: DFS"]').getAttribute('aria-pressed')).toBe('true')
    expect(document.activeElement.id).toBe('map-title')
    expect(container.querySelectorAll('.route-links line')).toHaveLength(3)
  })

  it('preserves comparison cards after a compatible single search and clears them on endpoint change', async () => {
    await render()
    await selectEndpoints()
    await compare()
    searchResponse = () => json({ ...endToEnd, algorithm: 'DFS' })
    await act(async () => control('input[value="dfs"]').click())
    expect(control('.comparison')).not.toBeNull()
    await submit()
    expect(control('.route-summary .muted').textContent).toBe('DFS')
    expect(control('.show-on-map[aria-pressed="true"]')).toBeNull()
    expect(container.querySelectorAll('.comparison-card')).toHaveLength(3)

    await act(async () => control('input[value="bfs"]').click())
    expect(control('.route-summary')).toBeNull()
    expect(control('.comparison')).not.toBeNull()
    await change('goal_id', garden)
    expect(control('.comparison')).toBeNull()
  })

  it('retains the requested comparison while changing the single-search algorithm', async () => {
    const pending = deferred()
    compareResponse = () => pending.response
    await render()
    await selectEndpoints()
    await compare()
    const request = requests.find(({ path }) => path === '/api/routes/compare')
    await act(async () => control('input[value="bfs"]').click())
    expect(request.options.signal.aborted).toBe(false)
    await act(async () => pending.resolve(json(comparisonResult())))
    expect(control('.route-summary .muted').textContent).toBe('A*')
    expect(control('input[value="bfs"]').checked).toBe(true)
  })

  it('aborts a superseded comparison and keeps the newer single search on the map', async () => {
    const oldComparison = deferred()
    compareResponse = () => oldComparison.response
    await render()
    await selectEndpoints()
    await compare()
    expect(control('[role="status"]').textContent).toBe('Comparing algorithms…')
    expect(control('button[type="submit"]').disabled).toBe(true)

    await change('goal_id', garden)
    const first = requests.find(({ path }) => path === '/api/routes/compare')
    expect(first.options.signal.aborted).toBe(true)
    searchResponse = () => json({ ...endToEnd, route: [start, garden], hop_count: 1, distance_m: 12.93 })
    await submit()
    await act(async () => oldComparison.resolve(json(comparisonResult())))
    expect(control('.metrics dd').textContent).toBe('12.93 m')
    expect(control('.comparison')).toBeNull()
  })

  it('retries the comparison and preserves zero metrics for a same-location comparison', async () => {
    compareResponse = () => json({ detail: 'Campus graph is unavailable.' }, 503)
    await render()
    await selectEndpoints(start, start)
    await compare()
    expect(control('#start_id').value).toBe(start)
    expect(control('#goal_id').value).toBe(start)
    expect(control('.retry-button')).not.toBeNull()

    compareResponse = () => json(comparisonResult({
      route: [start], visited_nodes: [start], exploration_order: [start],
      nodes_expanded: 0, hop_count: 0, distance_m: 0, elapsed_seconds: 0,
    }))
    await act(async () => control('.retry-button').click())
    expect(requests.filter(({ path }) => path === '/api/routes/compare')).toHaveLength(2)
    expect(requests.filter(({ path }) => path === '/api/routes/search')).toHaveLength(0)
    expect([...container.querySelectorAll('.comparison-card .metrics dd')]
      .map((node) => node.textContent)).toEqual(Array(3).fill(['0.00 m', '0', '0', '0.000 ms']).flat())
    expect(container.querySelectorAll('.map-role')).toHaveLength(1)
    expect(control('#playback-step').textContent).toContain('Step 1 / 1')
    expect(control('[aria-label="Play exploration"]').disabled).toBe(true)
  })

  it('shows loading and recovers when campus data becomes available', async () => {
    const firstLoad = deferred()
    campusResponse = () => firstLoad.response
    await render()
    expect(control('.map-loading').textContent).toBe('Loading campus network…')
    await act(async () => firstLoad.resolve(json({ detail: 'Campus graph is unavailable.' }, 503)))
    expect(control('.retry-button')).not.toBeNull()
    campusResponse = () => json({ locations })
    await act(async () => control('.retry-button').click())
    expect(requests.some(({ path }) => path === '/api/health')).toBe(true)
    expect(container.querySelectorAll('.graph-links line')).toHaveLength(3)
  })
})
