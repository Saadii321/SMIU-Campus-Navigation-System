"""A* search for the minimum walking distance."""

from heapq import heappop, heappush
from math import inf
from time import perf_counter

from ..core.problem import CampusRoutingProblem
from .result import SearchResult, finish_search


def astar(problem: CampusRoutingProblem) -> SearchResult:
    """Prioritize known walking distance plus the model's heuristic."""
    started_at = perf_counter()
    start = problem.initial_state
    estimate = problem.heuristic(start)
    # The queued cost lets us discard stale entries after a cheaper discovery.
    frontier = [(estimate, estimate, start, 0.0)]
    best_cost = {start: 0.0}
    predecessors: dict[str, str | None] = {start: None}
    settled: set[str] = set()
    exploration_order = []

    while frontier:
        _, _, state, queued_cost = heappop(frontier)
        if queued_cost != best_cost[state] or state in settled:
            continue
        settled.add(state)
        exploration_order.append(state)
        if problem.is_goal(state):
            break

        for action in sorted(problem.actions(state)):
            neighbour = problem.transition(state, action)
            if neighbour in settled:
                continue
            cost = queued_cost + problem.step_cost(state, action)
            if cost >= best_cost.get(neighbour, inf):
                continue
            best_cost[neighbour] = cost
            predecessors[neighbour] = state
            estimate = problem.heuristic(neighbour)
            heappush(frontier, (cost + estimate, estimate, neighbour, cost))

    return finish_search("A*", problem, predecessors, exploration_order, started_at)
