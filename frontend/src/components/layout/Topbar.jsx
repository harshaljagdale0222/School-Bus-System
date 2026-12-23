import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { checkSystemHealth } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { ALL_NAV_ITEMS } from './navigationConfig';

function Topbar({ collapsed, onToggleCollapse, onOpenMobile }) {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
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
      ? t('checkingApi')
      : apiState.status === 'offline'
      ? t('apiOffline')
      : apiState.db === 'connected'
      ? t('apiConnected')
      : t('apiDisconnected');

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
        <div
          role="group"
          aria-label={t('language')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '3px',
            borderRadius: '999px',
            border: '1px solid #e2e8f0',
            background: '#f8fafc',
          }}
        >
          {[
            { code: 'en', label: 'EN' },
            { code: 'mr', label: 'मराठी' },
            { code: 'hi', label: 'हिंदी' },
          ].map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => setLanguage(opt.code)}
              style={{
                border: 'none',
                borderRadius: '999px',
                padding: '4px 10px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                background: language === opt.code ? '#0f172a' : 'transparent',
                color: language === opt.code ? '#ffffff' : '#475569',
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <Link to="/system-health" className="api-status-chip" title="View detailed API & MongoDB health">
          <span className={`status-dot ${dotClass}`} />
          <span className="api-label">{statusText}</span>
        </Link>

        <div className="admin-chip">
          <div className="admin-avatar">{(user?.name || 'SO').slice(0, 2).toUpperCase()}</div>
          <div className="admin-info">
            <div className="admin-name">{user?.name || t('schoolOwner')}</div>
            <div className="admin-role">{user?.schoolName || t('administrator')}</div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={logout}
            title="Logout"
            aria-label="Logout"
            style={{ marginLeft: 4 }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
