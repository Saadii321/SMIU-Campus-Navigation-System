import RouteMetrics from './RouteMetrics'

export default function AlgorithmComparison({ results, names, activeAlgorithm, onSelect }) {
  if (!results?.length) return null

  return (
    <section className="comparison" aria-labelledby="comparison-title">
      <h2 id="comparison-title">Algorithm Comparison</h2>
      <div className="comparison-grid">
        {results.map((result) => {
          const active = activeAlgorithm === result.algorithm
          return (
            <article className={'card comparison-card' + (active ? ' comparison-card--active' : '')}
              key={result.algorithm} aria-label={result.algorithm + ' result'}>
              <header className="section-header">
                <h3>{result.algorithm}</h3>
                <span className={'badge' + (result.found ? '' : ' badge--empty')}>
                  {result.found ? 'Route found' : 'No route found'}
                </span>
              </header>
              <RouteMetrics result={result} />
              {result.found && (
                <div>
                  <h4>Ordered route</h4>
                  <ol className="itinerary">
                    {result.route.map((id, index) => <li key={id + ':' + index}>{names.get(id) ?? id}</li>)}
                  </ol>
                </div>
              )}
              <button
                type="button"
                className="button button--secondary show-on-map"
                aria-pressed={active}
                aria-label={(active ? 'Showing on map' : 'Show on map') + ': ' + result.algorithm}
                onClick={() => onSelect(result)}
              >
                {active ? 'Showing on map' : 'Show on map'}
              </button>
            </article>
          )
        })}
      </div>
    </section>
  )
}
