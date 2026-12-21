import { useMemo, useState } from 'react'
import { networkLinks } from '../map/geometry'
import ExplorationControls from './ExplorationControls'
import GoogleCampusMap from './GoogleCampusMap'
import SchematicCampusMap from './SchematicCampusMap'

const empty = []
const mapMessages = {
  missing: 'Google Maps is not configured. Showing the campus schematic.',
  loading: 'Loading Google Maps. Showing the campus schematic.',
  error: 'Google Maps could not load. Showing the campus schematic.',
  auth: 'Google Maps authorization failed. Check the key, website restrictions, and quota, then reload.',
  unsupported: 'Campus markers are unavailable on Google Maps. Check the Map ID, then reload.',
}

export default function CampusMap({ graph, route, segments, loading, playback, names, headingRef }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim()
  const mapId = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID?.trim() || 'DEMO_MAP_ID'
  const nodes = graph?.nodes ?? empty
  const edges = graph?.edges ?? empty
  const links = useMemo(() => networkLinks(edges), [edges])
  const [mapStatus, setMapStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  const [mapType, setMapType] = useState('roadmap')
  const [fitRequest, setFitRequest] = useState(0)
  const status = apiKey ? mapStatus : 'missing'
  const ready = status === 'ready'
  const showMap = apiKey && nodes.length > 0 && (ready || status === 'loading')

  return (
    <section className="card map-card" aria-labelledby="map-title">
      <header className="section-header">
        <div>
          <h2 id="map-title" tabIndex={-1} ref={headingRef}>Campus network</h2>
          <p className="muted" id="map-description">
            Lines show graph connections between approved campus points. Walking-path geometry has not been verified.
          </p>
        </div>
        <span className="north" aria-label="North is up">N ↑</span>
      </header>

      <ul className="map-legend" aria-label="Map legend">
        <li><span className="route-key" aria-hidden="true" /> Selected route connections</li>
        <li><span aria-hidden="true">◇</span> Current step</li>
        <li><span aria-hidden="true">○</span> Earlier step</li>
      </ul>

      {apiKey && nodes.length > 0 && (
        <div className="map-actions" role="group" aria-label="Campus map controls">
          {['roadmap', 'satellite'].map((type) => (
            <button key={type} type="button" className="button button--secondary"
              aria-pressed={mapType === type} disabled={!ready} onClick={() => setMapType(type)}>
              {type === 'roadmap' ? 'Road' : 'Satellite'}
            </button>
          ))}
          <button type="button" className="button button--secondary"
            disabled={!ready} onClick={() => setFitRequest((count) => count + 1)}>Fit campus</button>
        </div>
      )}

      <div className="campus-map-views">
        {showMap && (
          <div className={ready ? 'google-map-frame' : 'google-map-frame google-map-frame--pending'}
            inert={!ready}>
            <GoogleCampusMap key={attempt} nodes={nodes} links={links} route={route}
              segments={segments} playback={playback} apiKey={apiKey} mapId={mapId}
              mapType={mapType} fitRequest={fitRequest} onStatus={setMapStatus} />
          </div>
        )}
        {!ready && <SchematicCampusMap nodes={nodes} links={links} route={route}
          segments={segments} loading={loading} playback={playback} />}
      </div>

      {nodes.length > 0 && mapMessages[status] && (
        <div>
          <p className="muted" role="status">{mapMessages[status]}</p>
          {status === 'error' && <button type="button" className="button button--secondary retry-button"
            onClick={() => { setAttempt((count) => count + 1); setMapStatus('loading') }}>
            Retry Google Maps
          </button>}
        </div>
      )}

      {links.length > 0 && (
        <ul className="link-list" aria-label="Approved walking distances">
          {links.map((edge) => (
            <li key={edge.from_node_id + ':' + edge.to_node_id}>
              <span>{names.get(edge.from_node_id)} ↔ {names.get(edge.to_node_id)}</span>
              <strong>{edge.distance_m.toFixed(2)} m</strong>
            </li>
          ))}
        </ul>
      )}
      <ExplorationControls playback={playback} names={names} />
    </section>
  )
}
