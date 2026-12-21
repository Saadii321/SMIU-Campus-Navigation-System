# Architecture

## Pure Python Search Layer

[CampusRoutingProblem](../backend/app/core/problem.py) defines allowed transitions, walking costs, and the scaled heuristic. BFS, DFS, and A* consume this model and return the shared [SearchResult](../backend/app/algorithms/result.py). See [the algorithm specification](ALGORITHMS_SPEC.md) for metric definitions and the single-path limitation of the approved graph.

## FastAPI Backend

[`backend/app/main.py`](../backend/app/main.py) assembles the FastAPI application and configures CORS and error handling. [API routes](../backend/app/api/routes.py) declare the HTTP contract. The [campus API helpers](../backend/app/api/campus.py) load and validate graph data, check endpoint IDs, and call the existing searches. [API models](../backend/app/models/api.py) define request validation and typed JSON responses.

| Method and path | Input | Output |
| --- | --- | --- |
| `GET /api/health` | None | `{"status":"ok"}` once the approved graph passes validation. |
| `GET /api/locations` | None | Destination IDs, names, types, routing points, and original coordinates in `locations`. |
| `GET /api/graph` | None | The approved graph's metadata, nodes, and directed edges, including walking distances and source records. |
| `POST /api/routes/search` | JSON `start_id`, `goal_id`, and `algorithm` (`bfs`, `dfs`, or `astar`). | One search result. |
| `POST /api/routes/compare` | JSON `start_id` and `goal_id`. | Those IDs and `results` in BFS, DFS, A* order. |

The search response contains `algorithm`, `found`, `route`, `visited_nodes`, `exploration_order`, `nodes_expanded`, `hop_count`, `distance_m`, and `elapsed_seconds`. Ordered tuples become JSON arrays. A valid request with no path returns HTTP 200 with `found: false`, an empty route, and `null` cost fields. A same-node request returns a one-node route and zero cost. Invalid request data returns 422, unknown node IDs return 404, unavailable graph data returns 503, and unexpected failures return a generic 500 response with details recorded in the server log. The generic error response includes CORS headers for an allowed origin so the browser can read the status and safe error detail.

### Local setup

Follow the [Windows setup and startup commands](../README.md#first-time-setup) to create the project-root virtual environment with standalone Python. [requirements.txt](../backend/requirements.txt) lists the runtime dependencies. [requirements-dev.txt](../backend/requirements-dev.txt) adds the API test dependencies.

Swagger UI is available on the running service at `/docs` and publishes the generated specification at `/openapi.json`. Both route endpoints include a request example for SMIU Main Building to IT Tower. With the A* selector, the expected route has three hops and a walking distance of 246.15 m.

## React Frontend

The React/Vite dashboard lives in [`frontend/`](../frontend/). [NavigationDashboard](../frontend/src/NavigationDashboard.jsx) owns campus loading, selections, and the active route result. One [API client](../frontend/src/api/campusClient.js) calls FastAPI. [CampusMap](../frontend/src/components/CampusMap.jsx) draws a north-up SVG from projected coordinates, and [RouteSummary](../frontend/src/components/RouteSummary.jsx) displays the returned itinerary and metrics. The approved UI specification and corrected Stitch references guide the desktop and mobile layout.

### Frontend setup

Follow the [README](../README.md#first-time-setup) to install from the npm lockfile and configure the API URL. [Start Vite](../README.md#start-the-application) in a separate PowerShell window.

The backend permits local browser requests from `http://localhost:5173` and `http://127.0.0.1:5173`. Set `SMIU_CORS_ORIGINS` to a comma-separated list of explicit origins to override those defaults. The frontend can make GET and JSON POST requests. Credentials are disabled.

### Route search and comparison

The planner reads `/api/locations` and `/api/graph`. Find Route sends `start_id`, `goal_id`, and `algorithm` to `/api/routes/search`. Compare All sends the two endpoint IDs to `/api/routes/compare`. The comparison panel renders BFS, DFS, and A* in API order. Each card shows route status, ordered stops, and the same four formatted metrics as the route summary. **Show on map** selects the corresponding result and focuses the network heading.

The dashboard keeps a completed comparison for the current endpoints when running a single search. A new request clears the displayed route and pauses playback. An endpoint change clears both result types and cancels the active route request. Changing the algorithm selector only invalidates a single search. A 404 refreshes the catalogue, a 422 can associate feedback with the affected field, and service or connection errors retry the failed action. The active result retains all nine backend fields. Search time is converted from seconds to milliseconds for display.

### Exploration playback

[`useExplorationPlayback`](../frontend/src/hooks/useExplorationPlayback.js) drives playback from the displayed result's `exploration_order`. A new result starts paused on its first entry. The timer is cancelled on pause, manual stepping, result replacement, or unmount. Automatic playback stops at the last entry. Reduced-motion users can use the manual buttons and native range input. One-entry results show the first step with playback controls disabled. Empty sequences show a short status.

The map draws a teal diamond for the current node and rings for earlier nodes. The final blue overlay derives from `route` and stays visible during playback. The step counter uses the sequence length and the separate expanded-node metric comes from `nodes_expanded`. An unreachable result may still have an exploration sequence.

The approved campus network has one simple path per destination pair. The Main Building to IT Tower comparison shows 246.15 m, three hops, three nodes expanded, and four exploration entries for each algorithm. Search times describe the measured run. A single run cannot establish comparative performance.

## Campus Graph Data Flow

The API reads [the approved campus graph](../data/campus_graph.json) from disk. The location and graph endpoints derive their responses from that record. Each route request builds a problem with the selected endpoints. A comparison reuses that problem for its three searches. Search timing is collected by each algorithm and excludes graph loading and HTTP handling.

## Testing Boundaries

The Phase 3 tests cover search behaviour directly. [Phase 4 integration tests](../backend/tests/test_api.py) cover the HTTP contract from graph and location reads through result serialization, validation errors, unavailable data, CORS, and the OpenAPI example. Tests that need unreachable or invalid data pass an isolated graph path to the app factory.

The frontend test suite covers SVG geometry, reciprocal-link deduplication, result rendering, all search selectors, no-route and same-location results, stale requests, error recovery, retry, comparison selection, and exploration playback. [Frontend tests](../frontend/tests/) use the approved graph and test-only response fixtures.

## Google Maps basemap

`CampusMap` owns map controls, the legend, approved distance list, and playback controls. `GoogleCampusMap` loads the hosted Maps JavaScript SDK and uses `source_coordinates` for pins. Fit campus uses all four pins, and the basemap selector updates the existing map instance. The SVG renderer remains available during SDK loading and provider failures.

Neutral polylines come from deduplicated approved edges. Highlighted polylines use the selected FastAPI result's directed graph segments. The markers follow playback state, and the text itinerary follows the backend result. Stored projected coordinates serve the schematic and the A* heuristic. See the [basemap setup](../README.md#optional-google-maps-basemap).
