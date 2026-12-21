# Algorithm Specification

The three searches accept a [CampusRoutingProblem](../backend/app/core/problem.py). The problem loads the approved graph, checks the selected endpoints, and supplies the actions, transitions, costs, goal test, and heuristic. The search modules use the Python standard library.

## Common Inputs and Outputs

Each search returns an immutable [SearchResult](../backend/app/algorithms/result.py). Tuples of node IDs preserve their reported order.

| Field | Meaning |
| --- | --- |
| `algorithm` | `BFS`, `DFS`, or `A*`. |
| `found` | Whether the goal was selected. |
| `route` | The ordered route, including the start and goal, or an empty tuple if unreachable. |
| `visited_nodes` | Unique node IDs in first-discovery order, including nodes left in the frontier when the search succeeds. |
| `exploration_order` | Node IDs selected for processing, including the goal on success. Stale heap entries are skipped. |
| `nodes_expanded` | Number of selected nodes whose outgoing actions were examined. A goal accepted at selection is excluded. An examined node with no outgoing actions still counts. |
| `hop_count` | Number of directed edges in the returned route, or `None` when unreachable. |
| `distance_m` | Sum of stored walking distances on the route in metres, or `None` when unreachable. |
| `elapsed_seconds` | Elapsed search time from `time.perf_counter()`, including route reconstruction and excluding problem construction. |

All searches consider outgoing neighbours in ascending node-ID order. They test for the goal when a node is selected. Each search keeps predecessor links so it can reconstruct the route from the goal.

## Breadth-First Search (BFS)

[BFS](../backend/app/algorithms/bfs.py) uses a FIFO queue. It records each node and its predecessor on first enqueue, so reciprocal edges and cycles cannot enqueue that node again. The first goal removed from the queue has minimum hop count. The route's walking distance is calculated from its stored edge weights.

## Depth-First Search (DFS)

[DFS](../backend/app/algorithms/dfs.py) uses a stack. Each stack entry remembers which sorted actions remain so the search can backtrack and resume at the next action. It marks nodes discovered when entering them, so cycles cannot cause repeated descent. It returns the first goal reached in traversal order. The result has no minimum-hop or minimum-distance guarantee.

## A* Search

[A*](../backend/app/algorithms/astar.py) uses a min-heap prioritized by `(g + h, h, node_id)`. The accumulated walking distance is `g`. The shared model supplies `h` using the approved campus scale of `0.985` and projected coordinates. At equal priority, smaller estimates come first, followed by ascending node ID. The queued cost is retained to detect older heap entries after a cheaper discovery.

A* updates the best cost and predecessor on a strict improvement and keeps the existing predecessor on equal cost. It skips stale entries and settles each node once. With the consistent heuristic, the first time a node is settled its least cost is known. When the goal is settled, its route minimizes total stored walking distance. See [the scaled heuristic proof](PROBLEM_FORMULATION.md#admissible-a-heuristic).

## Edge Cases

- For equal start and goal IDs, the route and both node sequences contain that single ID. Hop count, walking distance, and expanded count are zero.
- Unknown start or goal IDs raise `ValueError` through the shared problem model.
- If the frontier empties before the goal is selected, the result retains the discovery, exploration, expansion, and timing metrics. The route is empty and both cost fields are `None`.

## Comparison Metrics

Compare hop count and walking distance as distinct measures. Discovered and expanded nodes can differ because some searches may reach the goal with pending nodes. Timing is informative for the individual run. The four-node campus graph is too small to support general performance claims.

The campus network has one simple path between every pair of distinct destinations, so the three searches return the same route for each campus query. The weighted synthetic fixture demonstrates that a two-hop route costing 12 m and a three-hop route costing 3 m lead to different BFS and A* results. Synthetic tests use explicit fixture paths under `backend/tests/fixtures/`.

Run the Phase 3 suite from the project root with `python -B -m unittest discover -s backend/tests -v`.
