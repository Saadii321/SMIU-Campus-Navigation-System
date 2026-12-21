export default function ExplorationControls({ playback, names }) {
  const { total, index, current, playing, reducedMotion, moveTo, togglePlay, reset } = playback
  const currentName = current ? names.get(current) ?? current : ''
  const stepText = total ? 'Step ' + (index + 1) + ' / ' + total + ' · ' + currentName :
    'No exploration steps to show.'
  const lastStep = index >= total - 1

  return (
    <fieldset className="playback" aria-describedby="playback-step">
      <legend>Exploration playback</legend>
      <div className="playback-actions">
        <button type="button" className="button button--primary"
          aria-label={playing ? 'Pause exploration' : 'Play exploration'}
          disabled={total < 2 || lastStep || reducedMotion} onClick={togglePlay}>
          <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>
        </button>
        <button type="button" className="button button--secondary" aria-label="Previous step"
          disabled={total < 2 || index === 0} onClick={() => moveTo(index - 1)}>
          <span aria-hidden="true">|◀</span>
        </button>
        <button type="button" className="button button--secondary" aria-label="Next step"
          disabled={total < 2 || lastStep} onClick={() => moveTo(index + 1)}>
          <span aria-hidden="true">▶|</span>
        </button>
        <button type="button" className="button button--secondary" aria-label="Restart exploration"
          disabled={total < 2 || (index === 0 && !playing)} onClick={reset}>
          <span aria-hidden="true">↻</span>
        </button>
        <input aria-label="Exploration step" aria-valuetext={stepText} type="range"
          min="0" max={Math.max(0, total - 1)} value={index} disabled={total < 2}
          onChange={(event) => moveTo(Number(event.target.value))} />
      </div>
      <p id="playback-step" className="playback-step">{stepText}</p>
      {reducedMotion && total > 1 && <p className="muted">Reduced motion enabled. Use the step controls or slider.</p>}
    </fieldset>
  )
}
