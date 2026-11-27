import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { FormField, TextInput, SelectInput, TextAreaInput } from '../components/common/FormField';
import { useToast } from '../context/ToastContext';
import { tripsAPI, routesAPI, vehiclesAPI } from '../services/api';

const EMPTY = { tripDate: new Date().toISOString().slice(0, 10), route: '', vehicle: '', tripType: 'Morning Pickup', startOdometer: '', endOdometer: '', childrenOnBoard: '', delayMinutes: '', notes: '' };

function TripsPage() {
  const { toast } = useToast();
  const [trips, setTrips] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [tRes, rRes, vRes] = await Promise.all([tripsAPI.getAll(), routesAPI.getAll(), vehiclesAPI.getAll()]);
      setTrips(tRes.data || []); setRoutes(rRes.data || []); setVehicles(vRes.data || []);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSave = async (ev) => {
    ev.preventDefault();
    if (!form.route || !form.vehicle || !form.startOdometer || !form.endOdometer) { toast.error('Route, vehicle, and odometer readings required'); return; }
    setSaving(true);
    try {
      const res = await tripsAPI.create({ ...form, startOdometer: Number(form.startOdometer), endOdometer: Number(form.endOdometer), childrenOnBoard: Number(form.childrenOnBoard) || 0, delayMinutes: Number(form.delayMinutes) || 0 });
      if (res.data?.odometerWarning) toast.warning(res.data.odometerWarning, 'Odometer Warning');
      else toast.success('Trip logged');
      setModalOpen(false); fetchAll();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await tripsAPI.remove(delTarget._id); toast.success('Trip deleted'); setConfirmOpen(false); fetchAll(); }
    catch (err) { toast.error(err.message); }
  };

  const totalKm = trips.reduce((s, t) => s + (t.totalKilometres || 0), 0);

  const columns = [
    { header: 'Date', render: (r) => new Date(r.tripDate).toLocaleDateString('en-IN'), key: 'd', sortable: true },
    { header: 'Route', render: (r) => r.route?.routeName || '-', key: 'rt' },
    { header: 'Vehicle', render: (r) => r.vehicle?.vehicleNumber || '-', key: 'v' },
    { header: 'Trip Type', accessor: 'tripType' },
    { header: 'Start km', accessor: 'startOdometer' },
    { header: 'End km', accessor: 'endOdometer' },
    { header: 'Total km', render: (r) => <strong>{r.totalKilometres} km</strong>, key: 'tkm' },
    { header: 'Students', accessor: 'childrenOnBoard' },
    { header: 'Delay', render: (r) => r.delayMinutes > 0 ? <span className="badge badge-warning">{r.delayMinutes} min</span> : '-', key: 'del' },
    { header: 'Actions', key: 'actions', searchable: false, render: (r) => <button className="btn btn-danger btn-sm" onClick={() => { setDelTarget(r); setConfirmOpen(true); }}><Trash2 size={13} /></button> },
  ];

  return (
    <>
      <PageHeader title="Route & Trip Log" subtitle={`${trips.length} trips · ${totalKm.toFixed(1)} km total`}
        actions={<button className="btn btn-primary" onClick={() => { setForm(EMPTY); setModalOpen(true); }}><Plus size={16} /> Log Trip</button>} />
      <DataTable columns={columns} data={trips} rowKey="_id" loading={loading} error={error} onRetry={fetchAll}
        searchPlaceholder="Search trips..." emptyTitle="No trips logged" emptyDescription="Log daily route trips with odometer readings." />
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Log Daily Trip" size="md"
        footer={<><button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button><button className="btn btn-primary" type="submit" form="trip-form" disabled={saving}>{saving ? 'Saving...' : 'Save Trip'}</button></>}>
        <form id="trip-form" onSubmit={handleSave} className="form-grid">
          <FormField label="Trip Date" required><TextInput type="date" value={form.tripDate} onChange={set('tripDate')} /></FormField>
          <FormField label="Trip Type"><SelectInput value={form.tripType} onChange={set('tripType')} options={[{ value: 'Morning Pickup', label: 'Morning Pickup' }, { value: 'Afternoon Drop', label: 'Afternoon Drop' }, { value: 'Extra Trip', label: 'Extra Trip' }]} /></FormField>
          <FormField label="Route" required><SelectInput value={form.route} onChange={set('route')} placeholder="-- Select Route --" options={routes.map((r) => ({ value: r._id, label: r.routeName }))} /></FormField>
          <FormField label="Vehicle" required><SelectInput value={form.vehicle} onChange={set('vehicle')} placeholder="-- Select Vehicle --" options={vehicles.map((v) => ({ value: v._id, label: `${v.vehicleNumber} (${v.vehicleType})` }))} /></FormField>
          <FormField label="Starting Odometer (km)" required hint="Reading before trip started"><TextInput type="number" min="0" value={form.startOdometer} onChange={set('startOdometer')} placeholder="e.g. 45200" /></FormField>
          <FormField label="Ending Odometer (km)" required hint="Reading after trip completed"><TextInput type="number" min="0" value={form.endOdometer} onChange={set('endOdometer')} placeholder="e.g. 45222" /></FormField>
          <FormField label="Children on Board"><TextInput type="number" min="0" value={form.childrenOnBoard} onChange={set('childrenOnBoard')} /></FormField>
          <FormField label="Delay (minutes)"><TextInput type="number" min="0" value={form.delayMinutes} onChange={set('delayMinutes')} /></FormField>
          <FormField label="Notes" full><TextAreaInput value={form.notes} onChange={set('notes')} rows={2} /></FormField>
        </form>
      </Modal>
      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete} title="Delete Trip" message="Delete this trip log entry?" />
    </>
  );
}

export default TripsPage;
