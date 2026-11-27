import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { checkSystemHealth } from '../../services/api';
import { ALL_NAV_ITEMS } from './navigationConfig';

function Topbar({ collapsed, onToggleCollapse, onOpenMobile }) {
  const location = useLocation();
  const [apiState, setApiState] = useState({ status: 'checking', db: 'checking' });

  const currentNav =
    ALL_NAV_ITEMS.find((item) =>
      item.path === '/'
        ? location.pathname === '/'
        : location.pathname.startsWith(item.path)
    ) ||
    (location.pathname === '/system-health'
      ? {
          title: 'System Health & Diagnostics',
          subtitle: 'Live Express API and MongoDB connection verification',
        }
      : {
          title: 'School Bus & Van Management System',
          subtitle: 'Fleet & Fee Operations',
        });

  useEffect(() => {
    let mounted = true;
    checkSystemHealth()
      .then((res) => {
        if (!mounted) return;
        const dbConnected = res?.data?.database?.status === 'connected';
        setApiState({
          status: 'online',
          db: dbConnected ? 'connected' : 'disconnected',
        });
      })
      .catch(() => {
        if (!mounted) return;
        setApiState({ status: 'offline', db: 'unknown' });
      });

    return () => {
      mounted = false;
    };
  }, [location.pathname]);

  const dotClass =
    apiState.status === 'offline'
      ? 'offline'
      : apiState.db === 'connected'
      ? 'online'
      : '';

  const statusText =
    apiState.status === 'checking'
      ? 'Checking API...'
      : apiState.status === 'offline'
      ? 'API Offline'
      : apiState.db === 'connected'
      ? 'API & DB Connected'
      : 'API Online (DB Disconnected)';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <button
          type="button"
          className="icon-btn desktop-collapse-btn"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>

        <div className="topbar-title-group">
          <h2>{currentNav.title}</h2>
          <span>{currentNav.subtitle}</span>
        </div>
      </div>

      <div className="topbar-right">
        <Link to="/system-health" className="api-status-chip" title="View detailed API & MongoDB health">
          <span className={`status-dot ${dotClass}`} />
          <span className="api-label">{statusText}</span>
        </Link>

        <div className="admin-chip">
          <div className="admin-avatar">SO</div>
          <div className="admin-info">
            <div className="admin-name">School Owner</div>
            <div className="admin-role">Administrator</div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
