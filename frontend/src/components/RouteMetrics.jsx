export function formatMetric(value, digits = 0, unit = '') {
  return value == null ? '—' : value.toFixed(digits) + unit
}

export default function RouteMetrics({ result }) {
  const metrics = [
    ['Walking distance', formatMetric(result.distance_m, 2, ' m')],
    ['Hops', formatMetric(result.hop_count)],
    ['Nodes expanded', formatMetric(result.nodes_expanded)],
    ['Search time', formatMetric(result.elapsed_seconds == null ? null : result.elapsed_seconds * 1000, 3, ' ms')],
  ]

  return (
    <dl className="metrics">
      {metrics.map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  )
}
