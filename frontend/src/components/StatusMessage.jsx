export default function StatusMessage({ message, error = false, onRetry }) {
  return (
    <div className={message ? 'status-box' + (error ? ' status-box--error' : '') : 'visually-hidden'}>
      <p role="status">{message}</p>
      {onRetry && <button className="button button--secondary retry-button" onClick={onRetry}>Retry</button>}
    </div>
  )
}
