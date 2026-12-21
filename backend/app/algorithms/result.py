"""Common results and route reconstruction for campus searches."""

from dataclasses import dataclass
from time import perf_counter

from ..core.problem import CampusRoutingProblem


@dataclass(frozen=True)
class SearchResult:
    """Route and discovery, exploration, and timing metrics for one search."""

    algorithm: str
    found: bool
    route: tuple[str, ...]
    visited_nodes: tuple[str, ...]
    exploration_order: tuple[str, ...]
    nodes_expanded: int
    hop_count: int | None
    distance_m: float | None
    elapsed_seconds: float


def finish_search(
    algorithm: str,
    problem: CampusRoutingProblem,
    predecessors: dict[str, str | None],
    exploration_order: list[str],
    started_at: float,
) -> SearchResult:
    found = exploration_order[-1] == problem.goal_state
    route: tuple[str, ...] = ()
    hop_count = None
    distance_m = None
    if found:
        state: str | None = problem.goal_state
        reverse_route = []
        while state is not None:
            reverse_route.append(state)
            state = predecessors[state]
        route = tuple(reversed(reverse_route))
        hop_count = len(route) - 1
        distance_m = problem.path_cost(route)

    return SearchResult(
        algorithm=algorithm,
        found=found,
        route=route,
        visited_nodes=tuple(predecessors),
        exploration_order=tuple(exploration_order),
        nodes_expanded=len(exploration_order) - int(found),
        hop_count=hop_count,
        distance_m=distance_m,
        elapsed_seconds=perf_counter() - started_at,
    )
