import { describe, expect, it } from 'vitest'
import graph from '../../data/campus_graph.json'
import { MAP_HEIGHT, MAP_WIDTH, networkLinks, projectNodes, routeLinks } from '../src/map/geometry'

describe('campus schematic', () => {
  it('fits the registered coordinates with north up and a uniform scale', () => {
    const [main, fountain, talpur, tower] = projectNodes(graph.nodes)
    expect(fountain.x).toBeLessThan(main.x)
    expect(main.y).toBeLessThan(fountain.y)
    expect(tower.y).toBeLessThan(talpur.y)
    const xScale = (tower.x - fountain.x) / (tower.coordinates.x - fountain.coordinates.x)
    const yScale = (fountain.y - tower.y) / (tower.coordinates.y - fountain.coordinates.y)
    expect(xScale).toBeCloseTo(yScale, 8)
    for (const point of [main, fountain, talpur, tower]) {
      expect(point.x).toBeGreaterThan(0)
      expect(point.x).toBeLessThan(MAP_WIDTH)
      expect(point.y).toBeGreaterThan(0)
      expect(point.y).toBeLessThan(MAP_HEIGHT)
    }
  })

  it('draws one neutral link for each reciprocal pair', () => {
    expect(networkLinks(graph.edges)).toHaveLength(3)
  })

  it('preserves direction and sequence for the highlighted route', () => {
    const route = graph.nodes.map(({ id }) => id).reverse()
    const links = routeLinks(route, graph.edges)
    expect(links.map(({ from_node_id }) => from_node_id)).toEqual(route.slice(0, -1))
    expect(links.map(({ distance_m }) => distance_m)).toEqual([127.29, 105.93, 12.93])
    expect(routeLinks([route[0], route[3]], graph.edges)).toEqual([])
    expect(routeLinks([route[0]], graph.edges)).toEqual([])
  })
})
