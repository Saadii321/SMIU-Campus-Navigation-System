# Project Progress

## Google Maps integration complete

The Campus network card supports Google Maps Road and Satellite views and fits the four approved outdoor locations. FastAPI supplies the approved graph, search results, and metrics. Straight lines represent the three approved graph connections. Walking-path geometry remains unverified. The SVG schematic remains available during loading and provider failures.

- 30 frontend tests and 38 backend tests passed. The Vite production build passed. The approved graph retained its recorded SHA-256 hash.
- Edge at 1440, 390, and 320 px exercised the real FastAPI with a simulated Maps SDK. Checks covered the four-pin fit request, basemap switching, all three searches, comparison, keyboard playback, reduced motion, same-location routing, and narrow layouts. A blocked script fell back to the schematic and retry restored the simulated map.
- On 17 December 2026, Edge loaded live Road and Satellite tiles with the locally configured Google Maps Demo Key at 1440, 390, and 320 px. The map showed all four markers at their approved coordinates and exactly three graph connections. Fit campus kept all four markers in view. Google attribution was visible at both mobile widths.
- Find Route passed for BFS, DFS, and A*. Each returned 246.15 m and three hops from SMIU Main Building to IT Tower. Compare All and Show on map passed. Keyboard stepping and desktop autoplay reached the fourth exploration step, and mobile reduced-motion mode supported manual playback. No errors were observed during these checks.

See the [basemap setup](../README.md#optional-google-maps-basemap) and [recorded decisions](DECISIONS.md#google-maps-basemap) for the handoff.

## Active Phase

Phase 8 is complete. The project is ready for local use and the academic demonstration.

## Phase 8 Acceptance Checks

- [x] Create the persistent project-root virtual environment with standalone Python, install from the existing requirements and npm lockfile, and verify compatible packages.
- [x] Run the backend and frontend test suites and the Vite production build.
- [x] Start both services from the documented PowerShell commands, verify the live workflows, and restart both in fresh PowerShell processes.
- [x] Fix CORS headers on unexpected API errors and cover the two allowed local origins and a disallowed origin.
- [x] Publish the setup and troubleshooting guide, demo script, academic report outline, and final handoff.

## Phase 8 Verification Results

- Python 3.14.11, Node.js 26.15.0 LTS, and npm 11.21.3 were verified. The project-root virtual environment uses the standalone user installation. Pip check passed.
- The backend passed 38 tests and 59 subtests. Starlette 1.10.0 emitted one HTTPX test-client deprecation warning. The pinned packages passed both the tests and the live API checks.
- The frontend passed 26 tests, and Vite built the production bundle.
- Headless Edge verified the dashboard at 1440, 390, and 320 px. Live checks covered all three individual searches, comparison order, Show on map, accurate metrics, keyboard focus and slider input, playback and its boundaries, reduced motion, and same-location zero cost. Delayed and failed browser requests exercised the loading, error, and retry states. The layouts had no horizontal overflow or overlapping map labels.
- Uvicorn health, Swagger, and OpenAPI returned HTTP 200. Both services restarted in fresh PowerShell processes. Windows itself was not rebooted for verification.
- All 22 recorded baseline hashes matched for protected files, including the approved campus graph, search algorithms, API route and model files, design references, Python requirements, and npm manifests.

## Phase 8 Handoff

See the [README](../README.md) for setup, startup, testing, and troubleshooting, the [demo script](DEMO_SCRIPT.md) for the presentation, and the [academic report outline](REPORT_OUTLINE.md) for the evidence and report structure. Independent field validation and campus-wide access data remain open. Fill in the report's student, instructor, and course details when available.

## Phase 7 Summary

Phase 7 comparison and exploration playback are complete.

## Phase 7 Acceptance Checks

- [x] Compare BFS, DFS, and A* through the existing endpoint and display actual status, route, distance, hop count, expanded nodes, and search time.
- [x] Select a comparison result on the map and replay its exploration sequence with keyboard-operable controls and reduced-motion support.
- [x] Verify timer cleanup, result switching, stale requests, retry, same-location costs, and unreachable results.
- [x] Pass the frontend tests and production build, rerun backend tests, and verify approved file hashes.

## Phase 7 Verification Results

All 26 frontend tests passed and Vite built the production bundle. The backend suite passed 36 tests and 59 subtests with the existing HTTPX test-client deprecation warning. Live FastAPI and Vite checks in headless Edge passed at 1440, 390, and 320 px. The browser checks covered comparison order, actual metrics, Show on map, keyboard focus and slider navigation, four exploration steps ending at IT Tower, and the independent final-route overlay. Desktop autoplay stopped at the final entry, mobile honoured reduced motion, and the same-location comparison showed one step and zero costs. The approved graph, backend, Stitch files, and npm manifests matched their recorded hashes.

## Phase 7 Handoff

See [the architecture notes](ARCHITECTURE.md#exploration-playback) for result selection and playback behaviour. The approved network has one simple path for each endpoint pair. Use the comparison to explain the algorithms, their route objectives, and their reported exploration metrics. Individual execution times describe a single run.

## Phase 6 Summary

Phase 6 delivered the responsive single-route dashboard.

## Phase 6 Acceptance Checks

- [x] Reproduce the approved desktop and mobile layouts and draw the approved campus network from API data.
- [x] Run BFS, DFS, and A* through Find Route and display routed edges, the ordered itinerary, and actual backend metrics.
- [x] Handle loading, empty results, invalid input, unknown locations, retries, and superseded requests.
- [x] Verify the 1440, 390, and 320 px layouts and keyboard focus.
- [x] Pass the frontend tests and production build, rerun backend regression tests, and verify protected file hashes.

## Phase 6 Verification Results

Ran 14 frontend tests and built the production bundle with Vite. The backend regression suite passed 36 tests and 59 subtests with the existing HTTPX test-client warning. A live Vite and FastAPI check passed for all three algorithm selectors. Headless Edge verification covered the 1440, 390, and 320 px layouts, visible focus, map-label separation, and the lack of horizontal page overflow. Live browser searches returned 246.15 m, 3 hops, and 3 expanded nodes for Main Building to IT Tower. The 320 px same-location request showed one stop, zero walking distance, and no highlighted edges. The graph, backend code, and corrected design references matched their pre-implementation hashes.

## Phase 6 Handoff

See [frontend setup](ARCHITECTURE.md#frontend-setup) for startup commands and [the frontend tests](../frontend/tests/) for verification. Full comparison and exploration playback await Phase 7.

## Phase 5 Summary

Phase 5 completed the UI specification, review, and approved design handoff.

## Phase 5 Acceptance Checks

- [x] Record the UI specification, API mappings, Stitch prompt, and export requirements.
- [x] Review the desktop and mobile exports and verify the four approved locations, three connections, and sample route against the backend.
- [x] Prepare corrected references for playback, API field values, result states, responsive layout, and accessibility guidance.
- [x] Record the project owner's approval of the corrected design handoff.

## Phase 5 Verification Results

Reviewed the corrected previews in Chrome at 1440, 390, and 320 px. Verified four exploration steps ending at IT Tower with three nodes expanded, the same-location zero-cost case, and the retryable-error state. Read-only API checks confirmed the 246.15 m example and the same-location result. The original Stitch exports and approved campus graph matched their recorded SHA-256 hashes.

## Phase 5 Handoff

Use the [UI specification](UI_SPEC.md), [corrected desktop reference](ui/corrected/desktop.html), [corrected mobile reference](ui/corrected/mobile.html), and [interaction notes](ui/corrected/interaction-notes.md) as the approved design references.

## Phase 4 Summary

Phase 4 completed the FastAPI backend and verified the campus route API.

## Phase 4 Acceptance Checks

- [x] Serve health, campus locations, the approved graph, individual searches, and comparisons.
- [x] Preserve the original search results and compare BFS, DFS, and A* in fixed order.
- [x] Validate input and graph data. Verify error responses, CORS, and the generated OpenAPI contract.
- [x] Run the backend regression suite with the pinned Python packages.
- [x] Verify the live Uvicorn health endpoint, Swagger page, OpenAPI document, and documented route example over HTTP.

## Phase 4 Verification Results

Ran the backend suite on Python 3.12.16. All 36 tests and 59 subtests passed. The suite covered the approved graph and route results, invalid requests, the separate unreachable fixture, unavailable graph data, CORS, the Swagger page, and replaying the OpenAPI route example. Starlette emitted one test-client deprecation warning for HTTPX. The project uses the approved HTTPX test dependency. The pinned environment passed pip check. A live Uvicorn smoke test returned HTTP 200 for health, Swagger, and OpenAPI. Replaying the documented A* example over HTTP returned 3 hops and 246.15 m.

## Phase 4 Handoff

The [backend architecture](ARCHITECTURE.md) describes local setup, endpoint contracts, and frontend origin configuration.

## Phase 3 Summary

Phase 3 completed the three searches and their shared result contract.

## Phase 3 Acceptance Checks

- [x] Implement BFS, DFS, and A* using the shared routing model and a common result.
- [x] Verify every ordered campus pair, same-node routes, invalid IDs, and route validity.
- [x] Verify search objectives, cycle prevention, unreachable results, deterministic ordering, and metric accuracy with isolated synthetic fixtures.
- [x] Verify that the approved campus graph matches its SHA-256 hash from before implementation.

## Phase 3 Verification Results

Ran eight `unittest` tests on Python 3.12.16. All passed, including 36 distinct-endpoint campus search runs and 12 same-node search runs across the three algorithms. The weighted fixture returned a 2-hop, 12 m route for BFS and a 3-hop, 3 m route for A*. Tests also covered DFS branch order, both A* heap tie-breaks, cheaper predecessor updates, stale entries, and controlled elapsed-time measurements.

## Phase 3 Handoff

The [algorithm specification](ALGORITHMS_SPEC.md) defines search inputs, results, and metrics. The campus graph has only one simple path per destination pair, so its routes cannot demonstrate different choices for minimum hops and minimum walking distance.

## Phase 2 Summary

Phase 2 established the shared routing model.

## Phase 2 Acceptance Checks

- [x] Document the state space, initial and goal states, actions, transition model, goal test, path cost, and scaled heuristic.
- [x] Implement the shared pure-Python model against the approved graph.
- [x] Verify valid and invalid requests and the end-to-end example.
- [x] Document the three search objectives and the unique simple path limitation.

## Phase 2 Verification Results

Ran eight standard-library `unittest` checks on Python 3.12.16. All passed. The checks covered the approved states, outgoing actions and reciprocal weights, the three-hop 246.15 m route in both directions, same-start-and-goal requests, invalid endpoints and transitions, explicit graph loading, and all 24 edge-and-goal heuristic consistency inequalities.

## Phase 2 Handoff

[Problem formulation](PROBLEM_FORMULATION.md) documents the contract implemented by [CampusRoutingProblem](../backend/app/core/problem.py). The approved network can verify route validity and show exploration differences. Its unique simple paths cannot demonstrate different routes for the minimum-hop and minimum-distance objectives.

## Phase 1 Summary

Phase 1 campus data is complete for the approved outdoor network of four destinations.

## Phase 1 Acceptance Checks

- [x] Define the graph schema, provenance, coordinate conversion, and scaled distance validation.
- [x] Preserve four confirmed outdoor pins and three revised bidirectional walking connections.
- [x] Create and verify the approved graph in `data/campus_graph.json`.
- [x] Document the measurement limitations and verify the scale against the saved graph.

## Phase 1 Verification Results

- Parsed valid JSON and checked required fields, unique IDs, original coordinate values, projected coordinates, edge endpoints, and source references.
- Verified four destination nodes, six directed edges, reciprocal connections and weights, and the 246.15 m total.
- Verified reachability for all 12 ordered pairs of distinct destinations.
- Recalculated a scale limit of 0.985833415 from the saved graph. At scale 0.985, all six scaled edge bounds and all 24 edge and goal consistency checks passed. The minimum consistency slack was 0.010931 m, and the heuristic was zero at each goal.

## Phase 1 Open Data Items

None for the approved dataset. `TODO(data)` Independent field verification of the measurement shortfalls and campus-wide access details remain open.
