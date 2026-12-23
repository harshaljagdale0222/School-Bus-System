import React, { useState, useCallback } from 'react';
import { reportsAPI } from '../services/api';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import { LoadingState, ErrorState, EmptyState } from '../components/common/StateFeedback';
import { useToast } from '../context/ToastContext';
import { exportToPDF, exportToExcel, INR } from '../utils/exportUtils';

const REPORT_TYPES = [
  { value: 'monthly-income', label: '📈 Monthly Income Report' },
  { value: 'monthly-expense', label: '📉 Monthly Expense Report' },
  { value: 'profit-loss', label: '💹 Profit & Loss Report' },
  { value: 'student-fees', label: '🎓 Student Fee Report' },
  { value: 'pending-fees', label: '⚠️ Pending Fee Report' },
  { value: 'vehicle-expense', label: '🚌 Vehicle Expense Report' },
  { value: 'route-profit', label: '🗺️ Route Profitability Report' },
  { value: 'fuel-consumption', label: '⛽ Fuel Consumption Report' },
  { value: 'maintenance', label: '🔧 Maintenance Report' },
  { value: 'driver-salary', label: '👤 Driver Salary Report' },
  { value: 'trip-report', label: '🛣️ Trip Report' },
];

const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; };

function getSummaryText(type, data) {
  if (!data) return '';
  if (type === 'profit-loss') return `Total Income: ${INR(data.totalIncome || 0)} | Total Expense: ${INR(data.totalExpense || 0)} | Net Profit: ${INR(data.netProfit || 0)}`;
  if (type === 'pending-fees') return `Total Pending: ${INR(data.totalPending || 0)} | Students with Dues: ${data.count || 0}`;
  return '';
}

function flattenReport(type, data) {
  if (!data) return [];
  if (Array.isArray(data.records)) return data.records;
  if (Array.isArray(data.students)) return data.students;
  if (Array.isArray(data.vehicles)) return data.vehicles;
  if (Array.isArray(data.routes)) return data.routes;
  if (Array.isArray(data.logs)) return data.logs;
  if (Array.isArray(data.trips)) return data.trips;
  if (Array.isArray(data.staff)) return data.staff;
  if (Array.isArray(data)) return data;
  // For P&L, build a summary array
  if (type === 'profit-loss') {
    return [
      { item: 'Total Income', amount: INR(data.totalIncome || 0) },
      { item: 'Total Expense', amount: INR(data.totalExpense || 0) },
      { item: 'Net Profit', amount: INR(data.netProfit || 0) },
      { item: 'Profit %', amount: `${(data.profitPercent || 0).toFixed(1)}%` },
    ];
  }
  return [];
}

function getColumns(type, rows) {
  if (!rows || rows.length === 0) return [];
  const keys = Object.keys(rows[0]);
  return keys.slice(0, 8).map(k => ({
    label: k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()),
    key: k,
    render: (v) => typeof v === 'number' ? (k.toLowerCase().includes('amount') || k.toLowerCase().includes('cost') || k.toLowerCase().includes('fee') || k.toLowerCase().includes('salary') || k.toLowerCase().includes('income') || k.toLowerCase().includes('expense') || k.toLowerCase().includes('profit') ? INR(v) : v) : (typeof v === 'string' && v.match(/^\d{4}-\d{2}-\d{2}T/) ? new Date(v).toLocaleDateString('en-IN') : String(v ?? '-')),
  }));
}

export default function ReportsPage() {
  const { showToast } = useToast();
  const [reportType, setReportType] = useState('profit-loss');
  const [month, setMonth] = useState(thisMonth());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [generated, setGenerated] = useState(false);

  const generate = useCallback(async () => {
    setLoading(true); setError(null); setData(null); setGenerated(false);
    try {
      const r = await reportsAPI.get(reportType, { month });
      setData(r.data?.data || r.data || {});
      setGenerated(true);
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally { setLoading(false); }
  }, [reportType, month]);

  const rows = generated ? flattenReport(reportType, data) : [];
  const cols = getColumns(reportType, rows);
  const summaryText = generated ? getSummaryText(reportType, data) : '';
  const reportLabel = REPORT_TYPES.find(r => r.value === reportType)?.label || reportType;

  return (
    <div>
      <PageHeader title="Reports & Exports" subtitle="Generate professional reports across finance, routes, fleet and staff" icon="📊" />

      {/* Controls */}
      <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 6px rgba(0,0,0,0.08)', marginBottom: 20, display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end' }}>
        <div>
          <label className="form-label" style={{ fontWeight: 600 }}>Report Type</label>
          <select className="form-control" style={{ minWidth: 260 }} value={reportType} onChange={e => { setReportType(e.target.value); setGenerated(false); setData(null); }}>
            {REPORT_TYPES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label" style={{ fontWeight: 600 }}>Month</label>
          <input type="month" className="form-control" value={month} onChange={e => setMonth(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={generate} disabled={loading}>
          {loading ? '⏳ Generating…' : '📊 Generate Report'}
        </button>
        {generated && rows.length > 0 && (
          <>
            <button className="btn btn-outline-danger btn-sm" onClick={() => exportToPDF(reportLabel, cols, rows, summaryText)}>📄 Export PDF</button>
            <button className="btn btn-outline-success btn-sm" onClick={() => exportToExcel(reportType, rows)}>📋 Export Excel</button>
            <button className="btn btn-outline-secondary btn-sm" onClick={() => window.print()}>🖨️ Print</button>
          </>
        )}
      </div>

      {/* Summary Box */}
      {summaryText && (
        <div style={{ background: '#0f294a', color: '#fff', borderRadius: 10, padding: '12px 20px', marginBottom: 16, fontSize: 14, fontWeight: 600 }}>
          {summaryText}
        </div>
      )}

      {/* Report Results */}
      {!generated && !loading && (
        <div style={{ background: '#fff', borderRadius: 10, padding: 48, textAlign: 'center', boxShadow: '0 1px 6px rgba(0,0,0,0.08)' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
          <div style={{ color: '#666', fontSize: 16 }}>Select a report type and click "Generate Report"</div>
        </div>
      )}
      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={generate} />}
      {generated && !loading && rows.length === 0 && <EmptyState message="No data found for the selected period" />}
      {generated && !loading && rows.length > 0 && (
        <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 6px rgba(0,0,0,0.08)' }}>
          <h6 style={{ color: '#0f294a', marginBottom: 16 }}>{reportLabel} — {month}</h6>
          <DataTable columns={cols} data={rows} rowKey={(r, i) => i} pageSize={20} />
        </div>
      )}
    </div>
  );
}
