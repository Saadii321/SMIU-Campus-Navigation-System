"""Depth-first search for the first route in traversal order."""

from collections.abc import Iterator
from time import perf_counter

from ..core.problem import CampusRoutingProblem
from .result import SearchResult, finish_search


def dfs(problem: CampusRoutingProblem) -> SearchResult:
    """Follow one sorted branch at a time using a stack."""
    started_at = perf_counter()
    start = problem.initial_state
    # Each iterator remembers where to resume when its branch backtracks.
    stack: list[tuple[str, Iterator[str] | None]] = [(start, None)]
    predecessors: dict[str, str | None] = {start: None}
    exploration_order = []

    while stack:
        state, remaining_actions = stack[-1]
        if remaining_actions is None:
            exploration_order.append(state)
            if problem.is_goal(state):
                break
            remaining_actions = iter(sorted(problem.actions(state)))
            stack[-1] = (state, remaining_actions)

        action = next(remaining_actions, None)
        if action is None:
            stack.pop()
        elif action not in predecessors:
            neighbour = problem.transition(state, action)
            predecessors[neighbour] = state
            stack.append((neighbour, None))

    return finish_search("DFS", problem, predecessors, exploration_order, started_at)
