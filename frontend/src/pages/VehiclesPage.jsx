import { useCallback, useEffect, useState } from 'react';
import { Bus, Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { FormField, TextInput, SelectInput } from '../components/common/FormField';
import { useToast } from '../context/ToastContext';
import { vehiclesAPI } from '../services/api';

const EMPTY = {
  vehicleNumber: '', vehicleType: 'Bus', capacity: '', fuelType: 'Diesel',
  mileage: '', emiPerMonth: '', insurancePerYear: '', repairAndMaintenance: '',
  tyreCost: '', tyreLife: 24, papersMonthlyFee: '', status: 'Active',
};

function VehiclesPage() {
  const { toast } = useToast();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [delTarget, setDelTarget] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errs, setErrs] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true); setError('');
    try { const res = await vehiclesAPI.getAll(); setVehicles(res.data || []); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openAdd = () => { setEditing(null); setForm(EMPTY); setErrs({}); setModalOpen(true); };
  const openEdit = (v) => {
    setEditing(v);
    setForm({ vehicleNumber: v.vehicleNumber, vehicleType: v.vehicleType, capacity: v.capacity, fuelType: v.fuelType, mileage: v.mileage, emiPerMonth: v.emiPerMonth, insurancePerYear: v.insurancePerYear, repairAndMaintenance: v.repairAndMaintenance, tyreCost: v.tyreCost, tyreLife: v.tyreLife, papersMonthlyFee: v.papersMonthlyFee, status: v.status });
    setErrs({}); setModalOpen(true);
  };

  const validate = () => {
    const e = {};
    if (!form.vehicleNumber.trim()) e.vehicleNumber = 'Vehicle number required';
    if (!form.capacity || Number(form.capacity) < 1) e.capacity = 'Capacity required';
    if (!form.mileage || Number(form.mileage) <= 0) e.mileage = 'Mileage required (km per litre/kg)';
    setErrs(e); return Object.keys(e).length === 0;
  };

  const handleSave = async (ev) => {
    ev.preventDefault(); if (!validate()) return;
    setSaving(true);
    try {
      const payload = { ...form, capacity: Number(form.capacity), mileage: Number(form.mileage), emiPerMonth: Number(form.emiPerMonth) || 0, insurancePerYear: Number(form.insurancePerYear) || 0, repairAndMaintenance: Number(form.repairAndMaintenance) || 0, tyreCost: Number(form.tyreCost) || 0, tyreLife: Number(form.tyreLife) || 24, papersMonthlyFee: Number(form.papersMonthlyFee) || 0 };
      if (editing) { await vehiclesAPI.update(editing._id, payload); toast.success('Vehicle updated'); }
      else { await vehiclesAPI.create(payload); toast.success('Vehicle added'); }
      setModalOpen(false); fetchAll();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await vehiclesAPI.remove(delTarget._id); toast.success('Vehicle deleted'); setConfirmOpen(false); fetchAll(); }
    catch (err) { toast.error(err.message); }
  };

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const columns = [
    { header: 'Vehicle ID', accessor: 'vehicleId', sortable: true },
    { header: 'Reg. Number', accessor: 'vehicleNumber', sortable: true },
    { header: 'Type', accessor: 'vehicleType', sortable: true },
    { header: 'Capacity', accessor: 'capacity', sortable: true },
    { header: 'Fuel', accessor: 'fuelType' },
    { header: 'Mileage', render: (r) => `${r.mileage} km/unit`, key: 'mileage' },
    { header: 'Monthly EMI', render: (r) => `₹${(r.emiPerMonth || 0).toLocaleString('en-IN')}`, key: 'emi' },
    { header: 'Est. Monthly Cost', render: (r) => r.estimatedMonthlyCost ? `₹${r.estimatedMonthlyCost.toLocaleString('en-IN')}` : '-', key: 'est' },
    { header: 'Status', render: (r) => <span className={`badge ${r.status === 'Active' ? 'badge-success' : r.status === 'Maintenance' ? 'badge-warning' : 'badge-navy'}`}>{r.status}</span>, key: 'status' },
    {
      header: 'Actions', key: 'actions', searchable: false,
      render: (r) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="btn btn-outline btn-sm" onClick={() => openEdit(r)}><Pencil size={13} /></button>
          <button className="btn btn-danger btn-sm" onClick={() => { setDelTarget(r); setConfirmOpen(true); }}><Trash2 size={13} /></button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Vehicle Management" subtitle={`${vehicles.length} vehicles in fleet`}
        actions={<button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Vehicle</button>} />

      <DataTable columns={columns} data={vehicles} rowKey="_id" loading={loading} error={error} onRetry={fetchAll}
        searchPlaceholder="Search by number, type..."
        filters={[
          { key: 'vehicleType', label: 'Type', options: [{ value: 'Bus', label: 'Bus' }, { value: 'Van', label: 'Van' }] },
          { key: 'status', label: 'Status', options: [{ value: 'Active', label: 'Active' }, { value: 'Maintenance', label: 'Maintenance' }, { value: 'Inactive', label: 'Inactive' }] },
        ]}
        emptyTitle="No vehicles added" emptyDescription="Add your fleet of buses and vans."
        emptyAction={<button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={14} /> Add Vehicle</button>} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Vehicle' : 'Add Vehicle'} size="lg"
        footer={<><button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button><button className="btn btn-primary" type="submit" form="vehicle-form" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Vehicle'}</button></>}>
        <form id="vehicle-form" onSubmit={handleSave} className="form-grid">
          <FormField label="Registration Number" required error={errs.vehicleNumber}><TextInput value={form.vehicleNumber} onChange={set('vehicleNumber')} placeholder="e.g. MH12AB1234" error={errs.vehicleNumber} /></FormField>
          <FormField label="Vehicle Type"><SelectInput value={form.vehicleType} onChange={set('vehicleType')} options={[{ value: 'Bus', label: 'School Bus' }, { value: 'Van', label: 'School Van' }]} /></FormField>
          <FormField label="Seating Capacity" required error={errs.capacity}><TextInput type="number" min="1" value={form.capacity} onChange={set('capacity')} placeholder="e.g. 40" error={errs.capacity} /></FormField>
          <FormField label="Fuel Type"><SelectInput value={form.fuelType} onChange={set('fuelType')} options={[{ value: 'Diesel', label: 'Diesel' }, { value: 'CNG', label: 'CNG' }, { value: 'Petrol', label: 'Petrol' }]} /></FormField>
          <FormField label="Mileage (km per litre/kg)" required error={errs.mileage} hint="Actual average mileage of this vehicle"><TextInput type="number" min="0.1" step="0.1" value={form.mileage} onChange={set('mileage')} placeholder="e.g. 5.5" error={errs.mileage} /></FormField>
          <FormField label="Monthly EMI (₹)"><TextInput type="number" min="0" value={form.emiPerMonth} onChange={set('emiPerMonth')} placeholder="0 if fully paid" /></FormField>
          <FormField label="Annual Insurance (₹)"><TextInput type="number" min="0" value={form.insurancePerYear} onChange={set('insurancePerYear')} placeholder="e.g. 42000" /></FormField>
          <FormField label="Monthly Repair / Maintenance (₹)"><TextInput type="number" min="0" value={form.repairAndMaintenance} onChange={set('repairAndMaintenance')} placeholder="e.g. 4500" /></FormField>
          <FormField label="Tyre Replacement Cost (₹)"><TextInput type="number" min="0" value={form.tyreCost} onChange={set('tyreCost')} placeholder="e.g. 60000" /></FormField>
          <FormField label="Tyre Life (Months)"><TextInput type="number" min="1" value={form.tyreLife} onChange={set('tyreLife')} placeholder="e.g. 24" /></FormField>
          <FormField label="Papers / Yearly Fees Monthly Alloc. (₹)" hint="Road tax, permit, renewal etc. divided per month"><TextInput type="number" min="0" value={form.papersMonthlyFee} onChange={set('papersMonthlyFee')} placeholder="e.g. 2500" /></FormField>
          <FormField label="Status"><SelectInput value={form.status} onChange={set('status')} options={[{ value: 'Active', label: 'Active' }, { value: 'Maintenance', label: 'Under Maintenance' }, { value: 'Inactive', label: 'Inactive' }]} /></FormField>
        </form>
      </Modal>

      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete}
        title="Delete Vehicle" message={`Delete "${delTarget?.vehicleNumber}"? This cannot be undone.`} />
    </>
  );
}

export default VehiclesPage;
