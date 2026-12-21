"""Shared problem definition for outdoor campus routing."""

import json
from collections.abc import Sequence
from math import dist, fsum, isfinite
from pathlib import Path


_CAMPUS_GRAPH = Path(__file__).resolve().parents[3] / "data" / "campus_graph.json"


class CampusRoutingProblem:
    """Model one route request against a directed, weighted campus graph."""

    def __init__(
        self, start: str, goal: str, graph_path: str | Path = _CAMPUS_GRAPH
    ) -> None:
        with Path(graph_path).open(encoding="utf-8") as graph_file:
            graph = json.load(graph_file)

        metadata = graph["metadata"]
        if metadata["distance_unit"] != "m":
            raise ValueError("Campus graph distances must be in metres.")
        self._heuristic_scale: float = metadata["heuristic_scale"]
        if not 0 <= self._heuristic_scale <= 1:
            raise ValueError("The heuristic scale must be between zero and one.")

        self._coordinates: dict[str, tuple[float, float]] = {}
        for node in graph["nodes"]:
            node_id = node["id"]
            point = node["coordinates"]
            coordinates = (point["x"], point["y"])
            if node_id in self._coordinates:
                raise ValueError(f"Duplicate campus node: {node_id!r}")
            if not all(map(isfinite, coordinates)):
                raise ValueError(f"Non-finite projected coordinates: {node_id!r}")
            self._coordinates[node_id] = coordinates

        self._outgoing: dict[str, dict[str, float]] = {
            node_id: {} for node_id in self._coordinates
        }
        for edge in graph["edges"]:
            source, target = edge["from_node_id"], edge["to_node_id"]
            self._require_state(source)
            self._require_state(target)
            distance = edge["distance_m"]
            if source == target or target in self._outgoing[source]:
                raise ValueError(f"Invalid directed edge: {source!r} to {target!r}")
            if not isfinite(distance) or distance <= 0:
                raise ValueError(f"Invalid walking distance: {source!r} to {target!r}")
            straight_line = dist(self._coordinates[source], self._coordinates[target])
            if self._heuristic_scale * straight_line > distance:
                raise ValueError(f"Heuristic scale exceeds edge cost: {source!r} to {target!r}")
            self._outgoing[source][target] = distance

        self._require_state(start)
        self._require_state(goal)
        self._initial_state = start
        self._goal_state = goal

    @property
    def states(self) -> tuple[str, ...]:
        return tuple(self._coordinates)

    @property
    def initial_state(self) -> str:
        return self._initial_state

    @property
    def goal_state(self) -> str:
        return self._goal_state

    def is_goal(self, state: str) -> bool:
        self._require_state(state)
        return state == self._goal_state

    def actions(self, state: str) -> tuple[str, ...]:
        """Return allowed actions as outgoing destination IDs."""
        self._require_state(state)
        return tuple(self._outgoing[state])

    def transition(self, state: str, action: str) -> str:
        """Follow the directed edge selected by the action."""
        self.step_cost(state, action)
        return action

    def step_cost(self, state: str, action: str) -> float:
        """Return the walking distance of one legal action in metres."""
        self._require_state(state)
        self._require_state(action)
        try:
            return self._outgoing[state][action]
        except KeyError:
            raise ValueError(f"No directed edge from {state!r} to {action!r}.") from None

    def path_cost(self, path: Sequence[str]) -> float:
        """Return the sum of edge weights in a nonempty route."""
        if not path:
            raise ValueError("A route must contain at least one state.")
        self._require_state(path[0])
        return fsum(self.step_cost(source, target) for source, target in zip(path, path[1:]))

    def heuristic(self, state: str) -> float:
        """Estimate remaining walking distance using projected coordinates."""
        self._require_state(state)
        return self._heuristic_scale * dist(
            self._coordinates[state], self._coordinates[self._goal_state]
        )

    def _require_state(self, state: str) -> None:
        if not isinstance(state, str) or state not in self._coordinates:
            raise ValueError(f"Unknown campus node: {state!r}")
