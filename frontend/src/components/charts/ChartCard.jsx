import { BarChart3 } from 'lucide-react';
import { ResponsiveContainer } from 'recharts';
import { EmptyState, LoadingState } from '../common/StateFeedback';

function ChartCard({
  title,
  subtitle,
  badge,
  loading = false,
  hasData = false,
  emptyMessage = 'Chart will populate automatically once MongoDB records are added in Phases 3–6.',
  className = '',
  children,
}) {
  return (
    <div className={`card ${className}`}>
      <div className="card-header">
        <div>
          <div className="card-title">{title}</div>
          {subtitle && <div className="card-subtitle">{subtitle}</div>}
        </div>
        {badge && <span className="badge badge-navy">{badge}</span>}
      </div>

      <div className="chart-body">
        {loading ? (
          <LoadingState message="Loading chart data..." />
        ) : !hasData ? (
          <EmptyState
            icon={BarChart3}
            title="Awaiting Live Data"
            description={emptyMessage}
          />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {children}
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default ChartCard;
