import { useCallback, useEffect, useState } from 'react';
import { Fuel, Plus, Trash2, Wrench } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { FormField, TextInput, SelectInput, TextAreaInput } from '../components/common/FormField';
import { useToast } from '../context/ToastContext';
import { fuelAPI, maintenanceAPI, vehiclesAPI } from '../services/api';

const EMPTY_FUEL = { date: new Date().toISOString().slice(0, 10), vehicle: '', fuelType: 'Diesel', kmSinceLastFill: '', quantity: '', unitRate: '', notes: '' };
const EMPTY_MAINT = { serviceDate: new Date().toISOString().slice(0, 10), vehicle: '', serviceType: '', description: '', cost: '', nextServiceDate: '', vendor: '' };

function FuelMaintenancePage() {
  const { toast } = useToast();
  const [fuelLogs, setFuelLogs] = useState([]);
  const [maintLogs, setMaintLogs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('fuel');
  const [fuelModal, setFuelModal] = useState(false);
  const [maintModal, setMaintModal] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  const [fuelForm, setFuelForm] = useState(EMPTY_FUEL);
  const [maintForm, setMaintForm] = useState(EMPTY_MAINT);
  const [saving, setSaving] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [fRes, mRes, vRes] = await Promise.all([fuelAPI.getAll(), maintenanceAPI.getAll(), vehiclesAPI.getAll()]);
      setFuelLogs(fRes.data || []); setMaintLogs(mRes.data || []); setVehicles(vRes.data || []);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const setF = (k) => (e) => setFuelForm((p) => ({ ...p, [k]: e.target.value }));
  const setM = (k) => (e) => setMaintForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSaveFuel = async (ev) => {
    ev.preventDefault();
    if (!fuelForm.vehicle || !fuelForm.quantity || !fuelForm.unitRate) { toast.error('Vehicle, quantity, and rate required'); return; }
    setSaving(true);
    try {
      await fuelAPI.create({ ...fuelForm, kmSinceLastFill: Number(fuelForm.kmSinceLastFill) || 0, quantity: Number(fuelForm.quantity), unitRate: Number(fuelForm.unitRate) });
      toast.success('Fuel fill logged'); setFuelModal(false); fetchAll();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleSaveMaint = async (ev) => {
    ev.preventDefault();
    if (!maintForm.vehicle || !maintForm.serviceType.trim() || !maintForm.cost) { toast.error('Vehicle, service type, and cost required'); return; }
    setSaving(true);
    try {
      await maintenanceAPI.create({ ...maintForm, cost: Number(maintForm.cost), nextServiceDate: maintForm.nextServiceDate || undefined });
      toast.success('Service log added'); setMaintModal(false); fetchAll();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      if (delTarget.type === 'fuel') { await fuelAPI.remove(delTarget.id); toast.success('Fuel log deleted'); }
      else { await maintenanceAPI.remove(delTarget.id); toast.success('Maintenance log deleted'); }
      setConfirmOpen(false); fetchAll();
    } catch (err) { toast.error(err.message); }
  };

  const fuelColumns = [
    { header: 'Date', render: (r) => new Date(r.date).toLocaleDateString('en-IN'), key: 'd' },
    { header: 'Vehicle', render: (r) => r.vehicle?.vehicleNumber || '-', key: 'v', sortable: true },
    { header: 'Fuel Type', accessor: 'fuelType' },
    { header: 'km Since Fill', accessor: 'kmSinceLastFill' },
    { header: 'Qty (L/kg)', render: (r) => r.quantity, key: 'q' },
    { header: 'Rate', render: (r) => `₹${r.unitRate}`, key: 'rt' },
    { header: 'Total', render: (r) => `₹${r.totalAmount?.toLocaleString('en-IN')}`, key: 't' },
    { header: 'Mileage', render: (r) => r.calculatedMileage > 0 ? `${r.calculatedMileage} km/unit` : '-', key: 'm' },
    { header: 'Actions', key: 'actions', searchable: false, render: (r) => <button className="btn btn-danger btn-sm" onClick={() => { setDelTarget({ type: 'fuel', id: r._id }); setConfirmOpen(true); }}><Trash2 size={13} /></button> },
  ];

  const maintColumns = [
    { header: 'Date', render: (r) => new Date(r.serviceDate).toLocaleDateString('en-IN'), key: 'd' },
    { header: 'Vehicle', render: (r) => r.vehicle?.vehicleNumber || '-', key: 'v', sortable: true },
    { header: 'Service Type', accessor: 'serviceType', sortable: true },
    { header: 'Description', accessor: 'description' },
    { header: 'Cost', render: (r) => `₹${r.cost?.toLocaleString('en-IN')}`, key: 'c' },
    { header: 'Next Service', render: (r) => r.nextServiceDate ? new Date(r.nextServiceDate).toLocaleDateString('en-IN') : '-', key: 'ns' },
    { header: 'Vendor', accessor: 'vendor' },
    { header: 'Actions', key: 'actions', searchable: false, render: (r) => <div style={{ display: 'flex', gap: 6 }}>{r.billDocument && <a href={r.billDocument} download={r.billFileName || 'bill'} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">View Bill</a>}<button className="btn btn-danger btn-sm" onClick={() => { setDelTarget({ type: 'maint', id: r._id }); setConfirmOpen(true); }}><Trash2 size={13} /></button></div> },
  ];

  return (
    <>
      <PageHeader title="Diesel, CNG & Maintenance Log" subtitle={`${fuelLogs.length} fuel fills · ${maintLogs.length} service records`}
        actions={<><button className="btn btn-outline" onClick={() => { setMaintForm(EMPTY_MAINT); setMaintModal(true); }}><Wrench size={15} /> Add Service</button><button className="btn btn-primary" onClick={() => { setFuelForm(EMPTY_FUEL); setFuelModal(true); }}><Fuel size={15} /> Log Fuel Fill</button></>} />
      <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
        <button className={`btn ${tab === 'fuel' ? 'btn-navy' : 'btn-outline'}`} onClick={() => setTab('fuel')}><Fuel size={15} /> Fuel Log ({fuelLogs.length})</button>
        <button className={`btn ${tab === 'maint' ? 'btn-navy' : 'btn-outline'}`} onClick={() => setTab('maint')}><Wrench size={15} /> Service Log ({maintLogs.length})</button>
      </div>
      {tab === 'fuel' ? (
        <DataTable columns={fuelColumns} data={fuelLogs} rowKey="_id" loading={loading} error={error} onRetry={fetchAll} searchPlaceholder="Search fuel logs..." emptyTitle="No fuel logs yet" emptyDescription="Start logging fuel fills." />
      ) : (
        <DataTable columns={maintColumns} data={maintLogs} rowKey="_id" loading={loading} error={error} onRetry={fetchAll} searchPlaceholder="Search service logs..." emptyTitle="No service logs yet" emptyDescription="Log vehicle maintenance and repairs here." />
      )}
      <Modal isOpen={fuelModal} onClose={() => setFuelModal(false)} title="Log Fuel Fill" size="md"
        footer={<><button className="btn btn-outline" onClick={() => setFuelModal(false)}>Cancel</button><button className="btn btn-primary" type="submit" form="fuel-form" disabled={saving}>{saving ? 'Saving...' : 'Save Fuel Log'}</button></>}>
        <form id="fuel-form" onSubmit={handleSaveFuel} className="form-grid">
          <FormField label="Date" required><TextInput type="date" value={fuelForm.date} onChange={setF('date')} /></FormField>
          <FormField label="Vehicle" required><SelectInput value={fuelForm.vehicle} onChange={setF('vehicle')} placeholder="-- Select Vehicle --" options={vehicles.map((v) => ({ value: v._id, label: `${v.vehicleNumber} (${v.vehicleType})` }))} /></FormField>
          <FormField label="Fuel Type"><SelectInput value={fuelForm.fuelType} onChange={setF('fuelType')} options={[{ value: 'Diesel', label: 'Diesel' }, { value: 'CNG', label: 'CNG' }, { value: 'Petrol', label: 'Petrol' }]} /></FormField>
          <FormField label="Quantity (Litres / kg)" required><TextInput type="number" min="0.1" step="0.1" value={fuelForm.quantity} onChange={setF('quantity')} /></FormField>
          <FormField label="Rate per Unit (₹)" required><TextInput type="number" min="0" step="0.01" value={fuelForm.unitRate} onChange={setF('unitRate')} /></FormField>
          <FormField label="Notes" full><TextAreaInput value={fuelForm.notes} onChange={setF('notes')} rows={2} /></FormField>
        </form>
      </Modal>
      <Modal isOpen={maintModal} onClose={() => setMaintModal(false)} title="Log Service / Maintenance" size="md"
        footer={<><button className="btn btn-outline" onClick={() => setMaintModal(false)}>Cancel</button><button className="btn btn-primary" type="submit" form="maint-form" disabled={saving}>{saving ? 'Saving...' : 'Save Service Log'}</button></>}>
        <form id="maint-form" onSubmit={handleSaveMaint} className="form-grid">
          <FormField label="Service Date" required><TextInput type="date" value={maintForm.serviceDate} onChange={setM('serviceDate')} /></FormField>
          <FormField label="Vehicle" required><SelectInput value={maintForm.vehicle} onChange={setM('vehicle')} placeholder="-- Select Vehicle --" options={vehicles.map((v) => ({ value: v._id, label: `${v.vehicleNumber} (${v.vehicleType})` }))} /></FormField>
          <FormField label="Service Type" required><TextInput value={maintForm.serviceType} onChange={setM('serviceType')} placeholder="e.g. Oil Change, Tyre Replacement" /></FormField>
          <FormField label="Cost (₹)" required><TextInput type="number" min="0" value={maintForm.cost} onChange={setM('cost')} /></FormField>
          <FormField label="Next Service Date"><TextInput type="date" value={maintForm.nextServiceDate} onChange={setM('nextServiceDate')} /></FormField>
          <FormField label="Vendor / Garage"><TextInput value={maintForm.vendor} onChange={setM('vendor')} placeholder="e.g. City Motors" /></FormField>
          <FormField label="Description" full><TextAreaInput value={maintForm.description} onChange={setM('description')} rows={2} placeholder="Details of work done..." /></FormField>
          <FormField label="Bill / Document (Optional)" full>
            <input
              type="file"
              accept="image/*,.pdf"
              className="form-control"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return setMaintForm((p) => ({ ...p, billDocument: '', billFileName: '' }));
                if (file.size > 2 * 1024 * 1024) {
                  toast.error('File size must be under 2 MB');
                  e.target.value = '';
                  return;
                }
                const reader = new FileReader();
                reader.onload = () => setMaintForm((p) => ({ ...p, billDocument: reader.result, billFileName: file.name }));
                reader.readAsDataURL(file);
              }}
            />
          </FormField>
        </form>
      </Modal>
      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete} title="Delete Log Entry" message="Delete this log entry? This cannot be undone." />
    </>
  );
}

export default FuelMaintenancePage;
