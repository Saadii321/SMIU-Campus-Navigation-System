import { useCallback, useEffect, useRef, useState } from 'react'
import { checkHealth, compareRoutes, findRoute, loadCampus } from './api/campusClient'
import AlgorithmComparison from './components/AlgorithmComparison'
import CampusMap from './components/CampusMap'
import RoutePlanner from './components/RoutePlanner'
import RouteSummary from './components/RouteSummary'
import StatusMessage from './components/StatusMessage'
import useExplorationPlayback from './hooks/useExplorationPlayback'
import { routeLinks } from './map/geometry'

const initialSelection = { start_id: '', goal_id: '', algorithm: 'astar' }
const idleRequest = { kind: 'idle' }
const algorithmLabels = { bfs: 'BFS', dfs: 'DFS', astar: 'A*' }

function validationErrors(detail) {
  const errors = {}
  if (Array.isArray(detail)) {
    for (const issue of detail) {
      const field = issue.loc?.at(-1)
      if (field === 'start_id') errors[field] = 'Choose a start location.'
      if (field === 'goal_id') errors[field] = 'Choose a destination.'
      if (field === 'algorithm') errors[field] = 'Choose BFS, DFS, or A*.'
    }
  }
  return errors
}

export default function NavigationDashboard() {
  const [selection, setSelection] = useState(initialSelection)
  const [campus, setCampus] = useState(null)
  const [campusState, setCampusState] = useState('loading')
  const [request, setRequest] = useState(idleRequest)
  const [displayed, setDisplayed] = useState(null)
  const [comparison, setComparison] = useState(null)
  const campusRequest = useRef(null)
  const routeRequest = useRef(null)
  const mapHeading = useRef(null)
  const result = displayed?.result
  const playback = useExplorationPlayback(result?.exploration_order ?? [])

  const refreshCampus = useCallback(async (verifyReadiness = false) => {
    campusRequest.current?.abort()
    const controller = new AbortController()
    campusRequest.current = controller
    setCampusState('loading')

    try {
      if (verifyReadiness) await checkHealth(controller.signal)
      const data = await loadCampus(controller.signal)
      if (controller.signal.aborted) return
      const availableIds = new Set(data.locations.map(({ id }) => id))
      setCampus(data)
      setSelection((current) => ({
        ...current,
        start_id: availableIds.has(current.start_id) ? current.start_id : '',
        goal_id: availableIds.has(current.goal_id) ? current.goal_id : '',
      }))
      setCampusState('ready')
    } catch {
      if (!controller.signal.aborted) setCampusState('error')
    }
  }, [])

  useEffect(() => {
    refreshCampus()
    return () => {
      campusRequest.current?.abort()
      routeRequest.current?.controller.abort()
    }
  }, [refreshCampus])

  function displayResult(entry, mode) {
    playback.reset()
    setDisplayed(entry ? { result: entry, mode } : null)
  }

  function cancelRequest() {
    routeRequest.current?.controller.abort()
    routeRequest.current = null
  }

  function changeSelection(name, value) {
    setSelection((current) => ({ ...current, [name]: value }))

    if (name === 'algorithm') {
      if (routeRequest.current?.mode === 'search') cancelRequest()
      setRequest((current) => current.mode === 'search' ? idleRequest : current)
      if (displayed?.mode === 'search') displayResult(null)
    } else {
      cancelRequest()
      setRequest(idleRequest)
      setComparison(null)
      displayResult(null)
    }
  }

  async function runRequest(mode) {
    if (routeRequest.current || campusState !== 'ready' || !selection.start_id || !selection.goal_id) return

    const controller = new AbortController()
    const activeRequest = { mode, controller }
    routeRequest.current = activeRequest
    const query = selection
    setRequest({ kind: 'pending', mode })
    displayResult(null)
    if (mode === 'compare') setComparison(null)

    try {
      if (mode === 'compare') {
        const response = await compareRoutes(query, controller.signal)
        if (controller.signal.aborted) return
        setComparison(response.results)
        const preferred = response.results.find((entry) => entry.algorithm === algorithmLabels[query.algorithm])
        displayResult(preferred ?? response.results[0], mode)
      } else {
        const response = await findRoute(query, controller.signal)
        if (controller.signal.aborted) return
        displayResult(response, mode)
      }
      setRequest(idleRequest)
    } catch (error) {
      if (controller.signal.aborted) return

      if (error.status === 404) {
        const field = /^Unknown campus node for (start_id|goal_id):/.exec(error.detail ?? '')?.[1]
        if (field) setSelection((current) => ({ ...current, [field]: '' }))
        setComparison(null)
        setRequest({
          kind: 'invalid',
          mode,
          message: 'The selected location is unavailable. Review the updated list.',
          fieldErrors: field ? { [field]: 'Choose a location from the updated list.' } : {},
        })
        refreshCampus()
      } else if (error.status === 422) {
        setRequest({
          kind: 'invalid',
          mode,
          message: 'Review the route selections and try again.',
          fieldErrors: validationErrors(error.detail),
        })
      } else {
        setRequest({ kind: 'error', mode })
      }
    } finally {
      if (routeRequest.current === activeRequest) routeRequest.current = null
    }
  }

  function selectComparison(entry) {
    setRequest(idleRequest)
    displayResult(entry, 'compare')
    mapHeading.current?.focus()
  }

  const route = result?.found ? result.route : []
  const segments = routeLinks(route, campus?.graph.edges ?? [])
  const names = new Map((campus?.graph.nodes ?? []).map(({ id, name }) => [id, name]))
  let status = { message: '' }

  if (campusState === 'error') {
    status = {
      message: 'Campus data is unavailable. Retry to load locations and the network.',
      error: true,
      onRetry: () => refreshCampus(true),
    }
  } else if (request.kind === 'invalid') {
    status = { message: request.message, error: true }
  } else if (campusState === 'loading') {
    status = { message: 'Loading campus locations and network…' }
  } else if (request.kind === 'pending') {
    status = { message: request.mode === 'compare' ? 'Comparing algorithms…' : 'Finding route…' }
  } else if (request.kind === 'error') {
    status = {
      message: request.mode === 'compare' ? 'Comparison is unavailable. Retry to compare these locations.' :
        'The routing service is unavailable. Retry to run the same search.',
      error: true,
      onRetry: () => runRequest(request.mode),
    }
  } else if (result) {
    const message = !result.found ? 'No walking route was found for the selected endpoints.' :
      route.length === 1 ? 'The start and destination are the same location.' : 'Route found.'
    status = { message: displayed.mode === 'compare' ? 'Showing ' + result.algorithm + '. ' + message : message }
  } else if (!selection.start_id || !selection.goal_id) {
    status = { message: 'Choose a start location and destination.' }
  }

  return (
    <>
      <header className="page-header">
        <div className="header-inner">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="12" cy="12" r="9" />
              <path d="m15.6 8.4-2 5.2-5.2 2 2-5.2 5.2-2Z" />
            </svg>
          </div>
          <div>
            <h1>SMIU Smart Campus Navigation</h1>
            <p className="muted">Campus route finder</p>
          </div>
        </div>
      </header>

      <main className="dashboard">
        <aside>
          <RoutePlanner
            locations={campus?.locations ?? []}
            selection={selection}
            onChange={changeSelection}
            onFind={(event) => { event.preventDefault(); runRequest('search') }}
            onCompare={() => runRequest('compare')}
            pendingMode={request.kind === 'pending' ? request.mode : null}
            ready={campusState === 'ready'}
            fieldErrors={request.fieldErrors ?? {}}
          />
        </aside>

        <div className="dashboard-content">
          <StatusMessage {...status} />
          <CampusMap
            graph={campus?.graph}
            route={route}
            segments={segments}
            loading={campusState === 'loading' && !campus}
            playback={playback}
            names={names}
            headingRef={mapHeading}
          />
          {result && <RouteSummary result={result} names={names} segments={segments} />}
          {request.kind !== 'pending' && (
            <AlgorithmComparison
              results={comparison}
              names={names}
              activeAlgorithm={displayed?.mode === 'compare' ? result.algorithm : null}
              onSelect={selectComparison}
            />
          )}
        </div>
      </main>
    </>
  )
}
