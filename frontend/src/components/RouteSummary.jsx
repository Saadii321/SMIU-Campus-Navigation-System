import RouteMetrics, { formatMetric } from './RouteMetrics'

export default function RouteSummary({ result, names, segments }) {

  return (
    <section className="card route-summary" aria-labelledby="summary-title">
      <header className="section-header">
        <div>
          <h2 id="summary-title">Route results</h2>
          <p className="muted">{result.algorithm}</p>
        </div>
        <span className={'badge' + (result.found ? '' : ' badge--empty')}>
          {result.found ? 'Route found' : 'No route found'}
        </span>
      </header>

      <RouteMetrics result={result} />

      {result.found && (
        <div>
          <h3>Ordered route itinerary</h3>
          <ol className="itinerary">
            {result.route.map((id, index) => {
              const role = result.route.length === 1 ? 'Start and destination' :
                index === 0 ? 'Start' : index === result.route.length - 1 ? 'Destination' : ''
              return (
                <li key={id + ':' + index}>
                  <span>{names.get(id) ?? id}</span>
                  <span className="stop-detail">
                    {role && <span>{role}</span>}
                    {segments[index - 1] && <span>+{formatMetric(segments[index - 1].distance_m, 2, ' m')}</span>}
                  </span>
                </li>
              )
            })}
          </ol>
        </div>
      )}
    </section>
  )
}
