import { AlertCircle, Inbox, Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Loading data...' }) {
  return (
    <div className="state-box">
      <div className="state-icon">
        <Loader2 size={22} className="spin" />
      </div>
      <h4>Please wait</h4>
      <p>{message}</p>
    </div>
  );
}

export function EmptyState({
  icon: Icon = Inbox,
  title = 'No records available',
  description = 'Records will appear here once added.',
  action,
}) {
  return (
    <div className="state-box">
      <div className="state-icon">
        <Icon size={22} />
      </div>
      <h4>{title}</h4>
      <p>{description}</p>
      {action && <div style={{ marginTop: 6 }}>{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'Unable to load records right now.',
  onRetry,
}) {
  return (
    <div className="state-box">
      <div className="state-icon error">
        <AlertCircle size={22} />
      </div>
      <h4>{title}</h4>
      <p>{description}</p>
      {onRetry && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
}
