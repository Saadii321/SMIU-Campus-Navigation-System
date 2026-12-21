import { useEffect, useRef, useState } from 'react'
import loadGoogleMaps, { onGoogleMapsAuthFailure } from '../map/loadGoogleMaps'

export default function GoogleCampusMap({
  nodes, links, route, segments, playback, apiKey, mapId, mapType, fitRequest, onStatus,
}) {
  const canvas = useRef(null)
  const [scene, setScene] = useState(null)

  useEffect(() => {
    const host = canvas.current
    let disposed = false
    let failed = false
    let map
    let tilesListener
    let markers = []
    let polylines = []

    function report(status) {
      if (disposed || failed) return
      failed = ['auth', 'error', 'unsupported'].includes(status)
      onStatus(status)
    }

    report('loading')
    const unsubscribe = onGoogleMapsAuthFailure(() => report('auth'))
    const timer = setTimeout(() => report('error'), 18000)

    async function initialize() {
      try {
        const sdk = await loadGoogleMaps(apiKey)
        if (disposed || failed) return

        const positions = new globalThis.Map()
        const bounds = new sdk.LatLngBounds()
        for (const { id, source_coordinates } of nodes) {
          const point = { lat: source_coordinates.latitude, lng: source_coordinates.longitude }
          positions.set(id, point)
          bounds.extend(point)
        }

        map = new sdk.Map(host, {
          mapId,
          mapTypeId: 'roadmap',
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          gestureHandling: 'cooperative',
          headingInteractionEnabled: false,
          tiltInteractionEnabled: false,
        })

        markers = nodes.map(({ id, name }) => {
          const symbol = document.createElement('span')
          symbol.className = 'google-map-pin'
          const marker = new sdk.AdvancedMarkerElement({ map, position: positions.get(id), title: name,
            anchorTop: '-50%' })
          marker.append(symbol)
          return { id, name, marker, symbol }
        })

        function draw(edge, options) {
          return new sdk.Polyline({
            ...options, map, geodesic: false, clickable: false,
            path: [positions.get(edge.from_node_id), positions.get(edge.to_node_id)],
          })
        }

        polylines = links.map((edge) => draw(edge, { strokeColor: '#64748b', strokeWeight: 3, zIndex: 1 }))
        const routeLines = links.map(() => {
          const line = new sdk.Polyline({
            map, geodesic: false, clickable: false, visible: false,
            strokeColor: '#1d4ed8', strokeWeight: 6, zIndex: 2,
          })
          polylines.push(line)
          return line
        })
        tilesListener = map.addListener('tilesloaded', () => {
          clearTimeout(timer)
          tilesListener.remove()
          report(map.getMapCapabilities().isAdvancedMarkersAvailable === false ? 'unsupported' : 'ready')
        })
        map.fitBounds(bounds, 32)
        setScene({ map, positions, bounds, markers, routeLines })
      } catch {
        report('error')
      }
    }

    initialize()

    return () => {
      disposed = true
      clearTimeout(timer)
      unsubscribe()
      tilesListener?.remove()
      for (const { marker } of markers) marker.map = null
      for (const line of polylines) line.setMap(null)
      host.replaceChildren()
    }
  }, [nodes, links, apiKey, mapId, onStatus])

  useEffect(() => {
    scene?.map.setMapTypeId(mapType)
  }, [scene, mapType])

  useEffect(() => {
    if (fitRequest) scene?.map.fitBounds(scene.bounds, 32)
  }, [scene, fitRequest])

  useEffect(() => {
    if (!scene) return
    for (const [index, line] of scene.routeLines.entries()) {
      const edge = segments[index]
      if (edge) line.setPath([scene.positions.get(edge.from_node_id), scene.positions.get(edge.to_node_id)])
      line.setVisible(Boolean(edge))
    }
  }, [scene, segments])

  useEffect(() => {
    if (!scene) return
    for (const { id, name, marker, symbol } of scene.markers) {
      const first = route[0] === id
      const last = route.at(-1) === id
      const role = first && last ? 'Start and destination' : first ? 'Start' : last ? 'Destination' : ''
      const step = playback.current === id ? 'Current step' : playback.earlier.has(id) ? 'Earlier step' : ''
      marker.title = [name, role, step].filter(Boolean).join('. ')
      marker.zIndex = step === 'Current step' ? 3 : role ? 2 : 1
      symbol.dataset.step = step
      symbol.dataset.endpoint = role
    }
  }, [scene, route, playback])

  return <div className="google-map-canvas" ref={canvas} role="region" aria-label="Google Maps campus view" />
}
