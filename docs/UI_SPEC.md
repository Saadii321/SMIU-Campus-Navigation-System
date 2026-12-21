# UI Specification

SMIU Smart Campus Navigation helps users find and compare outdoor walking routes across the approved Main Campus network. Phase 5 defines the design for Google Stitch. The approved Stitch exports will guide the later React and Vite frontend.

## Screens

Use one dashboard with a compact title header, a route form, a campus network view, exploration controls, a route summary, and an algorithm comparison panel.

| Viewport | Layout |
| --- | --- |
| Desktop reference at 1440 px | Put the route form in a narrow left panel and the campus network in the wider right panel. Place exploration controls under the network, followed by the route summary. Use a comparison panel below the dashboard with one column per algorithm. |
| Mobile reference at 390 px | Stack the form, network, exploration controls, route summary, and comparison cards. Keep the primary action near the top. At 320 px, long campus names and playback controls can wrap without horizontal page scrolling. |

Keep the app title, selected inputs, and current result easy to identify. Use short labels and show guidance beside the relevant form control or result.

## Route Form

- Use labelled **Start** and **Destination** selects. Both begin unselected and list the four destination names from the API. Submit the stable node IDs. A user can select the same location in both fields.
- Use a labelled radio group for **BFS** (fewest hops), **DFS** (first route found), and **A\*** (minimum walking distance). Select A* by default.
- **Find Route** runs the selected algorithm. **Compare All** runs every algorithm for the selected endpoints. Both actions require ready campus data and two selected endpoints. While a route request is pending, show which action is running and prevent duplicate submissions.
- Changing either endpoint clears results for the previous pair and resets playback. Changing the algorithm updates the single-search selection. A completed comparison remains usable for the same endpoints.

## Campus Network and Route Display

Use the approved [campus graph](../data/campus_graph.json) for every marker and connection. Fit the projected coordinates to the available map area with a uniform scale, north up, and padding around the markers and labels. Move a label or give it a leader line where space is tight. Keep the markers at their graph coordinates.

| Location | Projected easting | Projected northing |
| --- | ---: | ---: |
| SMIU Main Building | 298326.216 | 2749878.181 |
| Fountain Garden | 298325.460 | 2749865.087 |
| Talpur House | 298411.640 | 2749852.634 |
| IT Tower | 298529.799 | 2749903.892 |

| Bidirectional connection | Walking distance |
| --- | ---: |
| SMIU Main Building ↔ Fountain Garden | 12.93 m |
| Fountain Garden ↔ Talpur House | 105.93 m |
| Talpur House ↔ IT Tower | 127.29 m |

Label the panel **Campus network**. Place neutral straight connectors on a plain background. The connectors represent graph links and their screen lengths represent projected separation. Walking distances come from the API. Limit the visual to approved markers, connectors, and labels.

Overlay the returned route as a thicker blue line through consecutive IDs in `route`. Use labels or distinct marker shapes for **Start**, **Destination**, and the current exploration step. When both endpoints are the same, mark that location once and show the requested endpoints in its label. Repeat the route as an ordered list of place names outside the map.

## Results and Algorithm Comparison

Show four metrics with units and consistent precision.

| Metric | API source | Display |
| --- | --- | --- |
| Walking distance | `distance_m` | Metres, two decimal places |
| Hops | `hop_count` | Integer |
| Nodes expanded | `nodes_expanded` | Integer |
| Search time | `elapsed_seconds` | Convert to milliseconds for display. This is search execution time. |

Preserve actual zero values. Use an em dash for an unavailable value. Show **Route found** or **No route found** independently of the metrics.

Use the same metric order in the route summary and comparison panel. Show BFS, DFS, and A* in that order. Each comparison result has a **Show on map** action that selects its route and exploration sequence. On narrow screens, stack the cards in the same order and repeat their labels as needed for comprehension.

The four-node network has one simple path between any two locations. Equal routes and walking costs are expected in the comparison. The verified Main Building to IT Tower example has four stops, 246.15 m, 3 hops, and 3 nodes expanded for each algorithm. Search time varies by execution. Leave live timing as a labelled placeholder in static Stitch frames.

## Exploration Playback

- Use `exploration_order` as the replay sequence. Once a result with a sequence is selected, start paused at its first step. Highlight the current node and distinguish earlier steps from nodes still to be shown.
- Provide **Play/Pause**, **Previous step**, **Next step**, **Restart**, a keyboard-operable scrubber, and a step counter. At either end of the sequence, disable stepping past that boundary. Pause when the last step is reached. **Restart** returns to the first step and pauses.
- Display the final route as its own overlay derived from `route`. Playback highlights nodes because successive exploration entries may come from different branches.
- If shown, label `visited_nodes` as a discovery summary. Report the final `nodes_expanded` metric from the response.
- Switching the displayed algorithm or replacing a result stops and resets playback. Provide instant step changes for reduced-motion users and leave the manual controls available.

## Interaction States

| State | Form and feedback | Map and results |
| --- | --- | --- |
| Campus data loading | Show a short loading status and disable route actions. | Reserve map space to keep the layout stable. |
| Ready, no search | Prompt the user to choose both endpoints. | Show the campus network. Playback becomes available when there is an exploration sequence. |
| Request pending | Preserve the selections and show the pending search or comparison action. | Keep the network visible. Ignore responses for superseded requests. |
| Route found | Present the returned algorithm and a short result announcement. | Highlight the route, show ordered stops and metrics, and enable playback. |
| Same endpoint | Keep both selectors on the chosen location. | Mark one location and show zero hops and zero walking distance. |
| No route found | Show a short empty-result message. | Keep the network and any exploration sequence available. Use an em dash for missing costs. |
| Unknown ID (404) | Refresh the locations and ask the user to review the selections. | Clear results tied to the stale selection. |
| Input validation (422) | Show the issue beside its field and preserve the selections for correction. | Keep the network visible. |
| Service or connection error (503, 500, or network failure) | Show a short error with **Retry** for the failed action. | Keep any loaded campus data visible and avoid presenting stale results as current. |

Use persistent labels, visible keyboard focus, touch-friendly controls, and a logical tab order. Use colour with text or shape cues. Announce loading, errors, and completed results through a status region. Keep autoplay step announcements out of that region so the user can operate the controls without interruption.

## Colour and Typography

| Role | Value |
| --- | --- |
| Page background | `#F8FAFC` |
| Card and form surface | `#FFFFFF` |
| Primary text | `#14213D` |
| Secondary text | `#475569` |
| Borders | `#CBD5E1` |
| Primary action and final route | `#1D4ED8` |
| Exploration highlight | `#0F766E` |
| Error text or indicator | `#B91C1C` |

Use Inter with a system sans-serif fallback. Use tabular numerals for metrics and reserve strong colour for primary actions, map states, and errors. Review contrast and focus visibility in the exported states.

## Components

| Planned React component | Responsibility |
| --- | --- |
| `NavigationDashboard` | Layout, selected endpoints and algorithm, active result, request states, and playback coordination |
| `RoutePlanner` | Endpoint selects, algorithm radio group, Find Route, Compare All, and field messages |
| `CampusMap` | Projected marker positions, graph connectors, route stroke, exploration highlights, and map legend |
| `ExplorationControls` | Play/Pause, Previous, Next, Restart, scrubber, and step counter |
| `RouteSummary` | Result status, ordered stops, and four metrics |
| `AlgorithmComparison` | Three comparable results and the Show on map actions |
| `StatusMessage` | Loading, empty, error, retry, and accessible status announcements |

Use a single frontend API client module for requests and response handling.

## Backend API Integration

| Method and path | Frontend use |
| --- | --- |
| `GET /api/locations` | Load destination names and IDs for the two selectors. |
| `GET /api/graph` | Load projected marker coordinates, source information, and directed edges. Render one neutral connector per reciprocal pair. |
| `GET /api/health` | Check backend readiness when needed for recovery. |
| `POST /api/routes/search` | Submit `start_id`, `goal_id`, and `algorithm`. Send `bfs`, `dfs`, or `astar`. |
| `POST /api/routes/compare` | Submit `start_id` and `goal_id`. Render the returned results in BFS, DFS, A* order. |

Use the API response as authoritative for `algorithm`, `found`, `route`, `visited_nodes`, `exploration_order`, `nodes_expanded`, `hop_count`, `distance_m`, and `elapsed_seconds`. Preserve those fields when mapping a result to display state. Store the API base URL in Vite configuration and run local development from `http://localhost:5173` or `http://127.0.0.1:5173`. See [the backend contract](ARCHITECTURE.md#fastapi-backend) for endpoint and CORS details.

## Google Stitch Prompt

> Design a responsive web dashboard for **SMIU Smart Campus Navigation**. Create high-fidelity desktop frames at 1440 px and mobile frames at 390 px. Use Inter, navy text #14213D, secondary text #475569, canvas #F8FAFC, white cards, borders #CBD5E1, blue #1D4ED8 for primary actions and the route, teal #0F766E for exploration, and red #B91C1C for errors. Use text and shape cues alongside colour.
>
> Place a compact product title above a left-hand route form and a wider campus network panel on desktop. Put playback under the network, followed by the route summary and a three-column comparison. Stack the same sections on mobile, with the form first and the comparison as three cards. Keep the interface usable at 320 px. Use labelled Start and Destination selects and a labelled BFS, DFS, and A* radio group with A* selected by default. Make Find Route the primary action and Compare All the secondary action.
>
> Draw an outdoor network schematic on a plain background using exactly these four projected marker positions with north up and uniform scale. SMIU Main Building is (298326.216, 2749878.181), Fountain Garden is (298325.460, 2749865.087), Talpur House is (298411.640, 2749852.634), and IT Tower is (298529.799, 2749903.892). Draw only the bidirectional links between consecutive locations in that list. Their walking distances are 12.93 m, 105.93 m, and 127.29 m. Use positioned labels or leader lines to keep the two nearby markers readable. Limit campus content to those points, labels, and connectors.
>
> Create desktop and mobile states for the initial dashboard, loading, route found, comparison, exploration in progress, no route, and retryable error. Use SMIU Main Building to IT Tower for the success and comparison examples. Show the four ordered stops, 246.15 m, 3 hops, and 3 nodes expanded across all three algorithms. Mark live search time as a placeholder. Show a thick final-route stroke, a distinct current-step marker, and Start and Destination labels. Use a single marked point and zero-valued metrics for the same-location case.
>
> Prototype Play/Pause, Previous, Next, Restart, scrubbing, and selecting Show on map from each comparison result. The playback starts paused and advances one exploration node per step. Add clear loading, disabled, error, and empty variants with persistent labels and visible keyboard focus. Use still-frame state references to explain any interaction the prototype cannot demonstrate.

## Stitch Exports

The project owner creates and reviews the design in [Google Stitch](https://stitch.withgoogle.com/). Place the approved handoff in [`docs/ui/`](ui/).

- Export labelled desktop and mobile references for the initial, loading, found, comparison, exploring, no-route, and retryable-error states. Include a same-location reference or annotate it in the success frame.
- Include the linked prototype or interaction notes for form submission, changing selections, comparison selection, and playback. Keep an inspectable local reference for each state.
- Include colour, typography, spacing, control variants, focus states, and reduced-motion notes. Export Stitch's `DESIGN.md` if available. [Google Stitch design rules export](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/)
- Include the screen HTML/CSS export if available. Document any unavailable export format and supply a screenshot or annotated reference that preserves the approved design. [Google Stitch design exports](https://blog.google/innovation-and-ai/products/io-2025-tools-to-try-globally/)

## Phase 5 Acceptance Criteria

- [x] The approved UI specification, API mappings, Stitch prompt, and export requirements are recorded.
- [x] The project owner created the desktop and mobile designs in Stitch and approved the corrected handoff.
- [x] Reviewed exports in `docs/ui/` cover the required states and interactions, including keyboard focus, reduced motion, metric units, and behaviour at narrow widths.
- [x] The reviewed map shows exactly the four approved locations and three connections. The success and comparison examples match the backend.
- [x] The reviewed export set and interaction notes are sufficient to reproduce the approved design in Phase 6.

The project owner approved the corrected Phase 5 handoff. Use the [desktop reference](ui/corrected/desktop.html), [mobile reference](ui/corrected/mobile.html), and [interaction notes](ui/corrected/interaction-notes.md) with this specification. The original Stitch exports are retained in `docs/ui/`.

## Google Maps extension

In the Campus network card, offer Road, Satellite, and Fit campus when Google Maps is ready. Use the four approved geographic pins and label straight lines as graph connections whose walking-path geometry remains unverified. Use a ring and diamond for earlier and current exploration markers. Keep the selected route overlay independent of playback.

Keep the text itinerary, approved distance list, and playback controls outside the canvas. At desktop and mobile widths the controls wrap and retain visible keyboard focus. Leave Google attribution visible. Basemap changes preserve route, playback position, and camera. During loading or a provider failure, show the schematic in the same card.
