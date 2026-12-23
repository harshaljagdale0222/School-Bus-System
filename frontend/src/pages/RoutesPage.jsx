import { useCallback, useEffect, useState } from 'react';
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { FormField, TextInput, SelectInput } from '../components/common/FormField';
import { useToast } from '../context/ToastContext';
import { routesAPI, stopsAPI, vehiclesAPI } from '../services/api';

const EMPTY_ROUTE = { routeName: '', vehicle: '', tripsPerDay: 2, oneWayDistanceKm: '', depotDistanceKm: '', depotTripsPerDay: 2, schoolDaysPerMonth: 24, status: 'Active' };
const EMPTY_STOP = { route: '', stopName: '', distanceFromSchoolKm: '', pickupTime: '', dropTime: '', sequenceOrder: 1, suggestedMonthlyFee: '' };

function RoutesPage() {
  const { toast } = useToast();
  const [routes, setRoutes] = useState([]);
  const [stops, setStops] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [routeModal, setRouteModal] = useState(false);
  const [stopModal, setStopModal] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  const [editRoute, setEditRoute] = useState(null);
  const [editStop, setEditStop] = useState(null);
  const [routeForm, setRouteForm] = useState(EMPTY_ROUTE);
  const [stopForm, setStopForm] = useState(EMPTY_STOP);
  const [errs, setErrs] = useState({});
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('routes'); // 'routes' | 'stops'

  const fetchAll = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [rRes, sRes, vRes] = await Promise.all([routesAPI.getAll(), stopsAPI.getAll(), vehiclesAPI.getAll()]);
      setRoutes(rRes.data || []); setStops(sRes.data || []); setVehicles(vRes.data || []);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const setR = (k) => (e) => setRouteForm((p) => ({ ...p, [k]: e.target.value }));
  const setS = (k) => (e) => setStopForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSaveRoute = async (ev) => {
    ev.preventDefault();
    if (!routeForm.routeName.trim() || !routeForm.oneWayDistanceKm) { toast.error('Route name and one-way distance required'); return; }
    setSaving(true);
    try {
      const payload = { ...routeForm, tripsPerDay: Number(routeForm.tripsPerDay), oneWayDistanceKm: Number(routeForm.oneWayDistanceKm), depotDistanceKm: Number(routeForm.depotDistanceKm) || 0, depotTripsPerDay: Number(routeForm.depotTripsPerDay) || 2, schoolDaysPerMonth: Number(routeForm.schoolDaysPerMonth) || 24, vehicle: routeForm.vehicle || null };
      if (editRoute) { await routesAPI.update(editRoute._id, payload); toast.success('Route updated'); }
      else { await routesAPI.create(payload); toast.success('Route created'); }
      setRouteModal(false); fetchAll();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleSaveStop = async (ev) => {
    ev.preventDefault();
    if (!stopForm.route || !stopForm.stopName.trim() || !stopForm.distanceFromSchoolKm) { toast.error('Route, stop name, and distance required'); return; }
    setSaving(true);
    try {
      const payload = { ...stopForm, distanceFromSchoolKm: Number(stopForm.distanceFromSchoolKm), sequenceOrder: Number(stopForm.sequenceOrder) || 1, suggestedMonthlyFee: Number(stopForm.suggestedMonthlyFee) || 0 };
      if (editStop) { await stopsAPI.update(editStop._id, payload); toast.success('Stop updated'); }
      else { await stopsAPI.create(payload); toast.success('Stop added'); }
      setStopModal(false); fetchAll();
    } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      if (delTarget.type === 'route') { await routesAPI.remove(delTarget.id); toast.success('Route deleted'); }
      else { await stopsAPI.remove(delTarget.id); toast.success('Stop deleted'); }
      setConfirmOpen(false); fetchAll();
    } catch (err) { toast.error(err.message); }
  };

  const routeColumns = [
    { header: 'Route ID', accessor: 'routeId', sortable: true },
    { header: 'Route Name', accessor: 'routeName', sortable: true },
    { header: 'Vehicle', render: (r) => r.vehicle?.vehicleNumber || <span style={{ color: 'var(--color-text-muted)' }}>Unassigned</span>, key: 'v' },
    { header: 'Daily km', render: (r) => `${r.dailyKilometres} km`, key: 'dkm' },
    { header: 'Monthly km', render: (r) => `${r.monthlyKilometres} km`, key: 'mkm' },
    { header: 'Trips/Day', accessor: 'tripsPerDay' },
    { header: 'Stops', render: (r) => r.stopCount || 0, key: 'st' },
    { header: 'Students', render: (r) => r.studentCount || 0, key: 'stu' },
    { header: 'Monthly Revenue', render: (r) => r.monthlyStudentRevenue ? `₹${r.monthlyStudentRevenue.toLocaleString('en-IN')}` : '-', key: 'rev' },
    { header: 'Status', render: (r) => <span className={`badge ${r.status === 'Active' ? 'badge-success' : 'badge-navy'}`}>{r.status}</span>, key: 'status' },
    {
      header: 'Actions', key: 'actions', searchable: false,
      render: (r) => <div style={{ display: 'flex', gap: 6 }}>
        <button className="btn btn-outline btn-sm" onClick={() => { setEditRoute(r); setRouteForm({ routeName: r.routeName, vehicle: r.vehicle?._id || '', tripsPerDay: r.tripsPerDay, oneWayDistanceKm: r.oneWayDistanceKm, depotDistanceKm: r.depotDistanceKm, depotTripsPerDay: r.depotTripsPerDay, schoolDaysPerMonth: r.schoolDaysPerMonth, status: r.status }); setRouteModal(true); }}><Pencil size={13} /></button>
        <button className="btn btn-danger btn-sm" onClick={() => { setDelTarget({ type: 'route', id: r._id, name: r.routeName }); setConfirmOpen(true); }}><Trash2 size={13} /></button>
      </div>,
    },
  ];

  const stopColumns = [
    { header: 'Stop ID', accessor: 'stopId', sortable: true },
    { header: 'Stop Name', accessor: 'stopName', sortable: true },
    { header: 'Route', render: (s) => s.route?.routeName || '-', key: 'r' },
    { header: 'Distance', render: (s) => `${s.distanceFromSchoolKm} km`, key: 'd' },
    { header: 'Seq', accessor: 'sequenceOrder', sortable: true },
    { header: 'Pickup Time', accessor: 'pickupTime' },
    { header: 'Drop Time', accessor: 'dropTime' },
    { header: 'Suggested Fee', render: (s) => s.suggestedMonthlyFee ? `₹${s.suggestedMonthlyFee}` : '-', key: 'fee' },
    {
      header: 'Actions', key: 'actions', searchable: false,
      render: (s) => <div style={{ display: 'flex', gap: 6 }}>
        <button className="btn btn-outline btn-sm" onClick={() => { setEditStop(s); setStopForm({ route: s.route?._id || s.route, stopName: s.stopName, distanceFromSchoolKm: s.distanceFromSchoolKm, pickupTime: s.pickupTime, dropTime: s.dropTime, sequenceOrder: s.sequenceOrder, suggestedMonthlyFee: s.suggestedMonthlyFee }); setStopModal(true); }}><Pencil size={13} /></button>
        <button className="btn btn-danger btn-sm" onClick={() => { setDelTarget({ type: 'stop', id: s._id, name: s.stopName }); setConfirmOpen(true); }}><Trash2 size={13} /></button>
      </div>,
    },
  ];

  return (
    <>
      <PageHeader title="Route & Stop Management" subtitle={`${routes.length} routes · ${stops.length} stops`}
        actions={<>
          <button className="btn btn-outline" onClick={() => { setEditStop(null); setStopForm(EMPTY_STOP); setStopModal(true); }}><Plus size={16} /> Add Stop</button>
          <button className="btn btn-primary" onClick={() => { setEditRoute(null); setRouteForm(EMPTY_ROUTE); setRouteModal(true); }}><Plus size={16} /> Add Route</button>
        </>} />

      <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
        <button className={`btn ${tab === 'routes' ? 'btn-navy' : 'btn-outline'}`} onClick={() => setTab('routes')}><MapPin size={15} /> Routes ({routes.length})</button>
        <button className={`btn ${tab === 'stops' ? 'btn-navy' : 'btn-outline'}`} onClick={() => setTab('stops')}>Stops ({stops.length})</button>
      </div>

      {tab === 'routes' ? (
        <DataTable columns={routeColumns} data={routes} rowKey="_id" loading={loading} error={error} onRetry={fetchAll}
          searchPlaceholder="Search routes..." emptyTitle="No routes added" emptyDescription="Create your first route." />
      ) : (
        <DataTable columns={stopColumns} data={stops} rowKey="_id" loading={loading} error={error} onRetry={fetchAll}
          searchPlaceholder="Search stops..." emptyTitle="No stops added" emptyDescription="Add stops for each route." />
      )}

      {/* Route Modal */}
      <Modal isOpen={routeModal} onClose={() => setRouteModal(false)} title={editRoute ? 'Edit Route' : 'Add Route'} size="lg"
        footer={<><button className="btn btn-outline" onClick={() => setRouteModal(false)}>Cancel</button><button className="btn btn-primary" type="submit" form="route-form" disabled={saving}>{saving ? 'Saving...' : editRoute ? 'Save Changes' : 'Create Route'}</button></>}>
        <form id="route-form" onSubmit={handleSaveRoute} className="form-grid">
          <FormField label="Route Name" required full><TextInput value={routeForm.routeName} onChange={setR('routeName')} placeholder="e.g. North City Express" /></FormField>
          <FormField label="Assign Vehicle"><SelectInput value={routeForm.vehicle} onChange={setR('vehicle')} placeholder="-- No Vehicle --" options={vehicles.map((v) => ({ value: v._id, label: `${v.vehicleNumber} (${v.vehicleType})` }))} /></FormField>
          <FormField label="Trips per Day"><TextInput type="number" min="1" value={routeForm.tripsPerDay} onChange={setR('tripsPerDay')} /></FormField>
          <FormField label="One-Way Distance (km)" required><TextInput type="number" min="0.1" step="0.1" value={routeForm.oneWayDistanceKm} onChange={setR('oneWayDistanceKm')} placeholder="e.g. 18" /></FormField>
          <FormField label="Depot Distance (km)"><TextInput type="number" min="0" step="0.1" value={routeForm.depotDistanceKm} onChange={setR('depotDistanceKm')} placeholder="e.g. 4" /></FormField>
          <FormField label="Depot Trips/Day"><TextInput type="number" min="0" value={routeForm.depotTripsPerDay} onChange={setR('depotTripsPerDay')} /></FormField>
          <FormField label="School Days/Month"><TextInput type="number" min="1" max="31" value={routeForm.schoolDaysPerMonth} onChange={setR('schoolDaysPerMonth')} /></FormField>
          <FormField label="Status"><SelectInput value={routeForm.status} onChange={setR('status')} options={[{ value: 'Active', label: 'Active' }, { value: 'Inactive', label: 'Inactive' }]} /></FormField>
        </form>
      </Modal>

      {/* Stop Modal */}
      <Modal isOpen={stopModal} onClose={() => setStopModal(false)} title={editStop ? 'Edit Stop' : 'Add Stop'} size="md"
        footer={<><button className="btn btn-outline" onClick={() => setStopModal(false)}>Cancel</button><button className="btn btn-primary" type="submit" form="stop-form" disabled={saving}>{saving ? 'Saving...' : editStop ? 'Save' : 'Add Stop'}</button></>}>
        <form id="stop-form" onSubmit={handleSaveStop} className="form-grid">
          <FormField label="Route" required full><SelectInput value={stopForm.route} onChange={setS('route')} placeholder="-- Select Route --" options={routes.map((r) => ({ value: r._id, label: r.routeName }))} /></FormField>
          <FormField label="Stop Name" required><TextInput value={stopForm.stopName} onChange={setS('stopName')} placeholder="e.g. Shivaji Nagar Square" /></FormField>
          <FormField label="Distance from School (km)" required><TextInput type="number" min="0" step="0.1" value={stopForm.distanceFromSchoolKm} onChange={setS('distanceFromSchoolKm')} /></FormField>
          <FormField label="Sequence Order"><TextInput type="number" min="1" value={stopForm.sequenceOrder} onChange={setS('sequenceOrder')} /></FormField>
          <FormField label="Pickup Time"><TextInput type="text" value={stopForm.pickupTime} onChange={setS('pickupTime')} placeholder="e.g. 07:25 AM" /></FormField>
          <FormField label="Drop Time"><TextInput type="text" value={stopForm.dropTime} onChange={setS('dropTime')} placeholder="e.g. 02:15 PM" /></FormField>
          <FormField label="Suggested Monthly Fee (₹)"><TextInput type="number" min="0" value={stopForm.suggestedMonthlyFee} onChange={setS('suggestedMonthlyFee')} /></FormField>
        </form>
      </Modal>

      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete}
        title={`Delete ${delTarget?.type === 'route' ? 'Route' : 'Stop'}`}
        message={`Delete "${delTarget?.name}"? ${delTarget?.type === 'route' ? 'All its stops will also be deleted.' : ''}`} />
    </>
  );
}

export default RoutesPage;
