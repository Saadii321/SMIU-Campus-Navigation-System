# Academic Report Outline

## Title Page

- **Project title** SMIU Smart Campus Navigation
- **Student names, IDs, and team details** TODO
- **Instructor** TODO
- **Course, section, semester, and submission date** TODO

## 1. Abstract and Problem Scope

Summarize outdoor pedestrian routing on the approved SMIU Main Campus graph. State the three search objectives and the role of the dashboard in showing routes, metrics, and exploration. Use the verified result summary below when drafting the abstract.

## 2. Problem Formulation and State Space

- Model the campus network as a directed, weighted graph. The approved dataset has four outdoor routing points, three reciprocal walking connections, and six directed edges.
- State is the current node ID. The request specifies an initial node and a target node. The goal test compares the current and target IDs.
- An action chooses an outgoing directed edge. The transition moves deterministically to its target.
- The distance cost of a route is the sum of its stored edge weights in metres. Hop count is the number of edges. A same-location request has one state and zero distance and hops.

See the [problem formulation](PROBLEM_FORMULATION.md) and [approved graph](../data/campus_graph.json).

## 3. Coordinate Data, Measurements, and Heuristic

- Record the source and method. The approved geographic pins came from Google Maps satellite view. The walking costs were measured manually. The graph stores projected coordinates in EPSG:32642.
- Define the A* heuristic as `h(n,g) = 0.985 * d(n,g)`, where `d` is the Euclidean distance between the stored projected coordinates.
- State the verified upper bound on the scale, approximately **0.985833415**. Each directed edge satisfies `0.985 * d(u,v) <= c(u,v)`. The triangle inequality yields `h(u,g) <= c(u,v) + h(v,g)`, which is consistency. Applying that inequality along a route with `h(g,g) = 0` gives admissibility.
- Explain that the guarantee applies to the stored graph and edge costs. Two manual measurements fall below their projected straight-line distances by approximately **0.186 m** and **1.508 m**. The review leaves the cause unresolved. Pin placement, path tracing, projection, and rounding can affect the comparison. Independent field validation remains open.

See the [data provenance, numerical checks, and measurement limitations](DATA_SCHEMA.md).

## 4. Algorithms and Objectives

| Algorithm | Objective | Implementation detail |
| --- | --- | --- |
| BFS | Minimize hops | FIFO queue with first-discovery predecessor tracking |
| DFS | Find the first route in depth-first order | Explicit stack, sorted neighbours, and cycle prevention |
| A* | Minimize stored walking distance | Min-heap ordered by accumulated distance plus the heuristic, then heuristic estimate and node ID |

Explain why path length in hops and total metres can rank routes differently. Describe discovered nodes, exploration order, and nodes expanded as separate outputs. [Algorithm specification](ALGORITHMS_SPEC.md)

## 5. Implementation

Describe the pure-Python routing problem, the three search modules, and the FastAPI endpoints. Explain how React and Vite load the approved graph, draw the SVG network, highlight the returned route, display algorithm metrics, and replay the exploration sequence. Include a screenshot from the verified application and label the selected route and algorithm. [Architecture](ARCHITECTURE.md)

## 6. Verification Method

- Report backend and frontend test commands, environment versions, and observed results from [the final verification log](PROGRESS.md).
- Cover route validity, all approved start and goal pairs, equal endpoints, validation failures, comparison selection, playback, retry, and responsive and keyboard checks.
- Label synthetic fixtures as test data. The weighted alternatives fixture verifies different search objectives. The disconnected and cyclic fixtures exercise unreachable goals and cycle prevention. These fixtures are separate from the [approved campus graph](../data/campus_graph.json).

## 7. Results

| Case | Verified outcome |
| --- | --- |
| SMIU Main Building to IT Tower | Main Building → Fountain Garden → Talpur House → IT Tower |
| Route metrics in the end-to-end comparison | 246.15 m, 3 hops, and 3 expanded nodes for BFS, DFS, and A* |
| Exploration sequence | 4 selected nodes, including the goal at step 4 |
| Same start and destination | One stop, zero walking distance, zero hops, and zero expanded nodes |
| Weighted synthetic fixture | BFS selects 2 hops and 12 m. A* selects 3 hops and 3 m. |

If adding timing data, collect multiple runs under documented conditions and identify the environment and sample size. Individual dashboard timings are observations of those runs.

## 8. Limitations and Conclusion

The real campus graph has one simple path per destination pair. It verifies valid routes and demonstrates exploration. The test fixture with alternate weighted paths provides the evidence for different minimum-hop and minimum-distance choices. The demonstration covers the confirmed outdoor links. Independent surveying and campus-wide access information are open data items. Conclude with the verified routing, comparison, and playback capabilities.

## References and Appendices

Cite the [campus data provenance](DATA_SCHEMA.md), [backend architecture and endpoints](ARCHITECTURE.md), [algorithm specification](ALGORITHMS_SPEC.md), and [final test results](PROGRESS.md). Include any course-required references and formatting as TODO until supplied.
