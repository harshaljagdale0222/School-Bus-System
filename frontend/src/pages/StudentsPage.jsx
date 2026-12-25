import { useCallback, useEffect, useState } from 'react';
import { GraduationCap, Plus, Trash2, Pencil, Eye } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { FormField, TextInput, SelectInput } from '../components/common/FormField';
import { useToast } from '../context/ToastContext';
import { studentsAPI, routesAPI, stopsAPI, vehiclesAPI } from '../services/api';
import { exportToPDF } from '../utils/exportUtils';

const EMPTY = {
  name: '', parentName: '', contactNumber: '', address: '',
  classGrade: '', route: '', stop: '', distanceFromSchoolKm: '',
  monthlyFee: '', isSecondChild: false, status: 'Active',
};

function StudentsPage() {
  const { toast } = useToast();
  const [students, setStudents] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [stops, setStops] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [delTarget, setDelTarget] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errs, setErrs] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [sRes, rRes, stRes, vRes] = await Promise.all([
        studentsAPI.getAll(),
        routesAPI.getAll(),
        stopsAPI.getAll(),
        vehiclesAPI.getAll(),
      ]);
      setStudents(sRes.data || []);
      setRoutes(rRes.data || []);
      setStops(stRes.data || []);
      setVehicles(vRes.data || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openAdd = () => { setEditing(null); setForm(EMPTY); setErrs({}); setModalOpen(true); };
  const openEdit = (s) => {
    setEditing(s);
    setForm({
      name: s.name, parentName: s.parentName, contactNumber: s.contactNumber,
      address: s.address || '', classGrade: s.classGrade || '',
      route: s.route?._id || '', stop: s.stop?._id || '',
      distanceFromSchoolKm: s.distanceFromSchoolKm || '',
      monthlyFee: s.monthlyFee, isSecondChild: s.isSecondChild,
      status: s.status,
    });
    setErrs({}); setModalOpen(true);
  };
  const openView = (s) => { setViewing(s); setViewOpen(true); };
  const confirmDelete = (s) => { setDelTarget(s); setConfirmOpen(true); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Student name required';
    if (!form.parentName.trim()) e.parentName = 'Parent name required';
    if (!form.contactNumber.trim()) e.contactNumber = 'Contact number required';
    if (!form.address.trim()) e.address = 'Address required';
    if (!form.monthlyFee || Number(form.monthlyFee) < 0) e.monthlyFee = 'Monthly fee required';
    setErrs(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = { ...form, monthlyFee: Number(form.monthlyFee), distanceFromSchoolKm: Number(form.distanceFromSchoolKm) || 0 };
      if (editing) { await studentsAPI.update(editing._id, payload); toast.success('Student updated'); }
      else { await studentsAPI.create(payload); toast.success('Student added'); }
      setModalOpen(false);
      fetchAll();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await studentsAPI.remove(delTarget._id);
      toast.success('Student deleted');
      setConfirmOpen(false);
      fetchAll();
    } catch (err) { toast.error(err.message); }
  };

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const filteredStops = stops.filter((s) => !form.route || String(s.route?._id || s.route) === form.route);

  const columns = [
    { header: '#', render: (_, i) => i + 1, key: 'num', searchable: false },
    { header: 'Student ID', accessor: 'studentId', sortable: true },
    { header: 'Name', accessor: 'name', sortable: true },
    { header: 'Parent', accessor: 'parentName', sortable: true },
    { header: 'Contact', accessor: 'contactNumber' },
    { header: 'Route', render: (r) => r.route?.routeName || <span style={{ color: 'var(--color-text-muted)' }}>Unassigned</span>, key: 'route' },
    { header: 'Monthly Fee', render: (r) => `₹${r.monthlyFee?.toLocaleString('en-IN')}`, key: 'fee' },
    { header: '2nd Child', render: (r) => r.isSecondChild ? <span className="badge badge-royal">Yes</span> : '-', key: '2c' },
    { header: 'Status', render: (r) => <span className={`badge ${r.status === 'Active' ? 'badge-success' : 'badge-navy'}`}>{r.status}</span>, key: 'status' },
    {
      header: 'Actions', key: 'actions', searchable: false,
      render: (r) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="btn btn-outline btn-sm" onClick={() => openView(r)}><Eye size={13} /></button>
          <button className="btn btn-outline btn-sm" onClick={() => openEdit(r)}><Pencil size={13} /></button>
          <button className="btn btn-danger btn-sm" onClick={() => confirmDelete(r)}><Trash2 size={13} /></button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Student Management"
        subtitle={`${students.length} student records`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => {
                const cols = [
                  { label: 'ID', key: 'id' },
                  { label: 'Name', key: 'name' },
                  { label: 'Class', key: 'class' },
                  { label: 'Parent', key: 'parent' },
                  { label: 'Contact', key: 'contact' },
                  { label: 'Bus', key: 'bus' },
                  { label: 'Monthly Fee', key: 'fee' },
                  { label: 'Status', key: 'status' },
                ];
                const rows = students.map((s) => ({
                  id: s.studentId || '-',
                  name: s.name || '-',
                  class: s.classGrade || '-',
                  parent: s.parentName || '-',
                  contact: s.contactNumber || '-',
                  bus: s.vehicle?.vehicleNumber || vehicles.find((v) => v._id === s.vehicle)?.vehicleNumber || '-',
                  fee: `Rs. ${s.monthlyFee ?? 0}`,
                  status: s.status || '-',
                }));
                exportToPDF('Student Directory Report', cols, rows);
              }}
            >
              Export PDF
            </button>
            <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Student</button>
          </div>
        }
      />

      <DataTable
        columns={columns} data={students} rowKey="_id"
        loading={loading} error={error} onRetry={fetchAll}
        searchPlaceholder="Search by name, ID, parent..."
        filters={[
          { key: 'status', label: 'Status', options: [{ value: 'Active', label: 'Active' }, { value: 'Inactive', label: 'Inactive' }] },
        ]}
        emptyTitle="No students added yet"
        emptyDescription="Click 'Add Student' or load sample data from the Dashboard."
        emptyAction={<button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={14} /> Add First Student</button>}
      />

      {/* Add / Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Student' : 'Add New Student'} size="lg"
        footer={<>
          <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="btn btn-primary" form="student-form" type="submit" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Student'}</button>
        </>}>
        <form id="student-form" onSubmit={handleSave} className="form-grid">
          <FormField label="Student Name" required error={errs.name}><TextInput value={form.name} onChange={set('name')} placeholder="Full name" error={errs.name} /></FormField>
          <FormField label="Class / Grade"><TextInput value={form.classGrade} onChange={set('classGrade')} placeholder="e.g. 5th A" /></FormField>
          <FormField label="Parent / Guardian Name" required error={errs.parentName}><TextInput value={form.parentName} onChange={set('parentName')} placeholder="Parent full name" error={errs.parentName} /></FormField>
          <FormField label="Contact Number" required error={errs.contactNumber}><TextInput value={form.contactNumber} maxLength={10} onChange={(e) => setForm((p) => ({ ...p, contactNumber: e.target.value.replace(/\D/g, '').slice(0, 10) }))} placeholder="10-digit mobile" error={errs.contactNumber} /></FormField>
          <FormField label="Address" required error={errs.address} full><TextInput value={form.address} onChange={set('address')} placeholder="Residential address" error={errs.address} /></FormField>
          <FormField label="Monthly Fee (₹)" required error={errs.monthlyFee}><TextInput type="number" min="0" value={form.monthlyFee} onChange={set('monthlyFee')} placeholder="e.g. 1200" error={errs.monthlyFee} /></FormField>
          <FormField label="Assigned Bus / Vehicle">
            <SelectInput value={form.vehicle || ''} onChange={set('vehicle')} placeholder="-- Select Bus / Vehicle --"
              options={vehicles.map((v) => ({ value: v._id, label: `${v.vehicleNumber} (${v.vehicleType})` }))} />
          </FormField>
          <FormField label="Status">
            <SelectInput value={form.status} onChange={set('status')} options={[{ value: 'Active', label: 'Active' }, { value: 'Inactive', label: 'Inactive' }]} />
          </FormField>
          <FormField label=" " full>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.875rem', fontWeight: 500 }}>
              <input type="checkbox" checked={form.isSecondChild} onChange={set('isSecondChild')} style={{ width: 16, height: 16 }} />
              Second child from same family (discount applies)
            </label>
          </FormField>
        </form>
      </Modal>

      {/* View Profile */}
      <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Student Profile" size="md"
        footer={<><button className="btn btn-outline btn-sm" onClick={() => { setViewOpen(false); openEdit(viewing); }}><Pencil size={13} /> Edit</button><button className="btn btn-outline" onClick={() => setViewOpen(false)}>Close</button></>}>
        {viewing && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 20px', fontSize: '0.875rem' }}>
            {[
              ['Student ID', viewing.studentId], ['Name', viewing.name], ['Parent', viewing.parentName],
              ['Contact', viewing.contactNumber], ['Class', viewing.classGrade || '-'], ['Address', viewing.address],
              ['Route', viewing.route?.routeName || 'Unassigned'], ['Stop', viewing.stop?.stopName || 'Unassigned'],
              ['Distance', `${viewing.distanceFromSchoolKm || 0} km`], ['Monthly Fee', `₹${viewing.monthlyFee?.toLocaleString('en-IN')}`],
              ['Second Child', viewing.isSecondChild ? 'Yes' : 'No'], ['Status', viewing.status],
              ['Admission Date', new Date(viewing.admissionDate || viewing.createdAt).toLocaleDateString('en-IN')],
            ].map(([k, v]) => (
              <div key={k}><div style={{ color: 'var(--color-text-muted)', fontSize: '0.76rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>{k}</div><div style={{ fontWeight: 500, marginTop: 2 }}>{v}</div></div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete}
        title="Delete Student" message={`Are you sure you want to delete student "${delTarget?.name}"? Their fee payment history will be preserved.`} />
    </>
  );
}

export default StudentsPage;
