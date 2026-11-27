import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const ICONS = {
  success: <CheckCircle2 size={18} color="var(--color-success)" />,
  warning: <AlertTriangle size={18} color="var(--color-warning)" />,
  error: <XCircle size={18} color="var(--color-danger)" />,
  info: <Info size={18} color="var(--color-secondary)" />,
};

function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((item) => (
        <div key={item.id} className={`toast-item ${item.type}`}>
          <span style={{ marginTop: 1 }}>{ICONS[item.type] || ICONS.info}</span>
          <div className="toast-content">
            {item.title && <div className="toast-title">{item.title}</div>}
            <div className="toast-message">{item.message}</div>
          </div>
          <button
            type="button"
            className="toast-close"
            onClick={() => removeToast(item.id)}
            aria-label="Close notification"
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}

export default ToastContainer;
