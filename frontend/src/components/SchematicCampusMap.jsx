import { MAP_HEIGHT, MAP_WIDTH, projectNodes } from '../map/geometry'

function MapLine({ edge, points }) {
  const source = points.get(edge.from_node_id)
  const target = points.get(edge.to_node_id)
  if (!source || !target) return null
  return <line x1={source.x} y1={source.y} x2={target.x} y2={target.y} />
}

export default function SchematicCampusMap({ nodes, links, route, segments, loading, playback }) {
  const markers = projectNodes(nodes)
  const points = new Map(markers.map((point) => [point.id, point]))
  const west = markers.filter(({ x }) => x <= MAP_WIDTH / 4)
  const westTop = Math.min(...west.map(({ y }) => y))

  return (
    <div className="map-plot">
      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} role="img" aria-labelledby="schematic-title">
        <title id="schematic-title">North-up schematic of the approved campus network</title>
        <defs>
          <pattern id="campus-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="#CBD5E1" strokeWidth=".6" />
          </pattern>
        </defs>
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#campus-grid)" />
        <g className="graph-links">
          {links.map((edge) => <MapLine key={edge.from_node_id + ':' + edge.to_node_id} edge={edge} points={points} />)}
        </g>
        <g className="route-links">
          {segments.map((edge, index) => <MapLine key={index} edge={edge} points={points} />)}
        </g>
        {markers.map(({ id, x, y }) => (
          <g key={id}>
            {playback.earlier.has(id) && <circle cx={x} cy={y} r="14" className="explored-marker" data-earlier={id} />}
            <circle cx={x} cy={y} r="8" className="map-marker" />
            {playback.current === id && (
              <rect x={x - 13} y={y - 13} width="26" height="26" transform={`rotate(45 ${x} ${y})`}
                className="current-marker" data-current={id} />
            )}
          </g>
        ))}
      </svg>

      {markers.map(({ id, name, x, y }) => {
        const first = route[0] === id
        const last = route.at(-1) === id
        const role = first && last ? 'Start and destination' : first ? 'Start' : last ? 'Destination' : ''
        const position = x <= MAP_WIDTH / 4 ? (y === westTop ? 'west' : 'west-below') :
          x >= MAP_WIDTH * 0.75 ? 'east-below' : 'below'
        return (
          <div
            key={id}
            className={`map-label map-label--${position}`}
            style={{ left: `${x / MAP_WIDTH * 100}%`, top: `${y / MAP_HEIGHT * 100}%` }}
          >
            {name}
            {role && <span className="map-role">{role}</span>}
          </div>
        )
      })}

      {loading && <div className="map-loading">Loading campus network…</div>}
    </div>
  )
}
