"""Load the approved graph and adapt route requests to the search layer."""

import logging
from pathlib import Path

from fastapi import HTTPException, Request
from pydantic import ValidationError

from ..algorithms.astar import astar
from ..algorithms.bfs import bfs
from ..algorithms.dfs import dfs
from ..core.problem import CampusRoutingProblem
from ..models.api import CampusGraph, RouteEndpoints, SearchResponse


CAMPUS_GRAPH_PATH = Path(__file__).resolve().parents[3] / "data" / "campus_graph.json"
ALGORITHMS = {"bfs": bfs, "dfs": dfs, "astar": astar}
logger = logging.getLogger(__name__)


def graph_path(request: Request) -> Path:
    return request.app.state.graph_path


def load_graph(path: Path) -> CampusGraph:
    try:
        return CampusGraph.model_validate_json(path.read_bytes())
    except (OSError, ValidationError) as exc:
        logger.exception("Campus graph could not be read or validated.")
        raise HTTPException(503, "Campus graph is unavailable.") from exc


def build_problem(path: Path, endpoints: RouteEndpoints) -> CampusRoutingProblem:
    graph = load_graph(path)
    valid_ids = {node.id for node in graph.nodes}
    for field, value in (("start_id", endpoints.start_id), ("goal_id", endpoints.goal_id)):
        if value not in valid_ids:
            raise HTTPException(404, f"Unknown campus node for {field}: {value}")
    try:
        return CampusRoutingProblem(endpoints.start_id, endpoints.goal_id, path)
    except (OSError, ValueError, KeyError, TypeError) as exc:
        logger.exception("Campus graph could not be loaded by the routing model.")
        raise HTTPException(503, "Campus graph is unavailable.") from exc


def run_search(algorithm: str, problem: CampusRoutingProblem) -> SearchResponse:
    return SearchResponse.model_validate(ALGORITHMS[algorithm](problem))
