"""FastAPI application entry point for SMIU Smart Campus Navigation."""

import logging
from os import getenv
from pathlib import Path

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.middleware.base import RequestResponseEndpoint

from .api.campus import CAMPUS_GRAPH_PATH
from .api.routes import router


logger = logging.getLogger(__name__)
LOCAL_ORIGINS = ("http://localhost:5173", "http://127.0.0.1:5173")


def create_app(graph_path: Path = CAMPUS_GRAPH_PATH) -> FastAPI:
    app = FastAPI(
        title="SMIU Smart Campus Navigation API",
        description="Outdoor campus locations, graph data, and BFS, DFS, and A* route searches.",
        version="1.0.0",
    )
    app.state.graph_path = graph_path

    configured_origins = getenv("SMIU_CORS_ORIGINS", ",".join(LOCAL_ORIGINS))
    allowed_origins = [origin.strip() for origin in configured_origins.split(",") if origin.strip()]
    if "*" in allowed_origins:
        raise ValueError("SMIU_CORS_ORIGINS must list explicit origins.")
    # Register CORS outside this handler so an allowed browser can read a 500 response.
    @app.middleware("http")
    async def handle_unexpected_error(request: Request, call_next: RequestResponseEndpoint) -> Response:
        try:
            return await call_next(request)
        except Exception:
            logger.exception("Unexpected campus API failure.")
            return JSONResponse(status_code=500, content={"detail": "Internal server error."})

    app.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )

    app.include_router(router)
    return app


app = create_app()
