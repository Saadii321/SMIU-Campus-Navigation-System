# SMIU Smart Campus Navigation

An outdoor pedestrian navigation dashboard for Sindh Madressatul Islam University. Select two of the four approved campus locations, find a route with BFS, DFS, or A*, compare the three results, and replay the selected search on the campus network. The dashboard displays the route, walking distance, hops, nodes expanded, and search time returned by the API.

## Prerequisites

The Windows PowerShell setup was verified with Python **3.14.11** (64-bit), Node.js **26.15.0 LTS**, and npm **11.21.3**. Install Python for your Windows user with the standard location under Local AppData. The PowerShell commands use that executable directly to avoid Windows Store aliases. If you installed Python elsewhere, set `$python` to its full executable path. [Python for Windows](https://www.python.org/downloads/release/python-31411/) · [Node.js downloads](https://nodejs.org/en/download)

## First-time setup

Open PowerShell in the project root, where this README is located, and run the following commands.

```powershell
$python = Join-Path $env:LOCALAPPDATA 'Programs\Python\Python314\python.exe'
& $python --version
node --version
npm.cmd --version

& $python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements-dev.txt
.\.venv\Scripts\python.exe -m pip check

Push-Location frontend
npm.cmd ci
Pop-Location
```

The Python development requirements include the runtime and test dependencies. npm installs from the committed lockfile. Setup needs access to the Python and npm package registries. Once installed, the project virtual environment and frontend dependencies persist between runs.

### Environment configuration

The frontend defaults to the backend URL http://127.0.0.1:8000. To override it, copy `frontend/.env.example` to `frontend/.env.local`, edit `VITE_API_BASE_URL`, and restart Vite.

The backend accepts browser requests from http://127.0.0.1:5173 and http://localhost:5173 by default. For a different frontend origin, set `SMIU_CORS_ORIGINS` to a comma-separated list of full origins in the backend terminal before starting Uvicorn.

```powershell
$env:SMIU_CORS_ORIGINS = 'http://127.0.0.1:5173,http://localhost:5173'
```

## Start the application

Open two PowerShell windows in the project root. In the first window, start the backend.

```powershell
.\.venv\Scripts\python.exe -B -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

In the second window, start the frontend.

```powershell
Set-Location frontend
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

| Service | Local address |
| --- | --- |
| Campus dashboard | http://127.0.0.1:5173 |
| Backend health check | http://127.0.0.1:8000/api/health |
| Swagger UI | http://127.0.0.1:8000/docs |
| OpenAPI schema | http://127.0.0.1:8000/openapi.json |

Press **Ctrl+C** in both terminals to shut down. Use the same two startup commands in new PowerShell windows after restarting Windows. Reinstall dependencies when the respective requirements or lockfile changes.

## Optional Google Maps basemap

When configured, the map panel offers **Road**, **Satellite**, and **Fit campus**. The lines show graph connections between approved pins. Walking-path geometry remains unverified. The schematic remains available during loading or if Google Maps is unavailable.

1. Get a Maps Demo Key with an eligible personal Google Account. Google currently allows 100 requests per day per supported API without billing for prototypes. [Google Maps Demo Key](https://developers.google.com/maps/documentation/javascript/demo-key)
2. Copy `frontend/.env.example` to `frontend/.env.local` if needed. Set `VITE_GOOGLE_MAPS_API_KEY` in that ignored local file. A prototype uses `DEMO_MAP_ID` by default. Set `VITE_GOOGLE_MAPS_MAP_ID` to use your own JavaScript Map ID.
3. Restart Vite. For a transient basemap failure, use **Retry Google Maps**. For an authorization failure, check the key, allowed websites, enabled API, and quota, then reload. Route search and the text itinerary remain available.

Keep real keys out of chat, commits, and logs. Vite exposes `VITE_` configuration to browsers. For a standard key, enable billing and Maps JavaScript API, restrict the key to that API, and add website restrictions for `http://127.0.0.1:5173` and `http://localhost:5173` if you use both. Use a separate restricted key for the actual HTTPS deployment origin and a project-owned JavaScript Map ID. Review Dynamic Maps quotas, budgets, and Google's terms and privacy requirements before public deployment. [Key setup](https://developers.google.com/maps/documentation/javascript/get-api-key) ? [Key restrictions](https://developers.google.com/maps/api-security-best-practices) ? [Billing](https://developers.google.com/maps/documentation/javascript/usage-and-billing) ? [Policies](https://developers.google.com/maps/documentation/javascript/policies)

## Run tests and build

From the project root, run the backend tests, frontend tests, and production build.

```powershell
.\.venv\Scripts\python.exe -B -m pytest -p no:cacheprovider backend/tests

Push-Location frontend
npm.cmd run test
npm.cmd run build
Pop-Location
```

Vite writes the production frontend to `frontend/dist/`. The backend provides the data and route API separately.

## Project structure

| Path | Contents |
| --- | --- |
| backend/app/ | FastAPI routes and models, shared routing problem, and search algorithms |
| backend/tests/ | Graph, search, and API tests |
| data/campus_graph.json | Approved campus graph |
| frontend/src/ | React dashboard, SVG map, results, and playback |
| frontend/tests/ | Frontend integration and component tests |
| docs/ | Specifications, design references, progress, demo, and academic report outline |

## Troubleshooting

- **Python opens Microsoft Store.** Run the full python.exe path from the setup section. If the project folder or base interpreter moved, recreate the virtual environment at the current location.
- **PowerShell blocks `npm.ps1`.** Use npm.cmd as shown above.
- **A startup port is already in use.** Stop the previous project server with Ctrl+C in its terminal. If you deliberately use a different port, update the corresponding frontend API URL or backend allowed origin.
- **The dashboard cannot load campus data.** Check the backend health URL first, then verify `VITE_API_BASE_URL` and the frontend origin in `SMIU_CORS_ORIGINS`. Restart the service whose settings you changed and retry from the dashboard.
- **Backend tests show an HTTPX deprecation warning.** Starlette emits this warning for its test client with the pinned HTTPX package. The tests and application work with the verified versions. [Starlette TestClient documentation](https://starlette.dev/testclient/)

## Known limitations

- The approved outdoor network contains four destinations and three bidirectional walking connections. Each pair has one simple path, so the campus comparison cannot demonstrate different routes for minimum hops and minimum walking distance.
- Walking distances were measured manually on satellite imagery. The A* heuristic uses a scale of 0.985, verified against the stored graph weights. Field verification remains open.
- Search times describe individual backend runs. Use repeated measurements and a larger test network to study performance.

See the [demo script](docs/DEMO_SCRIPT.md), [academic report outline](docs/REPORT_OUTLINE.md), [architecture](docs/ARCHITECTURE.md), and [verification record](docs/PROGRESS.md).
