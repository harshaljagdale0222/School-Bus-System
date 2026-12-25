import React, { useEffect, useState } from 'react';
import { settingsAPI, authAPI } from '../services/api';
import PageHeader from '../components/common/PageHeader';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { LoadingState, ErrorState } from '../components/common/StateFeedback';

const paymentModes = ['Cash', 'UPI', 'Bank Transfer', 'Cheque'];

export default function SettingsPage() {
  const { toast } = useToast();
  const showToast = (msg, type = 'info') => (type === 'error' ? toast.error(msg) : toast.success(msg));
  const { user } = useAuth();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('school');
  const [emailForm, setEmailForm] = useState({ newEmail: '', currentPassword: '' });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '' });
  const [nameForm, setNameForm] = useState({ newSchoolName: '', currentPassword: '' });
  const [acctSaving, setAcctSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    settingsAPI.get()
      .then(r => setSettings(r.data?.data || {}))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await settingsAPI.update(settings);
      showToast('Settings saved!', 'success');
    } catch (e) { showToast(e.response?.data?.message || 'Error saving settings', 'error'); }
    finally { setSaving(false); }
  };

  const set = (field, value) => setSettings(prev => ({ ...prev, [field]: value }));

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  const tabs = [
    { key: 'school', label: '🏫 School Profile' },
    { key: 'fees', label: '💰 Fee Rules' },
    { key: 'fuel', label: '⛽ Fuel Rates' },
    { key: 'slabs', label: '📏 Distance Slabs' },
    { key: 'account', label: '🔐 Account (Email / Password)' },
  ];

  return (
    <div>
      <PageHeader title="System Settings" subtitle="Configure school info, fee rules, fuel rates and distance slabs" icon="⚙️"
        actions={<button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : '💾 Save Settings'}</button>}
      />

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            style={{
              padding: '10px 22px', borderRadius: 10, border: '1px solid', cursor: 'pointer',
              borderColor: tab === t.key ? '#2563eb' : '#e2e8f0',
              background: tab === t.key ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' : '#ffffff',
              color: tab === t.key ? '#ffffff' : '#334155',
              fontWeight: tab === t.key ? 700 : 500,
              boxShadow: tab === t.key ? '0 4px 12px rgba(37, 99, 235, 0.25)' : 'none',
              transition: 'all 0.2s ease'
            }}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 32, background: '#ffffff', borderRadius: 16 }}>
        {tab === 'school' && (
          <div>
            <h6 style={{ color: '#0f172a', fontSize: '1.05rem', fontWeight: 700, marginBottom: 20, borderBottom: '1px solid #f1f5f9', paddingBottom: 12 }}>School & Owner Information</h6>
            <div className="row">
              {[
                { label: 'School Name', key: 'schoolName' },
                { label: 'Owner Name', key: 'ownerName' },
                { label: 'Phone Number', key: 'phone' },
                { label: 'Email', key: 'email' },
                { label: 'GST Number', key: 'gstNumber' },
                { label: 'School Days per Month', key: 'schoolDaysPerMonth', type: 'number' },
              ].map(f => (
                <div key={f.key} className="col-md-6 mb-3">
                  <label className="form-label">{f.label}</label>
                  <input type={f.type || 'text'} className="form-control" value={settings[f.key] || ''} onChange={e => set(f.key, f.type === 'number' ? Number(e.target.value) : e.target.value)} />
                </div>
              ))}
              <div className="col-12 mb-3">
                <label className="form-label">Address</label>
                <textarea className="form-control" rows={3} value={settings.address || ''} onChange={e => set('address', e.target.value)} />
              </div>
            </div>
          </div>
        )}

        {tab === 'fees' && (
          <div>
            <h6 style={{ color: '#0f172a', fontSize: '1.05rem', fontWeight: 700, marginBottom: 20, borderBottom: '1px solid #f1f5f9', paddingBottom: 12 }}>Fee & Payment Rules</h6>
            <div className="row">
              {[
                { label: 'Fee Due Day of Month', key: 'feeDueDay', type: 'number' },
                { label: 'Second Child Discount (%)', key: 'secondChildDiscountPercent', type: 'number' },
                { label: 'Late Payment Fee (₹)', key: 'lateFeeAmount', type: 'number' },
                { label: 'Target Profit Margin (%)', key: 'targetProfitMarginPercent', type: 'number' },
              ].map(f => (
                <div key={f.key} className="col-md-6 mb-3">
                  <label className="form-label">{f.label}</label>
                  <input type="number" className="form-control" value={settings[f.key] || 0} onChange={e => set(f.key, Number(e.target.value))} />
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'fuel' && (
          <div>
            <h6 style={{ color: '#0f172a', fontSize: '1.05rem', fontWeight: 700, marginBottom: 20, borderBottom: '1px solid #f1f5f9', paddingBottom: 12 }}>Default Fuel Rates</h6>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Diesel Rate (₹/litre)</label>
                <input type="number" step="0.5" className="form-control"
                  value={settings.defaultFuelRates?.diesel || 0}
                  onChange={e => set('defaultFuelRates', { ...settings.defaultFuelRates, diesel: Number(e.target.value) })} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">CNG Rate (₹/kg)</label>
                <input type="number" step="0.5" className="form-control"
                  value={settings.defaultFuelRates?.cng || 0}
                  onChange={e => set('defaultFuelRates', { ...settings.defaultFuelRates, cng: Number(e.target.value) })} />
              </div>
            </div>
          </div>
        )}

        {tab === 'slabs' && (
          <div>
            <h6 style={{ color: '#0f294a', marginBottom: 16 }}>Distance Slabs (for Fee Calculation)</h6>
            <table className="table table-sm table-bordered">
              <thead><tr><th>Slab Label</th><th>Min KM</th><th>Max KM</th><th>Monthly Fee (₹)</th><th></th></tr></thead>
              <tbody>
                {(settings.distanceSlabs || []).map((s, i) => (
                  <tr key={i}>
                    <td><input className="form-control form-control-sm" value={s.label || ''} onChange={e => { const sl = [...settings.distanceSlabs]; sl[i] = { ...sl[i], label: e.target.value }; set('distanceSlabs', sl); }} /></td>
                    <td><input type="number" className="form-control form-control-sm" value={s.minKm ?? ''} onChange={e => { const sl = [...settings.distanceSlabs]; sl[i] = { ...sl[i], minKm: Number(e.target.value) }; set('distanceSlabs', sl); }} /></td>
                    <td><input type="number" className="form-control form-control-sm" value={s.maxKm ?? ''} onChange={e => { const sl = [...settings.distanceSlabs]; sl[i] = { ...sl[i], maxKm: Number(e.target.value) }; set('distanceSlabs', sl); }} /></td>
                    <td><input type="number" className="form-control form-control-sm" value={s.fee ?? ''} onChange={e => { const sl = [...settings.distanceSlabs]; sl[i] = { ...sl[i], fee: Number(e.target.value) }; set('distanceSlabs', sl); }} /></td>
                    <td><button className="btn btn-sm btn-danger" onClick={() => set('distanceSlabs', settings.distanceSlabs.filter((_, j) => j !== i))}>✕</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button className="btn btn-sm btn-outline-primary"
              onClick={() => set('distanceSlabs', [...(settings.distanceSlabs || []), { label: '', minKm: 0, maxKm: 0, fee: 0 }])}>
              + Add Slab
            </button>
          </div>
        )}

        {tab === 'account' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            {/* Section 1: Update Email */}
            <div>
              <h6 style={{ color: '#0f294a', marginBottom: 14 }}>Update Login Email</h6>
              <div className="row">
                <div className="col-md-4 mb-3">
                  <label className="form-label">Current Email</label>
                  <input className="form-control" value={user?.email || ''} disabled />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">New Email *</label>
                  <input type="email" className="form-control" placeholder="Enter new email" value={emailForm.newEmail} onChange={e => setEmailForm({ ...emailForm, newEmail: e.target.value })} />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Current Password *</label>
                  <input type="password" className="form-control" placeholder="Enter current password" value={emailForm.currentPassword} onChange={e => setEmailForm({ ...emailForm, currentPassword: e.target.value })} />
                </div>
              </div>
              <button
                className="btn btn-primary"
                disabled={acctSaving}
                onClick={async () => {
                  if (!emailForm.newEmail.trim()) return showToast('Enter new email', 'error');
                  if (!emailForm.currentPassword) return showToast('Current password is required', 'error');
                  setAcctSaving(true);
                  try {
                    const res = await authAPI.updateAccount(emailForm);
                    if (res?.data?.user) {
                      localStorage.setItem('sbms_user', JSON.stringify(res.data.user));
                    }
                    showToast('Email updated! Please refresh or log in again.', 'success');
                    setEmailForm({ newEmail: '', currentPassword: '' });
                  } catch (e) {
                    showToast(e.message || 'Error updating email', 'error');
                  } finally {
                    setAcctSaving(false);
                  }
                }}
              >
                {acctSaving ? 'Updating…' : 'Update Email'}
              </button>
            </div>

            <hr style={{ margin: 0, borderColor: '#e5e7eb' }} />

            {/* Section 2: Change Password */}
            <div>
              <h6 style={{ color: '#0f294a', marginBottom: 14 }}>Change Password</h6>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Current Password *</label>
                  <input type="password" className="form-control" placeholder="Enter current password" value={passForm.currentPassword} onChange={e => setPassForm({ ...passForm, currentPassword: e.target.value })} />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">New Password *</label>
                  <input type="password" className="form-control" placeholder="Min 6 characters" value={passForm.newPassword} onChange={e => setPassForm({ ...passForm, newPassword: e.target.value })} />
                </div>
              </div>
              <button
                className="btn btn-primary"
                disabled={acctSaving}
                onClick={async () => {
                  if (!passForm.currentPassword) return showToast('Current password is required', 'error');
                  if (!passForm.newPassword || passForm.newPassword.length < 6) return showToast('New password must be at least 6 characters', 'error');
                  setAcctSaving(true);
                  try {
                    await authAPI.updateAccount(passForm);
                    showToast('Password updated successfully!', 'success');
                    setPassForm({ currentPassword: '', newPassword: '' });
                  } catch (e) {
                    showToast(e.message || 'Error updating password', 'error');
                  } finally {
                    setAcctSaving(false);
                  }
                }}
              >
                {acctSaving ? 'Updating…' : 'Change Password'}
              </button>
            </div>

            <hr style={{ margin: 0, borderColor: '#e5e7eb' }} />

            {/* Section 3: Update Transport / School Name */}
            <div>
              <h6 style={{ color: '#0f294a', marginBottom: 14 }}>Update Transport / School Name</h6>
              <div className="row">
                <div className="col-md-4 mb-3">
                  <label className="form-label">Current Name</label>
                  <input className="form-control" value={user?.schoolName || ''} disabled />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">New Transport / School Name *</label>
                  <input className="form-control" placeholder="e.g. Sairaj Tours and Travels" value={nameForm.newSchoolName} onChange={e => setNameForm({ ...nameForm, newSchoolName: e.target.value })} />
                </div>
                <div className="col-md-4 mb-3">
                  <label className="form-label">Current Password *</label>
                  <input type="password" className="form-control" placeholder="Enter current password" value={nameForm.currentPassword} onChange={e => setNameForm({ ...nameForm, currentPassword: e.target.value })} />
                </div>
              </div>
              <button
                className="btn btn-primary"
                disabled={acctSaving}
                onClick={async () => {
                  if (!nameForm.newSchoolName.trim()) return showToast('Enter new transport / school name', 'error');
                  if (!nameForm.currentPassword) return showToast('Current password is required', 'error');
                  setAcctSaving(true);
                  try {
                    const res = await authAPI.updateAccount(nameForm);
                    if (res?.data?.user) {
                      localStorage.setItem('sbms_user', JSON.stringify(res.data.user));
                    }
                    showToast('Name updated! Please refresh to see changes.', 'success');
                    setNameForm({ newSchoolName: '', currentPassword: '' });
                  } catch (e) {
                    showToast(e.message || 'Error updating name', 'error');
                  } finally {
                    setAcctSaving(false);
                  }
                }}
              >
                {acctSaving ? 'Updating…' : 'Update Name'}
              </button>
            </div>
          </div>
        )}

        <div style={{ marginTop: 24, borderTop: '1px solid #e5e7eb', paddingTop: 16 }}>
          <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : '💾 Save All Settings'}</button>
        </div>
      </div>
    </div>
  );
}
