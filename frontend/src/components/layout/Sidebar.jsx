import { NavLink } from 'react-router-dom';
import { Activity, Bus, X } from 'lucide-react';
import { NAVIGATION_GROUPS } from './navigationConfig';

function Sidebar({ collapsed, mobileOpen, onCloseMobile }) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'visible' : ''}`}
        onClick={onCloseMobile}
      />

      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${
          mobileOpen ? 'mobile-open' : ''
        }`}
      >
        <div className="sidebar-brand">
          <div className="sidebar-brand-logo">
            <Bus size={22} />
          </div>
          <div className="sidebar-brand-text" style={{ flex: 1 }}>
            <div className="sidebar-brand-title">School Fleet Pro</div>
            <div className="sidebar-brand-sub">Bus &amp; Van Manager</div>
          </div>
          {mobileOpen && (
            <button
              type="button"
              className="icon-btn"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'transparent' }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAVIGATION_GROUPS.map((group) => (
            <div key={group.group}>
              <div className="sidebar-group-label">{group.group}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      `sidebar-link ${isActive ? 'active' : ''}`
                    }
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon size={18} style={{ flexShrink: 0 }} />
                    <span className="sidebar-link-label">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <NavLink
            to="/system-health"
            onClick={onCloseMobile}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            title={collapsed ? 'System Health' : undefined}
          >
            <Activity size={18} style={{ flexShrink: 0 }} />
            <span className="sidebar-link-label">System Health</span>
          </NavLink>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
