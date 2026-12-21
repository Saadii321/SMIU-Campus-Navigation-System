import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import graph from '../../data/campus_graph.json'
import CampusMap from '../src/components/CampusMap'
import loadGoogleMaps, { onGoogleMapsAuthFailure } from '../src/map/loadGoogleMaps'
import { routeLinks } from '../src/map/geometry'

vi.mock('../src/map/loadGoogleMaps', () => ({
  default: vi.fn(),
  onGoogleMapsAuthFailure: vi.fn(),
}))

const route = graph.nodes.map(({ id }) => id)
const names = new Map(graph.nodes.map(({ id, name }) => [id, name]))
const segments = routeLinks(route, graph.edges)
let container
let root
let map
let fit
let lines
let markers
let tilesReady
let authFailure

async function render({ itinerary = route, current = route[0], earlier = [] } = {}) {
  await act(async () => root.render(
    <CampusMap graph={graph} route={itinerary} segments={routeLinks(itinerary, graph.edges)}
      names={names} playback={{ current, earlier: new Set(earlier), total: 0 }} />,
  ))
}

function button(name) {
  return [...container.querySelectorAll('button')].find(({ textContent }) => textContent === name)
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubEnv('VITE_GOOGLE_MAPS_API_KEY', 'test-placeholder')
  vi.stubEnv('VITE_GOOGLE_MAPS_MAP_ID', '')
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  lines = []
  markers = []
  tilesReady = undefined
  fit = vi.fn()
  onGoogleMapsAuthFailure.mockImplementation((listener) => {
    authFailure = listener
    return () => { authFailure = undefined }
  })
  loadGoogleMaps.mockReset().mockResolvedValue({
    Map: class {
      constructor(_host, options) {
        this.options = options
        map = this
      }
      fitBounds = fit
      setMapTypeId = vi.fn()
      getMapCapabilities = () => ({ isAdvancedMarkersAvailable: true })
      addListener(event, callback) {
        expect(event).toBe('tilesloaded')
        tilesReady = callback
        return { remove: vi.fn() }
      }
    },
    LatLngBounds: class {
      points = []
      extend(point) { this.points.push(point) }
    },
    AdvancedMarkerElement: class {
      constructor(options) {
        Object.assign(this, options)
        markers.push(this)
      }
      append(symbol) { this.symbol = symbol }
    },
    Polyline: class {
      constructor(options) {
        this.options = options
        lines.push(this)
      }
      setPath = vi.fn()
      setVisible = vi.fn()
      setMap = vi.fn()
    },
  })
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

it('fits all approved pins, draws the three connections, and keeps the route stable while exploring', async () => {
  const points = graph.nodes.map(({ source_coordinates }) => ({
    lat: source_coordinates.latitude, lng: source_coordinates.longitude,
  }))
  await render()
  expect(container.querySelector('.map-plot')).not.toBeNull()
  expect(button('Satellite').disabled).toBe(true)
  expect(map.options.mapId).toBe('DEMO_MAP_ID')
  expect(fit.mock.calls[0][0].points).toEqual(points)
  expect(markers.map(({ position }) => position)).toEqual(points)
  expect(lines.slice(0, 3).map(({ options }) => options.path)).toEqual([
    points.slice(0, 2), points.slice(1, 3), points.slice(2, 4),
  ])
  const highlighted = lines.slice(3)
  expect(highlighted).toHaveLength(segments.length)
  highlighted.forEach((line, index) => {
    expect(line.setPath).toHaveBeenLastCalledWith(points.slice(index, index + 2))
    expect(line.setVisible).toHaveBeenLastCalledWith(true)
  })
  await act(async () => tilesReady())
  expect(container.querySelector('.map-plot')).toBeNull()
  await act(async () => button('Satellite').click())
  expect(map.setMapTypeId).toHaveBeenLastCalledWith('satellite')
  expect(button('Satellite').getAttribute('aria-pressed')).toBe('true')
  await render({ current: route[2], earlier: [route[0], route[1]] })
  expect(markers[2].symbol.dataset.step).toBe('Current step')
  expect(markers[0].symbol.dataset.step).toBe('Earlier step')
  expect(fit).toHaveBeenCalledTimes(1)
  expect(loadGoogleMaps).toHaveBeenCalledTimes(1)
  await act(async () => button('Fit campus').click())
  expect(fit).toHaveBeenCalledTimes(2)
  await render({ itinerary: [route[0]] })
  highlighted.forEach((line) => expect(line.setVisible).toHaveBeenLastCalledWith(false))
  expect(markers[0].title).toContain('Start and destination')
})

it('retains a usable schematic without a key', async () => {
  vi.stubEnv('VITE_GOOGLE_MAPS_API_KEY', '')
  await render()
  expect(loadGoogleMaps).not.toHaveBeenCalled()
  expect(container.querySelectorAll('.route-links line')).toHaveLength(3)
  expect(container.textContent).toContain('Google Maps is not configured')
})

it('shows the schematic after a load failure and retries without clearing the route', async () => {
  loadGoogleMaps.mockRejectedValueOnce(new Error('Simulated blocked SDK'))
  await render()
  expect(container.querySelectorAll('.route-links line')).toHaveLength(3)
  expect(container.textContent).toContain('Google Maps could not load')
  await act(async () => button('Retry Google Maps').click())
  await act(async () => tilesReady())
  expect(lines.at(-1).setVisible).toHaveBeenLastCalledWith(true)
  expect(container.querySelector('.map-plot')).toBeNull()
})

it('falls back on an authentication failure and releases map overlays', async () => {
  await render()
  await act(async () => tilesReady())
  await act(async () => authFailure())
  expect(container.textContent).toContain('Google Maps authorization failed')
  expect(container.querySelectorAll('.route-links line')).toHaveLength(3)
  expect(markers.every(({ map: owner }) => owner === null)).toBe(true)
  lines.forEach((line) => expect(line.setMap).toHaveBeenCalledWith(null))
})
