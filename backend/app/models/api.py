"""HTTP request and response models for the campus navigation API."""

from math import dist
from typing import Annotated, Literal, Self

from pydantic import BaseModel, ConfigDict, Field, FiniteFloat, StringConstraints, model_validator


NodeId = Annotated[str, StringConstraints(strict=True, pattern=r"^\S+$")]
NonemptyText = Annotated[str, StringConstraints(strict=True, min_length=1)]
Algorithm = Literal["bfs", "dfs", "astar"]


class RouteEndpoints(BaseModel):
    model_config = ConfigDict(extra="forbid")

    start_id: NodeId
    goal_id: NodeId


class SearchRequest(RouteEndpoints):
    algorithm: Algorithm


class SearchResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    algorithm: Literal["BFS", "DFS", "A*"]
    found: bool
    route: list[NodeId]
    visited_nodes: list[NodeId]
    exploration_order: list[NodeId]
    nodes_expanded: int
    hop_count: int | None
    distance_m: float | None
    elapsed_seconds: float


class ComparisonResponse(RouteEndpoints):
    results: list[SearchResponse]


class GeographicCoordinates(BaseModel):
    latitude: FiniteFloat = Field(ge=-90, le=90)
    longitude: FiniteFloat = Field(ge=-180, le=180)


class ProjectedCoordinates(BaseModel):
    x: FiniteFloat
    y: FiniteFloat


class LocationResponse(BaseModel):
    id: NodeId
    name: NonemptyText
    type: Literal["destination", "junction"]
    routing_point: NonemptyText
    source_coordinates: GeographicCoordinates


class LocationsResponse(BaseModel):
    locations: list[LocationResponse]


class GraphNode(LocationResponse):
    coordinates: ProjectedCoordinates
    source_ids: list[NodeId] = Field(min_length=1)


class GraphEdge(BaseModel):
    from_node_id: NodeId
    to_node_id: NodeId
    distance_m: FiniteFloat = Field(gt=0)
    access_notes: str | None = None
    source_ids: list[NodeId] = Field(min_length=1)


class GraphSource(BaseModel):
    id: NodeId
    reference: NonemptyText
    method: NonemptyText


class GraphMetadata(BaseModel):
    coordinate_reference_system: NonemptyText
    distance_unit: Literal["m"]
    heuristic_scale: FiniteFloat = Field(ge=0, le=1)
    sources: list[GraphSource] = Field(min_length=1)


class CampusGraph(BaseModel):
    metadata: GraphMetadata
    nodes: list[GraphNode] = Field(min_length=1)
    edges: list[GraphEdge]

    @model_validator(mode="after")
    def check_graph_references(self) -> Self:
        nodes_by_id = {node.id: node for node in self.nodes}
        source_ids = {source.id for source in self.metadata.sources}
        if len(nodes_by_id) != len(self.nodes) or len(source_ids) != len(self.metadata.sources):
            raise ValueError("Graph node and source IDs must be unique.")
        for item in (*self.nodes, *self.edges):
            if not source_ids.issuperset(item.source_ids):
                raise ValueError("A graph item references an unknown source.")

        endpoint_pairs: set[tuple[str, str]] = set()
        for edge in self.edges:
            source, target = edge.from_node_id, edge.to_node_id
            if source == target or source not in nodes_by_id or target not in nodes_by_id:
                raise ValueError("An edge must reference two distinct graph nodes.")
            if (source, target) in endpoint_pairs:
                raise ValueError("Graph edges must have unique directed endpoint pairs.")
            endpoint_pairs.add((source, target))
            start = nodes_by_id[source].coordinates
            end = nodes_by_id[target].coordinates
            if self.metadata.heuristic_scale * dist((start.x, start.y), (end.x, end.y)) > edge.distance_m:
                raise ValueError("The heuristic scale must respect every directed edge weight.")
        return self


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"


class ErrorResponse(BaseModel):
    detail: str
