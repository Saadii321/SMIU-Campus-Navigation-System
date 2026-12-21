"""HTTP contract checks for the campus navigation API."""

import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from backend.app.api.campus import CAMPUS_GRAPH_PATH
from backend.app.main import create_app


ROUTE = ["smiu-main-building", "fountain-garden", "talpur-house", "it-tower"]
ENDPOINTS = {"start_id": ROUTE[0], "goal_id": ROUTE[-1]}
SEARCH_PATH = "/api/routes/search"
COMPARE_PATH = "/api/routes/compare"
RESULT_FIELDS = {
    "algorithm", "found", "route", "visited_nodes", "exploration_order",
    "nodes_expanded", "hop_count", "distance_m", "elapsed_seconds",
}


@pytest.fixture
def client(monkeypatch):
    monkeypatch.delenv("SMIU_CORS_ORIGINS", raising=False)
    with TestClient(create_app()) as test_client:
        yield test_client


def assert_campus_result(result, name):
    assert set(result) == RESULT_FIELDS
    assert result["algorithm"] == name
    assert result["found"] is True
    assert result["route"] == ROUTE
    assert result["hop_count"] == 3
    assert result["distance_m"] == pytest.approx(246.15)
    assert result["visited_nodes"] == ROUTE
    assert result["exploration_order"] == ROUTE
    assert result["nodes_expanded"] == 3
    assert result["elapsed_seconds"] >= 0


def test_health_graph_and_locations_match_approved_data(client):
    graph = json.loads(CAMPUS_GRAPH_PATH.read_text(encoding="utf-8"))
    assert client.get("/api/health").json() == {"status": "ok"}
    response = client.get("/api/graph")
    assert response.status_code == 200
    assert response.json() == graph
    assert len(graph["nodes"]) == 4
    assert len(graph["edges"]) == 6
    assert graph["metadata"]["heuristic_scale"] == 0.985

    response = client.get("/api/locations")
    assert response.status_code == 200
    keys = ("id", "name", "type", "routing_point", "source_coordinates")
    assert response.json() == {
        "locations": [
            {key: node[key] for key in keys}
            for node in graph["nodes"] if node["type"] == "destination"
        ]
    }


@pytest.mark.parametrize(("selector", "name"), [("bfs", "BFS"), ("dfs", "DFS"), ("astar", "A*")])
def test_single_search(client, selector, name):
    response = client.post(SEARCH_PATH, json={**ENDPOINTS, "algorithm": selector})
    assert response.status_code == 200
    assert_campus_result(response.json(), name)


def test_comparison_returns_results_in_fixed_order(client):
    response = client.post(COMPARE_PATH, json=ENDPOINTS)
    assert response.status_code == 200
    comparison = response.json()
    assert set(comparison) == {"start_id", "goal_id", "results"}
    assert {key: comparison[key] for key in ENDPOINTS} == ENDPOINTS
    for result, name in zip(comparison["results"], ("BFS", "DFS", "A*"), strict=True):
        assert_campus_result(result, name)


def test_same_start_and_goal(client):
    response = client.post(COMPARE_PATH, json={"start_id": ROUTE[0], "goal_id": ROUTE[0]})
    assert response.status_code == 200
    for result in response.json()["results"]:
        assert result["found"] is True
        assert result["route"] == result["visited_nodes"] == result["exploration_order"] == [ROUTE[0]]
        assert result["hop_count"] == result["distance_m"] == result["nodes_expanded"] == 0


@pytest.mark.parametrize("updates", [
    {"algorithm": "dijkstra"}, {"algorithm": "A*"}, {"start_id": "  "},
    {"goal_id": 3}, {"goal_id": None}, {"unexpected": "field"},
])
def test_invalid_values_and_extra_fields(client, updates):
    response = client.post(SEARCH_PATH, json={**ENDPOINTS, "algorithm": "bfs", **updates})
    assert response.status_code == 422
    assert isinstance(response.json()["detail"], list)


def test_missing_fields_and_malformed_json(client):
    assert client.post(SEARCH_PATH, json=ENDPOINTS).status_code == 422
    assert client.post(COMPARE_PATH, json={"start_id": ROUTE[0]}).status_code == 422
    assert client.post(SEARCH_PATH, content="{", headers={"Content-Type": "application/json"}).status_code == 422


@pytest.mark.parametrize("field", ["start_id", "goal_id"])
@pytest.mark.parametrize("path", [SEARCH_PATH, COMPARE_PATH])
def test_unknown_node_has_field_specific_error(client, field, path):
    body = {**ENDPOINTS, field: "unknown-test-node"}
    if path == SEARCH_PATH:
        body["algorithm"] = "bfs"
    response = client.post(path, json=body)
    assert response.status_code == 404
    assert field in response.json()["detail"]


def test_unreachable_uses_separate_fixture(tmp_path):
    path = tmp_path / "synthetic-unreachable.json"
    path.write_text(json.dumps({
        "metadata": {
            "coordinate_reference_system": "Synthetic test grid in metres",
            "distance_unit": "m",
            "heuristic_scale": 0.985,
            "sources": [{"id": "test", "reference": "Synthetic fixture", "method": "Test data"}],
        },
        "nodes": [
            {
                "id": node, "name": node, "type": "destination", "routing_point": "Synthetic point",
                "source_coordinates": {"latitude": 0, "longitude": 0},
                "coordinates": {"x": x, "y": 0}, "source_ids": ["test"],
            }
            for node, x in (("test-start", 0), ("test-goal", 1))
        ],
        "edges": [],
    }), encoding="utf-8")
    with TestClient(create_app(path)) as fixture_client:
        response = fixture_client.post(COMPARE_PATH, json={"start_id": "test-start", "goal_id": "test-goal"})
    assert response.status_code == 200
    for result in response.json()["results"]:
        assert result["found"] is False
        assert result["route"] == []
        assert result["hop_count"] is None
        assert result["distance_m"] is None
        assert result["exploration_order"] == ["test-start"]


@pytest.mark.parametrize("fixture", ["absent", "invalid_json", "unsafe_heuristic"])
def test_graph_unavailable(tmp_path, fixture):
    path = tmp_path / "invalid-graph.json"
    if fixture == "invalid_json":
        path.write_text("{", encoding="utf-8")
    elif fixture == "unsafe_heuristic":
        graph = json.loads(CAMPUS_GRAPH_PATH.read_text(encoding="utf-8"))
        graph["metadata"]["heuristic_scale"] = 1.0
        path.write_text(json.dumps(graph), encoding="utf-8")

    with TestClient(create_app(path)) as fixture_client:
        for url in ("/api/health", "/api/locations", "/api/graph"):
            response = fixture_client.get(url)
            assert response.status_code == 503
            assert response.json() == {"detail": "Campus graph is unavailable."}
        assert fixture_client.post(SEARCH_PATH, json={**ENDPOINTS, "algorithm": "astar"}).status_code == 503
        assert fixture_client.post(COMPARE_PATH, json=ENDPOINTS).status_code == 503


@pytest.mark.parametrize("origin", ["http://localhost:5173", "http://127.0.0.1:5173"])
def test_cors_allows_frontend_preflight(client, origin):
    headers = {"Origin": origin, "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "Content-Type"}
    response = client.options(SEARCH_PATH, headers=headers)
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin
    assert "access-control-allow-credentials" not in response.headers


def test_cors_rejects_other_origins(client):
    response = client.options(SEARCH_PATH, headers={
        "Origin": "https://example.invalid", "Access-Control-Request-Method": "POST",
    })
    assert response.status_code == 400
    assert "access-control-allow-origin" not in response.headers


def test_cors_can_be_configured(monkeypatch):
    origin = "https://campus.example.invalid"
    monkeypatch.setenv("SMIU_CORS_ORIGINS", origin)
    with TestClient(create_app()) as configured:
        assert configured.get("/api/health", headers={"Origin": origin}).headers["access-control-allow-origin"] == origin
        assert "access-control-allow-origin" not in configured.get(
            "/api/health", headers={"Origin": "http://localhost:5173"},
        ).headers


@pytest.mark.parametrize(
    ("origin", "allowed"),
    [
        ("http://127.0.0.1:5173", True),
        ("http://localhost:5173", True),
        ("https://other.example.invalid", False),
    ],
)
def test_unexpected_errors_apply_cors_without_exposing_internals(monkeypatch, origin, allowed):
    def broken_search(*_args):
        raise RuntimeError("internal test error")

    monkeypatch.delenv("SMIU_CORS_ORIGINS", raising=False)
    monkeypatch.setattr("backend.app.api.routes.run_search", broken_search)
    with TestClient(create_app()) as test_client:
        response = test_client.post(
            SEARCH_PATH, json={**ENDPOINTS, "algorithm": "bfs"}, headers={"Origin": origin}
        )

    assert response.status_code == 500
    assert response.json() == {"detail": "Internal server error."}
    assert response.headers.get("access-control-allow-origin") == (origin if allowed else None)


def test_swagger_and_openapi_example(client):
    docs = client.get("/docs")
    assert docs.status_code == 200
    assert "swagger-ui" in docs.text
    response = client.get("/openapi.json")
    assert response.status_code == 200
    schema = response.json()
    assert set(schema["paths"]) == {
        "/api/health", "/api/locations", "/api/graph", SEARCH_PATH, COMPARE_PATH,
    }
    operation = schema["paths"][SEARCH_PATH]["post"]
    assert {"200", "404", "422", "500", "503"} <= set(operation["responses"])
    assert set(schema["components"]["schemas"]["SearchResponse"]["properties"]) == RESULT_FIELDS
    example = operation["requestBody"]["content"]["application/json"]["examples"]["campus"]["value"]
    response = client.post(SEARCH_PATH, json=example)
    assert response.status_code == 200
    assert_campus_result(response.json(), "A*")

def test_cors_wildcard_is_rejected(monkeypatch):
    monkeypatch.setenv("SMIU_CORS_ORIGINS", "*")
    with pytest.raises(ValueError, match="explicit origins"):
        create_app()
