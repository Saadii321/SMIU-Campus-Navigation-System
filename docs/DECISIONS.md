# Project Decisions

## Approved Decisions

- Phase 1 covers outdoor pedestrian navigation. The project owner confirmed four outdoor routing pins and three bidirectional connections.
  - SMIU Main Building ↔ Fountain Garden, 12.93 m
  - Fountain Garden ↔ Talpur House, 105.93 m
  - Talpur House ↔ IT Tower, 127.29 m
- The revised measurements replace the earlier segment values. The route total is 246.15 m. The earlier 234.55 m measurement is historical and is excluded from the edge list.
- Preserve the original WGS 84 coordinates and store the converted easting and northing in WGS 84 / UTM zone 42N (`EPSG:32642`).
- Use a scale of `0.985` for the future Euclidean A* heuristic. Revalidate the scale if coordinates or weights change.

- Phase 2 represents each state by its approved campus node ID. A request fixes the start and goal, and an action selects an outgoing directed edge.
- Hop count and stored walking distance are distinct measures. BFS targets minimum hops, DFS finds the first route in depth-first order, and A* targets minimum walking distance using the graph's heuristic scale.
- The shared problem model uses the Python standard library. Unknown node IDs and invalid directed moves raise `ValueError`.

- Phase 3 implements BFS, DFS, and A* against the existing routing problem. All three use ascending neighbour IDs. A* breaks ties by smaller heuristic estimate, then node ID, and preserves the existing predecessor on equal cost.
- A shared result records discovered nodes separately from nodes selected for processing. A goal accepted at selection counts in exploration and does not count as expanded.
- Weighted, cyclic, and unreachable cases use separate synthetic fixtures under the test directory.

- Phase 4 publishes health, campus locations, graph data, single-search, and comparison endpoints under `/api`. Comparison runs BFS, DFS, and A* in that order against a single routing problem.
- The API preserves `SearchResult` field names and values. It exposes tuples as JSON arrays and unavailable route costs as `null`.
- Unknown node IDs return 404. Invalid request bodies return 422. Valid requests with no path return a normal search result. Unavailable graph data returns 503, including from the health endpoint.
- CORS defaults to the two local port 5173 origins. Deployments can provide explicit origins through `SMIU_CORS_ORIGINS`.

- The project owner approved the corrected Phase 5 desktop and mobile references and their interaction notes. The corrected set is the design handoff. The original Stitch exports are retained for reference.
- Phase 5 playback follows the backend's exploration order independently of the route overlay and expanded-node count. The approved UI specification supplies the design tokens and selection defaults.

- Phase 6 uses React and Vite with plain CSS and inline SVG. The approved Stitch references guide layout and styling. FastAPI supplies the graph, route, and metrics at runtime.
- Single-route searches use the existing API and preserve the full result. Superseded requests are cancelled and ignored so older results cannot replace newer ones.
- Phase 6 reserved the approved positions for comparison and playback.

- Phase 7 activates Compare All and exploration playback in the approved layout. Both use the existing API. The same summary format is shared by the single route and comparison cards.
- The two endpoint IDs determine comparison compatibility. Changing the algorithm radio affects the single search. Selecting a comparison card sets the active route and pauses playback at the first exploration entry.
- Exploration markers follow `exploration_order`, and the route stroke follows `route`. Sequence length and `nodes_expanded` are separate measurements. Timing describes the individual search run.

## Rationale

- Directed edges represent each permitted direction of pedestrian travel.
- Two manual measurements fall below their projected endpoint distances. Scaling the heuristic gives a lower bound on path costs while preserving the approved measurements.
- Source references identify the supplied Google Maps satellite pins and manual measurements.

## Open Questions

- `TODO(data)` Independent field measurements could clarify the two manual measurement shortfalls. Campus-wide boundaries and access restrictions beyond the approved network remain unverified.

## Phase 8 Handoff

- The verified Windows setup uses a standalone 64-bit Python 3.14.11 installation and a persistent project-root `.venv`. The PowerShell instructions call the interpreter directly and use the existing Python requirements and npm lockfile. See the [README](../README.md#first-time-setup).
- Unexpected API errors return the existing generic JSON response and log the underlying exception. The error handler sits inside CORS so browsers on allowed origins can read the response.
- The pinned HTTPX version remains in the development requirements. Starlette 1.10.0 emits a deprecation warning when the test client is imported. The API runtime and dependency check passed with the verified versions. Review the test-client compatibility before changing the pin.

## Google Maps basemap

- Use the hosted Maps JavaScript SDK and Advanced Markers, with `DEMO_MAP_ID` for local testing. Retain the schematic as the fallback. [Basemap setup](../README.md#optional-google-maps-basemap)
- Google supplies the basemap. FastAPI supplies the four approved outdoor locations, three graph connections, routes, metrics, and exploration. Draw each graph connection from its two approved endpoints. Walking-path geometry remains unverified.
- The demo uses a locally configured browser key. A billed deployment uses a separate restricted key and project-owned Map ID.
- The local integration was completed on 17 December 2026 after live verification with the Google Maps Demo Key. See the [verification record](PROGRESS.md#google-maps-integration-complete).
