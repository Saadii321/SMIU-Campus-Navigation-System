const algorithms = [
  { value: 'bfs', label: 'BFS' },
  { value: 'dfs', label: 'DFS' },
  { value: 'astar', label: 'A*' },
]

export default function RoutePlanner({
  locations, selection, onChange, onFind, onCompare, pendingMode, ready, fieldErrors,
}) {
  const endpoints = [
    { name: 'start_id', label: 'Start Location', placeholder: 'Select a start' },
    { name: 'goal_id', label: 'Destination', placeholder: 'Select a destination' },
  ]

  const canSubmit = ready && selection.start_id && selection.goal_id && !pendingMode

  return (
    <form className="card planner" aria-labelledby="planner-title" onSubmit={onFind}>
      <header>
        <h2 id="planner-title">Route Configuration</h2>
        <p className="muted">Select campus nodes and search strategy</p>
      </header>

      {endpoints.map(({ name, label, placeholder }) => (
        <div className="field" key={name}>
          <label htmlFor={name}>{label}</label>
          <select
            id={name}
            name={name}
            value={selection[name]}
            disabled={!ready}
            aria-invalid={Boolean(fieldErrors[name])}
            aria-describedby={fieldErrors[name] ? name + '-error' : undefined}
            onChange={(event) => onChange(name, event.target.value)}
          >
            <option value="">{placeholder}</option>
            {locations.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
          {fieldErrors[name] && <span id={name + '-error'} className="field-error">{fieldErrors[name]}</span>}
        </div>
      ))}

      <fieldset className="algorithm-field" disabled={!ready} aria-describedby={
        fieldErrors.algorithm ? 'algorithm-help algorithm-error' : 'algorithm-help'
      }>
        <legend>Search Algorithm</legend>
        <div className="algorithm-options">
          {algorithms.map(({ value, label }) => (
            <label key={value}>
              <input
                type="radio"
                name="algorithm"
                value={value}
                checked={selection.algorithm === value}
                aria-invalid={Boolean(fieldErrors.algorithm)}
                onChange={() => onChange('algorithm', value)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
        <p id="algorithm-help" className="muted">BFS finds the fewest hops. DFS finds the first route. A* finds the minimum walking distance.</p>
        {fieldErrors.algorithm && <p id="algorithm-error" className="field-error">{fieldErrors.algorithm}</p>}
      </fieldset>

      <div className="planner-actions">
        <button type="submit" className="button button--primary" disabled={!canSubmit}>
          {pendingMode === 'search' ? 'Finding route…' : 'Find Route'}
        </button>
        <button type="button" className="button button--secondary" disabled={!canSubmit} onClick={onCompare}>
          {pendingMode === 'compare' ? 'Comparing algorithms…' : 'Compare All'}
        </button>
      </div>
    </form>
  )
}
