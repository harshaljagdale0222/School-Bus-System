import { useCallback, useEffect, useState } from 'react';
import {
  Bus,
  CheckCircle2,
  Database,
  RefreshCw,
  Server,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { checkSystemHealth } from '../services/api';

function SetupStatusPage() {
  const [loading, setLoading] = useState(true);
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await checkSystemHealth();
      setHealth(response.data);
    } catch (err) {
      setHealth(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  const dbStatus = health?.database?.status;
  const isDbConnected = dbStatus === 'connected';

  return (
    <main className="setup-shell">
      <section className="setup-card">
        <header className="setup-header">
          <div className="setup-brand">
            <div className="setup-brand-icon">
              <Bus size={26} />
            </div>
            <div>
              <h1>School Bus &amp; Van Management System</h1>
              <p>MERN Stack Foundation &amp; Connectivity Check</p>
            </div>
          </div>
          <span className="phase-badge">Phase 1 Ready</span>
        </header>

        <div className="setup-body">
          <div className="status-grid">
            <div className="status-box">
              <div className="status-label">
                <Server size={16} />
                Backend Express API
              </div>
              {loading ? (
                <span className="status-pill warning">Checking...</span>
              ) : health ? (
                <>
                  <span className="status-pill success">
                    <CheckCircle2 size={15} />
                    Online
                  </span>
                  <p className="status-meta">
                    Environment: <strong>{health.environment}</strong>
                    <br />
                    Uptime: {health.uptimeSeconds}s
                  </p>
                </>
              ) : (
                <>
                  <span className="status-pill danger">
                    <XCircle size={15} />
                    Unreachable
                  </span>
                  <p className="status-meta">{error}</p>
                </>
              )}
            </div>

            <div className="status-box">
              <div className="status-label">
                <Database size={16} />
                MongoDB Connection
              </div>
              {loading ? (
                <span className="status-pill warning">Checking...</span>
              ) : !health ? (
                <>
                  <span className="status-pill danger">
                    <XCircle size={15} />
                    Unknown
                  </span>
                  <p className="status-meta">Start backend server to inspect MongoDB state.</p>
                </>
              ) : isDbConnected ? (
                <>
                  <span className="status-pill success">
                    <CheckCircle2 size={15} />
                    Connected
                  </span>
                  <p className="status-meta">
                    Host: <strong>{health.database.host}</strong>
                    <br />
                    Database: <strong>{health.database.name}</strong>
                  </p>
                </>
              ) : (
                <>
                  <span className="status-pill warning">
                    <AlertTriangle size={15} />
                    {dbStatus || 'Disconnected'}
                  </span>
                  <p className="status-meta">
                    {health.database?.error ||
                      'Configure MONGO_URI in backend/.env and ensure MongoDB is running.'}
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="setup-actions">
            <span className="status-meta" style={{ marginTop: 0 }}>
              API Base URL: <code>{import.meta.env.VITE_API_BASE_URL || '/api'}</code>
            </span>
            <button
              type="button"
              className="btn-primary"
              onClick={fetchHealth}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              {loading ? 'Checking...' : 'Re-check Connection'}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default SetupStatusPage;
