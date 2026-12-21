# Phase 5 corrected design references

Open the [desktop reference](desktop.html) or [mobile reference](mobile.html) and use its **Design preview** state selector. These references retain the Stitch dashboard, cards, map schematic, and comparison layout. Their interactions illustrate the approved design using saved examples from the backend. The [approved UI specification](../../UI_SPEC.md) and [API contract](../../ARCHITECTURE.md#fastapi-backend) govern the handoff.

## Originals and assets

- [Original desktop export](../smiu_smart_campus_navigation_desktop_1440px/code.html)
- [Original mobile export](../smiu_smart_campus_navigation_mobile_390px/code.html)
- [Original design-system export](../smiu_smart_campus_navigation_design_system.md)

The originals' map and form provide the visual reference. The corrected files include the preview controls, inline network drawing and styles, route form, status banner, result summary, and comparison cards. The original design-system document refers to a separate `components/` export. That folder was absent. Use the inline reference sections for buttons, selects, cards, badges, and alerts.

The previews retain the exports' external Tailwind, Inter, and Material Symbols references. Use Inter with a system sans-serif fallback and tabular numerals. The corrected border colour is `#CBD5E1` and the error text and indicator colour is `#B91C1C`. The approved palette takes precedence over the corresponding values in the original design-system export.

## State references

| Preview state | What it demonstrates |
| --- | --- |
| Initial | Empty endpoints, A* selected, disabled route actions and playback, visible campus network, and no result panel. |
| Campus data loading | Map loading placeholder, disabled inputs and actions, and an announced status. |
| Search pending or Comparison pending | Preserved selections, the corresponding status, disabled route actions, and cleared result presentation. |
| Route found | The approved Main Building to IT Tower route, its ordered stops, 246.15 m, 3 hops, 3 nodes expanded, and a live search-time placeholder. |
| Comparison | The same endpoints compared in BFS, DFS, A* order. Each card has separate distance, hops, nodes expanded, and search-time values. **Show on map** selects that result and pauses it at step one. |
| Exploration | Playback starts on the first entry of the selected result. Play/Pause, Previous, Next, Restart, and the scrubber control the current step. |
| Same location | The verified Main Building to itself result has one marker and stop, zero distance, zero hops, and zero nodes expanded. |
| No route | A generic empty-result reference with unavailable metrics. It uses no example endpoint pair. Where a real no-route response includes an exploration sequence, the implementation can still offer manual playback. |
| Unknown location (404) | Clear the stale option, refresh available locations, flag the affected selector, and ask the user to choose again. The preview illustrates the destination case. Apply the same treatment to the start field when needed. |
| Invalid input (422) | Preserve valid inputs and attach the validation message to the affected control. The preview illustrates a missing destination. |
| Retryable error | Keep selections and the available campus graph. A **Retry** control repeats the failed type of request. The preview replays only the verified example associated with that action. |

The reference can replay **SMIU Main Building to IT Tower** and **SMIU Main Building to itself**. The selectors offer all four places for visual review. Other pairs remain editable and display an explanation of the preview's example coverage.

## API and metrics

| UI interaction | Backend contract |
| --- | --- |
| Initialise the planner and schematic | Get `/api/locations` and `/api/graph`. Use each returned node ID and render a neutral connector per reciprocal pair. Use `/api/health` for readiness checks when recovering from a service error. |
| Find Route | Post `start_id`, `goal_id`, and `algorithm` to `/api/routes/search`. The Main Building ID is `smiu-main-building`. Request values `bfs`, `dfs`, and `astar` display as BFS, DFS, and A*. |
| Compare All | Post `start_id` and `goal_id` to `/api/routes/compare`. Display the returned `results` in BFS, DFS, A* order. |
| Route summary and comparison | Use `algorithm`, `found`, `route`, `distance_m`, `hop_count`, `nodes_expanded`, and `elapsed_seconds`. Convert the timing to milliseconds at display time. Preserve real zeros and use an em dash for unavailable values. |
| Playback and discovery | Step through `exploration_order`. Use `visited_nodes` only if exposing a separate discovery summary. Keep the displayed expansion count from `nodes_expanded`. |

The end-to-end example has four exploration entries on all three algorithms. In order they are SMIU Main Building, Fountain Garden, Talpur House, and IT Tower. The goal is the fourth selected node and the expansion count is three. The teal diamond denotes the current step and teal rings denote earlier steps. The final blue route is derived from consecutive IDs in `route` and stays visible while stepping. A normal result starts paused at step one. Restart returns to that point. At either boundary the corresponding step button is disabled. In reduced motion, playback uses manual instant steps and the range input remains available.

Changing endpoints clears the previous results. Changing the algorithm clears the previous single result and leaves a comparison for the current pair available. When the actual frontend is connected, use a request identifier or cancellation so that an older response cannot overwrite its replacement. The pending states illustrate how actions are disabled while a request is active.

## Responsive and accessibility handoff

- At desktop width, keep the form at left. Place the network and playback above the route summary in the main column, with the comparison below.
- At 390 px and 320 px, retain the stacked order and allow controls, labels, metrics and edge distances to wrap. Keep the north badge outside the map drawing so it does not cover a node label. Map labels use fixed-size text and short leader lines while the markers use a uniform projected coordinate scale.
- Keep persistent form labels, visible keyboard focus, and separate metric labels. Status messages are announced by the status region. Autoplay step updates remain outside that region. The reduced-motion preference keeps the manual controls available and suppresses automatic playback and transitions.

## Google Maps extension

These HTML references still show the dashboard layout and schematic fallback. In the live app, Road and Satellite occupy the same map panel. Fit campus restores all four approved pins to view. Keep the provider status and playback controls outside the map canvas. The text itinerary remains available, and the graph connections use the approved endpoints without ground-level path geometry.
