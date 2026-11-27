import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, Bus, CalendarClock, GraduationCap, IndianRupee,
  MapPin, RefreshCw, TrendingUp, Users, Wallet, Wrench, ArrowRight
} from 'lucide-react';
import {
  Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid
} from 'recharts';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateFeedback';
import { dashboardAPI } from '../services/api';

const FMT = (n) => n?.toLocaleString('en-IN') ?? '0';

function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [s, c] = await Promise.all([dashboardAPI.summary(), dashboardAPI.charts()]);
      setSummary(s.data);
      setCharts(c.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const kpi = summary?.kpis || {};
  const hasChartData = charts?.monthlyTrend?.some((m) => m.income > 0 || m.expenses > 0);

  if (loading) return <div className="card"><LoadingState message="Connecting to MongoDB..." /></div>;
  if (error) return <div className="card"><ErrorState description={error} onRetry={fetchAll} /></div>;

  return (
    <>
      <PageHeader
        title="Fleet & Operations Dashboard"
        subtitle={`Live Operations Summary · ${summary?.currentMonth || 'Current Month'}`}
        actions={
          <button type="button" className="btn btn-outline" onClick={fetchAll}>
            <RefreshCw size={15} /> Refresh
          </button>
        }
      />

      {/* 4 Primary Fleet & Finance KPIs */}
      <section className="kpi-grid">
        <StatCard
          label="Total Students"
          value={FMT(kpi.totalStudents)}
          meta="Registered students"
          icon={GraduationCap}
          variant="royal"
        />
        <StatCard
          label="Fleet Vehicles"
          value={FMT(kpi.totalVehicles)}
          meta="Buses & Vans"
          icon={Bus}
          variant="navy"
        />
        <StatCard
          label="Fee Collection"
          value={`₹${FMT(kpi.monthlyFeeCollection)}`}
          meta={`₹${FMT(kpi.pendingFees)} pending`}
          icon={IndianRupee}
          variant="success"
        />
        <StatCard
          label="Monthly Profit"
          value={`₹${FMT(kpi.monthlyProfit)}`}
          meta={kpi.monthlyProfit >= 0 ? 'Net profit this month' : 'Net deficit'}
          icon={TrendingUp}
          variant={kpi.monthlyProfit >= 0 ? 'success' : 'danger'}
        />
      </section>

      {/* Main Income vs Expense Trend & Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginTop: 10 }}>
        {/* Simple Revenue vs Expense Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Monthly Income vs Expenses</div>
              <div className="card-subtitle">Real financial performance from your ledger</div>
            </div>
          </div>
          <div className="card-body" style={{ height: 320 }}>
            {hasChartData ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.monthlyTrend} margin={{ top: 10, right: 15, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, '']} />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                icon={TrendingUp}
                title="No financial records yet"
                description="Once you record student fees and fuel/vehicle expenses, the financial chart will appear here."
              />
            )}
          </div>
        </div>

        {/* Clean Quick Shortcuts Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="card-header">
            <div className="card-title">Quick Actions</div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1, justifyContent: 'center' }}>
            <Link to="/students" className="btn btn-outline" style={{ justifyContent: 'space-between', padding: '12px 18px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><GraduationCap size={18} color="#2563eb" /> Add New Student</span>
              <ArrowRight size={15} />
            </Link>
            <Link to="/fees" className="btn btn-outline" style={{ justifyContent: 'space-between', padding: '12px 18px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><IndianRupee size={18} color="#10b981" /> Record Fee Payment</span>
              <ArrowRight size={15} />
            </Link>
            <Link to="/fuel-maintenance" className="btn btn-outline" style={{ justifyContent: 'space-between', padding: '12px 18px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Wrench size={18} color="#f59e0b" /> Log Fuel / Service</span>
              <ArrowRight size={15} />
            </Link>
            <Link to="/reports" className="btn btn-outline" style={{ justifyContent: 'space-between', padding: '12px 18px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><CalendarClock size={18} color="#8b5cf6" /> Download Reports</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>

      {/* 2 Clean Operational Activity Panels */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 10 }}>
        {/* Pending Dues */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Upcoming Fee Dues</div>
              <div className="card-subtitle">Students pending payment</div>
            </div>
            <Link to="/fees" className="btn btn-outline btn-sm">Manage Fees</Link>
          </div>
          {summary?.upcomingDueDates?.length > 0 ? (
            <div className="card-body" style={{ padding: '0 0 8px' }}>
              {summary.upcomingDueDates.map((d, i) => (
                <div key={i} style={{ padding: '12px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{d.studentName}</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{d.routeName} · Due {d.dueDate}</div>
                  </div>
                  <span className="badge badge-warning">₹{FMT(d.pendingAmount)}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={CalendarClock} title="No dues pending" description="All student fees are up to date." />
          )}
        </div>

        {/* Maintenance Reminders */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Vehicle Maintenance Alerts</div>
              <div className="card-subtitle">Upcoming service dates</div>
            </div>
            <Link to="/fuel-maintenance" className="btn btn-outline btn-sm">Service Log</Link>
          </div>
          {summary?.maintenanceReminders?.length > 0 ? (
            <div className="card-body" style={{ padding: '0 0 8px' }}>
              {summary.maintenanceReminders.map((m) => (
                <div key={m._id} style={{ padding: '12px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{m.vehicle?.vehicleNumber || 'Vehicle'}</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{m.serviceType} · Due {new Date(m.nextServiceDate).toLocaleDateString('en-IN')}</div>
                  </div>
                  <span className="badge badge-warning"><Wrench size={12} /> Upcoming</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={Wrench} title="No pending service" description="All vehicle inspections and services are up to date." />
          )}
        </div>
      </div>
    </>
  );
}

export default DashboardPage;
