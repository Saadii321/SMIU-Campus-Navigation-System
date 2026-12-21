export const MAP_WIDTH = 800
export const MAP_HEIGHT = 380

export function projectNodes(nodes) {
  if (nodes.length === 0) return []

  const eastings = nodes.map(({ coordinates }) => coordinates.x)
  const northings = nodes.map(({ coordinates }) => coordinates.y)
  const minX = Math.min(...eastings)
  const maxX = Math.max(...eastings)
  const minY = Math.min(...northings)
  const maxY = Math.max(...northings)
  const spanX = maxX - minX
  const spanY = maxY - minY
  const scale = Math.min(spanX ? 600 / spanX : Infinity, spanY ? 200 / spanY : Infinity)
  // Keep the same scale on both axes and reserve space below the plot for labels.
  const units = Number.isFinite(scale) ? scale : 1
  const centerX = (minX + maxX) / 2
  const centerY = (minY + maxY) / 2

  return nodes.map((node) => ({
    ...node,
    x: MAP_WIDTH / 2 + (node.coordinates.x - centerX) * units,
    y: 160 - (node.coordinates.y - centerY) * units,
  }))
}

export function networkLinks(edges) {
  const links = new Map()

  for (const edge of edges) {
    const key = JSON.stringify([edge.from_node_id, edge.to_node_id].sort())
    if (!links.has(key)) links.set(key, edge)
  }

  return [...links.values()]
}

export function routeLinks(route, edges) {
  const outgoing = new Map()
  for (const edge of edges) {
    const key = JSON.stringify([edge.from_node_id, edge.to_node_id])
    outgoing.set(key, edge)
  }

  return route.slice(1).flatMap((target, index) => {
    const edge = outgoing.get(JSON.stringify([route[index], target]))
    return edge ? [edge] : []
  })
}
