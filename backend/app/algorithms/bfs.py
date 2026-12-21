"""Breadth-first search for the minimum-hop route."""

from collections import deque
from time import perf_counter

from ..core.problem import CampusRoutingProblem
from .result import SearchResult, finish_search


def bfs(problem: CampusRoutingProblem) -> SearchResult:
    """Search the graph in order of increasing hop count."""
    started_at = perf_counter()
    start = problem.initial_state
    frontier = deque([start])
    predecessors: dict[str, str | None] = {start: None}
    exploration_order = []

    while frontier:
        state = frontier.popleft()
        exploration_order.append(state)
        if problem.is_goal(state):
            break

        for action in sorted(problem.actions(state)):
            if action in predecessors:
                continue
            neighbour = problem.transition(state, action)
            predecessors[neighbour] = state
            frontier.append(neighbour)

    return finish_search("BFS", problem, predecessors, exploration_order, started_at)
