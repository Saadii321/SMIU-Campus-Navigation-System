# Problem Formulation

## Problem Statement

Given a start and destination in the approved SMIU Main Campus graph, find a valid outdoor pedestrian route. Report the route's hop count and walking distance in metres. The source of the states and allowed movements is [the approved campus graph](../data/campus_graph.json).

## State Space

A state is the current node ID. The current graph has four states.

| Node ID | Destination |
| --- | --- |
| `smiu-main-building` | SMIU Main Building |
| `fountain-garden` | Fountain Garden |
| `talpur-house` | Talpur House |
| `it-tower` | IT Tower |

The graph and selected goal are fixed for a request. Hop count, accumulated distance, search history, and frontier membership are search bookkeeping.

## Initial State

The selected start ID is the initial state. A route begins with zero hops and zero walking distance.

## Goal State and Goal Test

The selected destination ID is the goal. The goal test succeeds when the current ID equals the destination ID. If the start already equals the goal, the one-node route has zero hops and zero walking distance. Unknown start or goal IDs raise `ValueError` when the problem is constructed.

## Actions

At state `u`, the available actions are the destination IDs `v` of the outgoing edges `u -> v` in the graph. For example, Fountain Garden has actions to SMIU Main Building and Talpur House.

## Transition Model

Taking the action for an outgoing edge `u -> v` always produces state `v`. Each action adds one hop and the stored `distance_m` for that directed edge. An unknown state or an action without a matching outgoing edge raises `ValueError`.

## Path Cost

A route is a nonempty sequence of states and each consecutive pair must be joined by a directed edge. The number of hops is the number of traversed edges. Walking distance is the sum of the stored directed edge weights in metres. The route from SMIU Main Building via Fountain Garden and Talpur House to IT Tower has three hops and costs `12.93 + 105.93 + 127.29 = 246.15 m`.

## Admissible A* Heuristic

Let `d(u, v)` be Euclidean distance in metres between the saved projected coordinates (EPSG:32642). Read the scale from the graph metadata. For the current graph, the estimate from state `u` to goal `g` is `h(u, g) = 0.985 * d(u, g)`.

The estimate is zero at the goal. For every directed edge, its stored walking distance `c(u, v)` satisfies `0.985 * d(u, v) <= c(u, v)`. The triangle inequality therefore gives `h(u, g) <= c(u, v) + h(v, g)`, so the heuristic is consistent. Summing this inequality along any route to the goal gives `h(u, g) <=` the total route cost, so it is also admissible. The model checks the edge bound when loading the graph. The scale applies to the heuristic only. See [the data schema](DATA_SCHEMA.md) for the measurement limitations and the verified scale bound.

## Search Objectives and Limitations

| Search | Objective | Limitation |
| --- | --- | --- |
| BFS | Find a route with the fewest hops. | Minimum hop count does not guarantee minimum walking distance on a weighted graph with alternative routes. |
| DFS | Find the first route to the goal in depth-first traversal order. | The route depends on neighbour order, with no guarantee of fewest hops or least distance. Visited-state tracking prevents cycles over reciprocal edges. |
| A* | Find a route with the minimum total walking distance using accumulated cost plus the heuristic. | The guarantee applies to the stored weights and the validated scale. Graph changes require checking the scale again. |

The four nodes form a single chain with reciprocal edges. There is exactly one simple path for each ordered pair of distinct destinations. All three searches therefore yield that path when they return simple routes. The network can illustrate differences in exploration order and nodes explored, but cannot exhibit a trade-off between fewer hops and shorter distance. Its size also limits timing comparisons.

## Phase 2 Acceptance Criteria

- Load the approved graph and expose its states, initial state, goal test, actions, transitions, walking costs, and heuristic using the Python standard library.
- Verify that same-start-and-goal requests cost zero, invalid endpoint IDs are rejected, and actions require matching directed edges.
- Verify that the end-to-end route has three hops and costs 246.15 m, and that the heuristic is zero at each goal and consistent for all 24 edge and goal combinations.
- Document all three search objectives and the single-path limitation. Search algorithm implementation begins in Phase 3 after approval.

The shared model is `CampusRoutingProblem` in [backend/app/core/problem.py](../backend/app/core/problem.py).
