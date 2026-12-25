import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { FormField, TextInput, SelectInput } from '../components/common/FormField';
import { useToast } from '../context/ToastContext';
import { staffAPI, vehiclesAPI } from '../services/api';
import { exportToExcel, exportToPDF } from '../utils/exportUtils';

const EMPTY = { name: '', role: 'Driver', contactNumber: '', address: '', licenseNumber: '', assignedVehicle: '', payType: 'Monthly', monthlySalary: '', advanceTaken: '', advanceDate: '', dailyWage: '', overtimeRatePerHour: 100, extraTripRate: 150, status: 'Active' };

function StaffPage() {
  const { toast } = useToast();
  const [staff, setStaff] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delTarget, setDelTarget] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [advStaff, setAdvStaff] = useState(null);
  const [advForm, setAdvForm] = useState({ amount: '', date: new Date().toISOString().slice(0, 10), mode: 'Cash' });

  const fetchAll = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [sRes, vRes] = await Promise.all([staffAPI.getAll(), vehiclesAPI.getAll()]);
      setStaff(sRes.data || []); setVehicles(vRes.data || []);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSave = async (ev) => {
    ev.preventDefault();
    if (!form.name.trim() || !form.contactNumber.trim()) { toast.error('Name and contact are required'); return; }
    setSaving(true);
    try {
      const payload = { ...form, monthlySalary: Number(form.monthlySalary) || 0, advanceTaken: Number(form.advanceTaken) || 0, advanceDate: form.advanceDate || '', dailyWage: Number(form.dailyWage) || 0, overtimeRatePerHour: Number(form.overtimeRatePerHour) || 0, extraTripRate: Number(form.extraTripRate) || 0, assignedVehicle: form.assignedVehicle || null };
      if (editing) { await staffAPI.update(editing._id, payload); toast.success('Staff updated'); }
      else { await staffAPI.create(payload); toast.success('Staff member added'); }
      setModalOpen(false); fetchAll();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await staffAPI.remove(delTarget._id); toast.success('Staff member deleted'); setConfirmOpen(false); fetchAll(); }
    catch (err) { toast.error(err.message); }
  };

  const openEdit = (s) => {
    setEditing(s);
    setForm({ name: s.name, role: s.role, contactNumber: s.contactNumber, address: s.address || '', licenseNumber: s.licenseNumber || '', assignedVehicle: s.assignedVehicle?._id || '', payType: s.payType, monthlySalary: s.monthlySalary, advanceTaken: s.advanceTaken || '', advanceDate: s.advanceDate || '', dailyWage: s.dailyWage || '', overtimeRatePerHour: s.overtimeRatePerHour, extraTripRate: s.extraTripRate, status: s.status });
    setModalOpen(true);
  };

  const columns = [
    { header: 'Staff ID', accessor: 'staffId', sortable: true },
    { header: 'Name', accessor: 'name', sortable: true },
    { header: 'Role', render: (r) => <span className={`badge ${r.role === 'Driver' ? 'badge-royal' : 'badge-navy'}`}>{r.role}</span>, key: 'role' },
    { header: 'Contact', accessor: 'contactNumber' },
    { header: 'Vehicle', render: (r) => r.assignedVehicle?.vehicleNumber || '-', key: 'v' },
    { header: 'Monthly Salary', render: (r) => `₹${(r.monthlySalary || 0).toLocaleString('en-IN')}`, key: 'sal' },
    { header: 'Advance', render: (r) => r.advanceTaken ? `₹${r.advanceTaken.toLocaleString('en-IN')}${r.advanceDate ? ` (${r.advanceDate})` : ''}` : '₹0', key: 'adv' },
    { header: 'Remaining', render: (r) => {
      const diff = (r.monthlySalary || 0) - (r.advanceTaken || 0);
      return diff < 0
        ? <strong style={{ color: '#dc2626' }}>Extra: ₹{Math.abs(diff).toLocaleString('en-IN')}</strong>
        : <strong style={{ color: '#15803d' }}>₹{diff.toLocaleString('en-IN')}</strong>;
    }, key: 'rem' },
    { header: 'Pay Type', accessor: 'payType' },
    { header: 'Status', render: (r) => <span className={`badge ${r.status === 'Active' ? 'badge-success' : 'badge-navy'}`}>{r.status}</span>, key: 'status' },
    { header: 'Actions', key: 'actions', searchable: false, render: (r) => <div style={{ display: 'flex', gap: 6 }}><button className="btn btn-sm" style={{ background: '#16a34a', color: '#fff', border: 'none' }} onClick={() => { setAdvStaff(r); setAdvForm({ amount: '', date: new Date().toISOString().slice(0, 10) }); }}>+ Advance</button><button className="btn btn-outline btn-sm" onClick={() => openEdit(r)}><Pencil size={13} /></button><button className="btn btn-danger btn-sm" onClick={() => { setDelTarget(r); setConfirmOpen(true); }}><Trash2 size={13} /></button></div> },
  ];

  return (
    <>
      <PageHeader title="Driver & Attendant Management" subtitle={`${staff.length} staff members`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => {
                const pdfCols = [
                  { label: 'ID', key: 'id' },
                  { label: 'Name', key: 'name' },
                  { label: 'Role', key: 'role' },
                  { label: 'Contact', key: 'contact' },
                  { label: 'Vehicle', key: 'vehicle' },
                  { label: 'Salary', key: 'salary' },
                  { label: 'Advance', key: 'advance' },
                  { label: 'Remaining', key: 'remaining' },
                ];
                const pdfRows = staff.map((s) => ({
                  id: s.staffId || '-',
                  name: s.name || '-',
                  role: s.role || '-',
                  contact: s.contactNumber || '-',
                  vehicle: s.assignedVehicle?.vehicleNumber || '-',
                  salary: `Rs. ${s.monthlySalary || 0}`,
                  advance: `Rs. ${s.advanceTaken || 0}`,
                  remaining: (() => {
                    const diff = (s.monthlySalary || 0) - (s.advanceTaken || 0);
                    return diff < 0 ? `Extra Taken: Rs. ${Math.abs(diff)}` : `Rs. ${diff}`;
                  })(),
                }));
                exportToPDF('Driver & Staff Salary Report', pdfCols, pdfRows);
              }}
            >
              Export PDF
            </button>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => {
                const rows = staff.map((s) => ({
                  'Staff ID': s.staffId || '-',
                  Name: s.name || '-',
                  Role: s.role || '-',
                  Contact: s.contactNumber || '-',
                  Vehicle: s.assignedVehicle?.vehicleNumber || '-',
                  'Monthly Salary': s.monthlySalary || 0,
                  'Total Advance': s.advanceTaken || 0,
                  'Remaining Salary': (() => {
                    const diff = (s.monthlySalary || 0) - (s.advanceTaken || 0);
                    return diff < 0 ? `Extra Taken: ${Math.abs(diff)}` : diff;
                  })(),
                  'Advance Ledger': (s.advanceHistory || []).map((h) => `${h.date}: ₹${h.amount} (${h.mode || 'Cash'})`).join(' | ') || '-',
                }));
                exportToExcel('staff_salary_ledger', rows);
              }}
            >
              Export Excel
            </button>
            <button className="btn btn-primary" onClick={() => { setEditing(null); setForm(EMPTY); setModalOpen(true); }}><Plus size={16} /> Add Staff</button>
          </div>
        } />
      <DataTable columns={columns} data={staff} rowKey="_id" loading={loading} error={error} onRetry={fetchAll}
        searchPlaceholder="Search by name, role..."
        filters={[{ key: 'role', label: 'Role', options: [{ value: 'Driver', label: 'Driver' }, { value: 'Attendant', label: 'Attendant' }] }, { key: 'status', label: 'Status', options: [{ value: 'Active', label: 'Active' }, { value: 'Inactive', label: 'Inactive' }] }]}
        emptyTitle="No staff added" emptyDescription="Add drivers and attendants." />
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Staff Member' : 'Add Staff Member'} size="lg"
        footer={<><button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button><button className="btn btn-primary" type="submit" form="staff-form" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Staff'}</button></>}>
        <form id="staff-form" onSubmit={handleSave} className="form-grid">
          <FormField label="Full Name" required><TextInput value={form.name} onChange={set('name')} placeholder="Staff full name" /></FormField>
          <FormField label="Role"><SelectInput value={form.role} onChange={set('role')} options={[{ value: 'Driver', label: 'Driver' }, { value: 'Attendant', label: 'Attendant' }]} /></FormField>
          <FormField label="Contact Number" required><TextInput value={form.contactNumber} onChange={set('contactNumber')} placeholder="10-digit mobile" /></FormField>
          <FormField label="Assigned Vehicle"><SelectInput value={form.assignedVehicle} onChange={set('assignedVehicle')} placeholder="-- No Vehicle --" options={vehicles.map((v) => ({ value: v._id, label: `${v.vehicleNumber} (${v.vehicleType})` }))} /></FormField>
          <FormField label="Pay Type"><SelectInput value={form.payType} onChange={set('payType')} options={[{ value: 'Monthly', label: 'Monthly Salary' }, { value: 'Daily', label: 'Daily Wage' }]} /></FormField>
          <FormField label="Monthly Salary (₹)"><TextInput type="number" min="0" value={form.monthlySalary} onChange={set('monthlySalary')} placeholder="e.g. 18000" /></FormField>
          <FormField label="Address" full><TextInput value={form.address} onChange={set('address')} placeholder="Residential address" /></FormField>
          <FormField label="Status"><SelectInput value={form.status} onChange={set('status')} options={[{ value: 'Active', label: 'Active' }, { value: 'Inactive', label: 'Inactive' }]} /></FormField>
        </form>
      </Modal>
      <Modal isOpen={!!advStaff} onClose={() => setAdvStaff(null)} title={`Daily Advance — ${advStaff?.name || ''}`} size="md">
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: 110 }}>
            <label className="form-label">Amount (₹) *</label>
            <input type="number" className="form-control" placeholder="e.g. 500" value={advForm.amount} onChange={e => setAdvForm({ ...advForm, amount: e.target.value })} />
          </div>
          <div style={{ flex: 1, minWidth: 130 }}>
            <label className="form-label">Date *</label>
            <input type="date" className="form-control" value={advForm.date} onChange={e => setAdvForm({ ...advForm, date: e.target.value })} />
          </div>
          <div style={{ flex: 1, minWidth: 110 }}>
            <label className="form-label">Mode *</label>
            <select className="form-control" value={advForm.mode} onChange={e => setAdvForm({ ...advForm, mode: e.target.value })}>
              <option value="Cash">Cash</option>
              <option value="Online">Online</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={saving}
            onClick={async () => {
              const amt = Number(advForm.amount);
              if (!amt || amt <= 0) return toast.error('Enter valid advance amount');
              if (!advForm.date) return toast.error('Select date');
              setSaving(true);
              try {
                const nextHist = [...(advStaff.advanceHistory || []), { amount: amt, date: advForm.date, mode: advForm.mode || 'Cash' }];
                const totalAdv = nextHist.reduce((s, x) => s + Number(x.amount || 0), 0);
                const res = await staffAPI.update(advStaff._id, {
                  advanceHistory: nextHist,
                  advanceTaken: totalAdv,
                  advanceDate: advForm.date,
                });
                toast.success(`Added ₹${amt} advance`);
                setAdvStaff(res.data || { ...advStaff, advanceHistory: nextHist, advanceTaken: totalAdv, advanceDate: advForm.date });
                setAdvForm({ amount: '', date: new Date().toISOString().slice(0, 10), mode: 'Cash' });
                fetchAll();
              } catch (err) {
                toast.error(err.message);
              } finally {
                setSaving(false);
              }
            }}
          >
            {saving ? 'Saving...' : '+ Add'}
          </button>
        </div>

        <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, marginBottom: 12, display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
          <span>Total Advance: <strong>₹{(advStaff?.advanceTaken || 0).toLocaleString('en-IN')}</strong></span>
          <span>Remaining Salary: {(() => {
            const diff = (advStaff?.monthlySalary || 0) - (advStaff?.advanceTaken || 0);
            return diff < 0
              ? <strong style={{ color: '#dc2626' }}>Extra Taken: ₹{Math.abs(diff).toLocaleString('en-IN')}</strong>
              : <strong style={{ color: '#15803d' }}>₹{diff.toLocaleString('en-IN')}</strong>;
          })()}</span>
        </div>

        {(advStaff?.advanceHistory || []).length === 0 ? (
          <p style={{ color: '#64748b', fontSize: '0.85rem', textAlign: 'center', margin: '12px 0' }}>No daily advance entries yet.</p>
        ) : (
          <table className="table table-sm table-bordered">
            <thead><tr><th>Date</th><th>Amount</th><th>Mode</th><th></th></tr></thead>
            <tbody>
              {(advStaff?.advanceHistory || []).map((entry, idx) => (
                <tr key={idx}>
                  <td>{entry.date}</td>
                  <td>₹{Number(entry.amount || 0).toLocaleString('en-IN')}</td>
                  <td>{entry.mode || 'Cash'}</td>
                  <td style={{ width: 40, textAlign: 'center' }}>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={async () => {
                        const nextHist = (advStaff.advanceHistory || []).filter((_, i) => i !== idx);
                        const totalAdv = nextHist.reduce((s, x) => s + Number(x.amount || 0), 0);
                        const lastDate = nextHist.length ? nextHist[nextHist.length - 1].date : '';
                        const res = await staffAPI.update(advStaff._id, {
                          advanceHistory: nextHist,
                          advanceTaken: totalAdv,
                          advanceDate: lastDate,
                        });
                        setAdvStaff(res.data || { ...advStaff, advanceHistory: nextHist, advanceTaken: totalAdv, advanceDate: lastDate });
                        fetchAll();
                      }}
                    >✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Modal>
      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete} title="Delete Staff" message={`Delete staff member "${delTarget?.name}"?`} />
    </>
  );
}

export default StaffPage;
