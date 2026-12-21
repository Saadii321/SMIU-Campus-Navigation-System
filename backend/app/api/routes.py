"""HTTP endpoints for graph data and campus route searches."""

from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, Body, Depends

from ..models.api import (
    CampusGraph,
    ComparisonResponse,
    ErrorResponse,
    HealthResponse,
    LocationsResponse,
    RouteEndpoints,
    SearchRequest,
    SearchResponse,
)
from .campus import ALGORITHMS, build_problem, graph_path, load_graph, run_search


router = APIRouter(prefix="/api", responses={
    503: {"model": ErrorResponse, "description": "Campus graph unavailable"},
    500: {"model": ErrorResponse, "description": "Unexpected API failure"},
})
GraphPath = Annotated[Path, Depends(graph_path)]
unknown_node = {404: {"model": ErrorResponse, "description": "Unknown campus node ID"}}
route_example = {"start_id": "smiu-main-building", "goal_id": "it-tower"}


@router.get("/health", tags=["Health"], summary="Check campus graph readiness")
def health(path: GraphPath) -> HealthResponse:
    load_graph(path)
    return HealthResponse()


@router.get("/locations", tags=["Campus"], summary="List campus destinations")
def locations(path: GraphPath) -> LocationsResponse:
    graph = load_graph(path)
    return LocationsResponse(locations=[node for node in graph.nodes if node.type == "destination"])


@router.get("/graph", tags=["Campus"], summary="Read the approved campus graph", response_model_exclude_unset=True)
def graph(path: GraphPath) -> CampusGraph:
    return load_graph(path)


@router.post("/routes/search", tags=["Routes"], summary="Run one search algorithm", responses=unknown_node)
def search_route(
    path: GraphPath,
    body: Annotated[SearchRequest, Body(openapi_examples={
        "campus": {"summary": "Main Building to IT Tower", "value": {**route_example, "algorithm": "astar"}}
    })],
) -> SearchResponse:
    problem = build_problem(path, body)
    return run_search(body.algorithm, problem)


@router.post("/routes/compare", tags=["Routes"], summary="Compare BFS, DFS, and A*", responses=unknown_node)
def compare_routes(
    path: GraphPath,
    body: Annotated[RouteEndpoints, Body(openapi_examples={
        "campus": {"summary": "Main Building to IT Tower", "value": route_example}
    })],
) -> ComparisonResponse:
    problem = build_problem(path, body)
    return ComparisonResponse(
        start_id=body.start_id,
        goal_id=body.goal_id,
        results=[run_search(algorithm, problem) for algorithm in ALGORITHMS],
    )
