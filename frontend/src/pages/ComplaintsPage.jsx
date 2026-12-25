import React, { useEffect, useState, useCallback } from 'react';
import { complaintsAPI, studentsAPI } from '../services/api';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { LoadingState, ErrorState, EmptyState } from '../components/common/StateFeedback';
import { useToast } from '../context/ToastContext';
import { exportToExcel } from '../utils/exportUtils';

const complaintTypes = ['Late Bus', 'Driver Behavior', 'Route Issue', 'Fee Dispute', 'Safety Concern', 'Cleanliness', 'Other'];
const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];

const statusBadge = (status) => {
  const map = { Open: '#dc2626', 'In Progress': '#d97706', Resolved: '#15803d', Closed: '#6b7280' };
  return <span style={{ background: map[status] || '#6b7280', color: '#fff', borderRadius: 20, padding: '2px 10px', fontSize: 12 }}>{status}</span>;
};

export default function ComplaintsPage() {
  const { showToast } = useToast();
  const [complaints, setComplaints] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showUpdate, setShowUpdate] = useState(null);
  const [delId, setDelId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [saving, setSaving] = useState(false);

  const initForm = {
    parentName: '', parentContact: '', parentEmail: '', studentId: '',
    complaintType: 'Other', description: '', date: new Date().toISOString().split('T')[0],
  };
  const [form, setForm] = useState(initForm);

  const initUpdate = { status: 'Open', actionTaken: '', closedDate: '' };
  const [updateForm, setUpdateForm] = useState(initUpdate);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [cRes, sRes] = await Promise.all([
        complaintsAPI.getAll({ status: filterStatus || undefined }),
        studentsAPI.getAll(),
      ]);
      setComplaints(cRes.data?.data || []);
      setStudents(sRes.data?.data || []);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [filterStatus]);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!form.parentName) return showToast('Enter parent name', 'error');
    setSaving(true);
    try {
      await complaintsAPI.create(form);
      showToast('Complaint registered', 'success');
      setShowAdd(false); setForm(initForm); load();
    } catch (e) { showToast(e.response?.data?.message || 'Error', 'error'); }
    finally { setSaving(false); }
  };

  const update = async () => {
    setSaving(true);
    try {
      await complaintsAPI.update(showUpdate._id, updateForm);
      showToast('Complaint updated', 'success');
      setShowUpdate(null); setUpdateForm(initUpdate); load();
    } catch (e) { showToast(e.response?.data?.message || 'Error', 'error'); }
    finally { setSaving(false); }
  };

  const del = async () => {
    try { await complaintsAPI.delete(delId); showToast('Deleted', 'success'); setDelId(null); load(); }
    catch { showToast('Error', 'error'); }
  };

  // Summary
  const summary = { Open: 0, 'In Progress': 0, Resolved: 0, Closed: 0 };
  complaints.forEach(c => { if (summary[c.status] !== undefined) summary[c.status]++; });

  const daysOpen = (c) => {
    if (!c.date) return '-';
    const start = new Date(c.date);
    const end = c.closedDate ? new Date(c.closedDate) : new Date();
    return Math.floor((end - start) / 86400000);
  };

  const cols = [
    { label: 'Complaint #', key: 'complaintNumber' },
    { label: 'Parent', key: 'parentName' },
    { label: 'Contact', key: 'parentContact' },
    { label: 'Student', key: 'student', render: (_, r) => r.student?.name || '-' },
    { label: 'Type', key: 'complaintType' },
    { label: 'Status', key: 'status', render: v => statusBadge(v) },
    { label: 'Days Open', key: 'date', render: (_, r) => daysOpen(r) },
    { label: 'Date', key: 'date', render: v => new Date(v).toLocaleDateString('en-IN') },
    { label: 'Actions', key: '_id', render: (id, row) => (
      <div style={{ display: 'flex', gap: 6 }}>
        <button className="btn btn-sm btn-outline-primary" onClick={() => { setShowUpdate(row); setUpdateForm({ status: row.status || 'Open', actionTaken: row.actionTaken || '', closedDate: row.closedDate?.split('T')[0] || '' }); }}>Update</button>
        <button className="btn btn-sm btn-danger" onClick={() => setDelId(id)}>Delete</button>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader
        title="Parent Contacts & Complaints"
        subtitle="Kit 6 — Register, track and resolve parent complaints"
        icon="📋"
        actions={<button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Register Complaint</button>}
      />

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12, marginBottom: 20 }}>
        {Object.entries(summary).map(([key, val]) => {
          const color = { Open: '#dc2626', 'In Progress': '#d97706', Resolved: '#15803d', Closed: '#6b7280' }[key];
          return (
            <div key={key} style={{ background: '#fff', borderRadius: 10, padding: '14px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', borderLeft: `4px solid ${color}`, cursor: 'pointer' }}
              onClick={() => setFilterStatus(filterStatus === key ? '' : key)}>
              <div style={{ fontSize: 11, color: '#666', textTransform: 'uppercase' }}>{key}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color }}>{val}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 12, alignItems: 'center' }}>
        <label style={{ fontWeight: 600 }}>Filter:</label>
        <select className="form-control" style={{ width: 180 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {statuses.map(s => <option key={s}>{s}</option>)}
        </select>
        <button className="btn btn-outline-secondary btn-sm" onClick={() => exportToExcel('complaints', complaints.map(c => ({
          'Complaint #': c.complaintNumber, Parent: c.parentName, Contact: c.parentContact, Type: c.complaintType,
          Status: c.status, 'Days Open': daysOpen(c), Date: new Date(c.date).toLocaleDateString('en-IN'),
        })))}>Export Excel</button>
      </div>

      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={load} /> :
        complaints.length === 0 ? <EmptyState message="No complaints found" /> :
        <DataTable columns={cols} data={complaints} rowKey="_id" pageSize={15} />}

      {/* Add Complaint Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Register Complaint" size="md">
        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Parent Name *</label>
            <input className="form-control" value={form.parentName} onChange={e => setForm({ ...form, parentName: e.target.value })} />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Contact Number</label>
            <input className="form-control" value={form.parentContact} onChange={e => setForm({ ...form, parentContact: e.target.value })} />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Email</label>
            <input className="form-control" value={form.parentEmail} onChange={e => setForm({ ...form, parentEmail: e.target.value })} />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Linked Student</label>
            <select className="form-control" value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })}>
              <option value="">— None —</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.studentId} — {s.name}</option>)}
            </select>
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Complaint Type</label>
            <select className="form-control" value={form.complaintType} onChange={e => setForm({ ...form, complaintType: e.target.value })}>
              {complaintTypes.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Date</label>
            <input type="date" className="form-control" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          </div>
          <div className="col-12 mb-3">
            <label className="form-label">Description</label>
            <textarea className="form-control" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Register'}</button>
        </div>
      </Modal>

      {/* Update Status Modal */}
      <Modal isOpen={!!showUpdate} onClose={() => setShowUpdate(null)} title={`Update — ${showUpdate?.complaintNumber || ''}`} size="sm">
        <div className="mb-3">
          <label className="form-label">Status</label>
          <select className="form-control" value={updateForm.status} onChange={e => setUpdateForm({ ...updateForm, status: e.target.value })}>
            {statuses.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="mb-3">
          <label className="form-label">Action Taken</label>
          <textarea className="form-control" rows={3} value={updateForm.actionTaken} onChange={e => setUpdateForm({ ...updateForm, actionTaken: e.target.value })} />
        </div>
        {(updateForm.status === 'Resolved' || updateForm.status === 'Closed') && (
          <div className="mb-3">
            <label className="form-label">Closed Date</label>
            <input type="date" className="form-control" value={updateForm.closedDate} onChange={e => setUpdateForm({ ...updateForm, closedDate: e.target.value })} />
          </div>
        )}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={() => setShowUpdate(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={update} disabled={saving}>{saving ? 'Saving…' : 'Update'}</button>
        </div>
      </Modal>

      <ConfirmDialog open={!!delId} message="Delete this complaint?" onConfirm={del} onCancel={() => setDelId(null)} />
    </div>
  );
}
