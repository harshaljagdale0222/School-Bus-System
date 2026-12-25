import React, { useEffect, useState, useCallback } from 'react';
import { feesAPI, studentsAPI, settingsAPI, vehiclesAPI } from '../services/api';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { LoadingState, ErrorState, EmptyState } from '../components/common/StateFeedback';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { exportToPDF, exportToExcel, INR } from '../utils/exportUtils';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; };
const paymentModes = ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Online'];

const statusBadge = (status) => {
  const map = { Paid: '#15803d', Partial: '#d97706', Unpaid: '#dc2626', Waived: '#6b7280' };
  return <span style={{ background: map[status] || '#6b7280', color: '#fff', borderRadius: 20, padding: '2px 10px', fontSize: 12 }}>{status}</span>;
};

export default function FeesPage() {
  const { addToast: showToast } = useToast();
  const { user } = useAuth();
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feeMonth, setFeeMonth] = useState(thisMonth());
  const [showAdd, setShowAdd] = useState(false);
  const [showHistory, setShowHistory] = useState(null);
  const [history, setHistory] = useState([]);
  const [histLoading, setHistLoading] = useState(false);
  const [delId, setDelId] = useState(null);

  const initForm = { studentId: '', feeMonth: thisMonth(), amountPaid: '', lateFee: '', additionalCharges: '', discount: '', paymentMode: 'Cash', notes: '' };
  const [form, setForm] = useState(initForm);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [fRes, sRes, stRes, vRes] = await Promise.all([
        feesAPI.getAll({ feeMonth }),
        studentsAPI.getAll(),
        settingsAPI.get(),
        vehiclesAPI.getAll(),
      ]);
      setFees(Array.isArray(fRes.data) ? fRes.data : fRes.data?.payments || fRes.data?.data || []);
      setStudents(Array.isArray(sRes.data) ? sRes.data : sRes.data?.data || []);
      setSettings(stRes.data?.data || stRes.data || {});
      setVehicles(Array.isArray(vRes.data) ? vRes.data : vRes.data?.data || []);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [feeMonth]);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!form.studentId) return showToast('Select a student', 'error');
    if (!form.feeMonth) return showToast('Select a fee month', 'error');
    if (form.amountPaid === '' || Number(form.amountPaid) <= 0) return showToast('Enter a valid amount paid', 'error');
    if (!form.paymentMode) return showToast('Select a payment mode', 'error');
    setSaving(true);
    try {
      await feesAPI.create({
        ...form,
        student: form.studentId,
        amountPaid: Number(form.amountPaid) || 0,
        lateFee: Number(form.lateFee) || 0,
        additionalCharges: Number(form.additionalCharges) || 0,
        discount: Number(form.discount) || 0,
      });
      showToast('Payment recorded', 'success');
      setShowAdd(false); setForm(initForm); load();
    } catch (e) { showToast(e.response?.data?.message || 'Error', 'error'); }
    finally { setSaving(false); }
  };

  const loadHistory = async (studentId) => {
    setHistLoading(true);
    try {
      const r = await feesAPI.getAll({ studentId, limit: 50 });
      setHistory(Array.isArray(r.data) ? r.data : r.data?.payments || r.data?.data || []);
    } catch {}
    finally { setHistLoading(false); }
  };

  const del = async () => {
    try {
      await feesAPI.delete(delId);
      showToast('Deleted', 'success'); setDelId(null); load();
    } catch (e) { showToast('Error deleting', 'error'); }
  };

  const summary = { total: 0, collected: 0, pending: 0, partial: 0, paid: 0, unpaid: 0 };
  fees.forEach(f => {
    const base = f.netFeeDue ?? f.baseFee ?? 0;
    const paidAmt = f.amountPaid || 0;
    const pendAmt = Math.max(0, f.pendingAmount ?? (base - paidAmt));
    const status = f.paymentStatus || (pendAmt <= 0 ? 'Paid' : paidAmt > 0 ? 'Partial' : 'Unpaid');
    summary.total++;
    summary.collected += paidAmt;
    summary.pending += pendAmt;
    if (status === 'Paid') summary.paid++;
    else if (status === 'Partial') summary.partial++;
    else summary.unpaid++;
  });

  const sendWhatsApp = (row) => {
    const rawPhone = String(row.student?.contactNumber || '').replace(/\D/g, '');
    if (!rawPhone) return showToast('Parent contact number not found', 'error');
    const phone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
    const base = row.netFeeDue ?? row.baseFee ?? 0;
    const paid = row.amountPaid ?? 0;
    const pending = row.pendingAmount ?? Math.max(0, base - paid);
    const amount = pending > 0 ? pending : base;
    const transportName = user?.schoolName || 'Sairaj Tours and Travels';
    const ownerName = user?.name || 'Transport Owner';
    const msg =
      `Hello, this is a fee reminder from *${transportName}* (Owner: ${ownerName}).\n\n` +
      `Student: *${row.student?.name || '-'}*\n` +
      `Fee Month: *${row.feeMonth || '-'}*\n` +
      `Amount Due: *₹${amount}*\n\n` +
      `Please pay the bus fee at the earliest. Thank you!`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const cols = [
    { header: 'Student', key: 'student', render: (r) => r.student?.name || '-' },
    { header: 'Class', key: 'class', render: (r) => r.student?.class || r.student?.classGrade || '-' },
    { header: 'Fee Month', key: 'feeMonth', accessor: 'feeMonth' },
    { header: 'Base Fee', key: 'baseFee', render: (r) => INR(r.baseFee) },
    { header: 'Paid', key: 'amountPaid', render: (r) => INR(r.amountPaid) },
    { header: 'Pending', key: 'pendingAmount', render: (r) => {
      const base = r.netFeeDue ?? r.baseFee ?? 0;
      const paid = r.amountPaid ?? 0;
      const diff = base - paid;
      return diff < 0
        ? <strong style={{ color: '#15803d' }}>Extra Paid: {INR(Math.abs(diff))}</strong>
        : INR(r.pendingAmount ?? diff);
    }},
    { header: 'Status', key: 'paymentStatus', render: (r) => {
      const base = r.netFeeDue ?? r.baseFee ?? 0;
      const paid = r.amountPaid ?? 0;
      const pending = r.pendingAmount ?? Math.max(0, base - paid);
      const st = r.paymentStatus || (pending <= 0 ? 'Paid' : paid > 0 ? 'Partial' : 'Unpaid');
      return statusBadge(st);
    }},
    { header: 'Mode', key: 'paymentMode', accessor: 'paymentMode' },
    { header: 'Date', key: 'paymentDate', render: (r) => r.paymentDate ? new Date(r.paymentDate).toLocaleDateString('en-IN') : '-' },
    { header: 'Actions', key: '_id', render: (r) => (
      <div style={{ display: 'flex', gap: 6 }}>
        <button className="btn btn-sm btn-outline-primary" onClick={() => { setShowHistory(r.student); loadHistory(r.student?._id); }}>History</button>
        <button className="btn btn-sm" style={{ background: '#16a34a', color: '#fff', border: 'none' }} onClick={() => sendWhatsApp(r)}>WhatsApp</button>
        <button className="btn btn-sm btn-danger" onClick={() => setDelId(r._id)}>Delete</button>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Fee Management" subtitle="Kit 1 — Track monthly fee collections, pending payments and payment history" icon="💰"
        actions={
          <button className="btn btn-primary" onClick={() => { setShowAdd(true); setForm({ ...initForm, feeMonth }); }}>
            + Record Payment
          </button>
        }
      />

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Records', value: summary.total, color: '#0f294a' },
          { label: 'Collected', value: INR(summary.collected), color: '#15803d' },
          { label: 'Pending', value: INR(summary.pending), color: '#dc2626' },
          { label: 'Paid', value: summary.paid, color: '#15803d' },
          { label: 'Partial', value: summary.partial, color: '#d97706' },
          { label: 'Unpaid', value: summary.unpaid, color: '#dc2626' },
        ].map(c => (
          <div key={c.label} style={{ background: '#fff', borderRadius: 10, padding: '14px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', borderLeft: `4px solid ${c.color}` }}>
            <div style={{ fontSize: 11, color: '#666', textTransform: 'uppercase' }}>{c.label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Month Filter */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
        <label style={{ fontWeight: 600 }}>Fee Month:</label>
        <input type="month" className="form-control" style={{ width: 180 }} value={feeMonth} onChange={e => setFeeMonth(e.target.value)} />
        <button className="btn btn-outline-secondary btn-sm" onClick={() => {
          const exportCols = [
            { label: 'Student', key: 'Student' },
            { label: 'Class', key: 'Class' },
            { label: 'Fee Month', key: 'Fee Month' },
            { label: 'Base Fee', key: 'Base Fee' },
            { label: 'Paid', key: 'Paid' },
            { label: 'Pending', key: 'Pending' },
            { label: 'Status', key: 'Status' },
            { label: 'Mode', key: 'Mode' },
            { label: 'Date', key: 'Date' },
          ];
          const exportRows = fees.map((f) => {
            const base = f.netFeeDue ?? f.baseFee ?? 0;
            const paid = f.amountPaid ?? 0;
            const diff = base - paid;
            const pending = diff < 0 ? `Extra Paid: ${Math.abs(diff)}` : (f.pendingAmount ?? diff);
            const status = f.paymentStatus || (diff <= 0 ? 'Paid' : paid > 0 ? 'Partial' : 'Unpaid');
            return {
              Student: f.student?.name || '-',
              Class: f.student?.class || f.student?.classGrade || '-',
              'Fee Month': f.feeMonth || '-',
              'Base Fee': f.baseFee ?? 0,
              Paid: paid,
              Pending: pending,
              Status: status,
              Mode: f.paymentMode || '-',
              Date: f.paymentDate ? new Date(f.paymentDate).toLocaleDateString('en-IN') : '-',
            };
          });
          exportToPDF('Fee Collection Report', exportCols, exportRows);
        }}>Export PDF</button>
        <button className="btn btn-outline-success btn-sm" onClick={() => {
          const exportRows = fees.map((f) => {
            const base = f.netFeeDue ?? f.baseFee ?? 0;
            const paid = f.amountPaid ?? 0;
            const diff = base - paid;
            const pending = diff < 0 ? `Extra Paid: ${Math.abs(diff)}` : (f.pendingAmount ?? diff);
            const status = f.paymentStatus || (diff <= 0 ? 'Paid' : paid > 0 ? 'Partial' : 'Unpaid');
            return {
              Student: f.student?.name || '-',
              Class: f.student?.class || f.student?.classGrade || '-',
              'Fee Month': f.feeMonth || '-',
              'Base Fee': f.baseFee ?? 0,
              Paid: paid,
              Pending: pending,
              Status: status,
              Mode: f.paymentMode || '-',
              Date: f.paymentDate ? new Date(f.paymentDate).toLocaleDateString('en-IN') : '-',
            };
          });
          exportToExcel('fees', exportRows);
        }}>Export Excel</button>
      </div>

      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={load} /> : fees.length === 0 ? <EmptyState message="No fee records for this month" /> : (
        <DataTable columns={cols} data={fees} rowKey="_id" pageSize={15} />
      )}

      {/* Add Payment Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Record Fee Payment" size="md">
        <div className="row">
          <div className="col-md-6">
            <div className="form-group mb-3">
              <label className="form-label">Filter by Bus / Vehicle</label>
              <select className="form-control" value={selectedVehicle} onChange={e => { setSelectedVehicle(e.target.value); setForm({ ...form, studentId: '' }); }}>
                <option value="">— All Buses / Vehicles —</option>
                {vehicles.map(v => <option key={v._id} value={v._id}>{v.vehicleNumber} ({v.vehicleType})</option>)}
              </select>
            </div>
            <div className="form-group mb-3">
              <label className="form-label">Student *</label>
              <select className="form-control" value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })}>
                <option value="">— Select Student —</option>
                {students
                  .filter(s => !selectedVehicle || (s.vehicle?._id || s.vehicle) === selectedVehicle)
                  .map(s => <option key={s._id} value={s._id}>{s.studentId} — {s.name}</option>)}
              </select>
            </div>
            <div className="form-group mb-3">
              <label className="form-label">Fee Month *</label>
              <input type="month" className="form-control" value={form.feeMonth} onChange={e => setForm({ ...form, feeMonth: e.target.value })} />
            </div>
            <div className="form-group mb-3">
              <label className="form-label">Amount Paid (₹) *</label>
              <input type="number" className="form-control" value={form.amountPaid} onChange={e => setForm({ ...form, amountPaid: e.target.value })} />
            </div>
            <div className="form-group mb-3">
              <label className="form-label">Payment Mode *</label>
              <select className="form-control" value={form.paymentMode} onChange={e => setForm({ ...form, paymentMode: e.target.value })}>
                {paymentModes.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div className="col-md-6">
            <div className="form-group mb-3">
              <label className="form-label">Additional Charges (₹)</label>
              <input type="number" className="form-control" value={form.additionalCharges} onChange={e => setForm({ ...form, additionalCharges: e.target.value })} />
            </div>
            <div className="form-group mb-3">
              <label className="form-label">Discount (₹)</label>
              <input type="number" className="form-control" value={form.discount} onChange={e => setForm({ ...form, discount: e.target.value })} />
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Record Payment'}</button>
        </div>
      </Modal>

      {/* History Modal */}
      <Modal isOpen={!!showHistory} onClose={() => setShowHistory(null)} title={`Payment History — ${showHistory?.name || ''}`} size="lg">
        {histLoading ? <LoadingState /> : history.length === 0 ? <EmptyState message="No payment history" /> : (
          <div className="table-responsive">
            <table className="table table-sm table-striped">
              <thead><tr><th>Month</th><th>Base Fee</th><th>Paid</th><th>Pending</th><th>Late Fee</th><th>Status</th><th>Mode</th><th>Date</th></tr></thead>
              <tbody>
                {history.map(h => (
                  <tr key={h._id}>
                    <td>{h.feeMonth}</td>
                    <td>{INR(h.baseFee)}</td>
                    <td>{INR(h.amountPaid)}</td>
                    <td>{INR(h.pendingAmount)}</td>
                    <td>{INR(h.lateFee)}</td>
                    <td>{statusBadge(h.paymentStatus)}</td>
                    <td>{h.paymentMode}</td>
                    <td>{h.paymentDate ? new Date(h.paymentDate).toLocaleDateString('en-IN') : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!delId} message="Delete this payment record?" onConfirm={del} onCancel={() => setDelId(null)} />
    </div>
  );
}
