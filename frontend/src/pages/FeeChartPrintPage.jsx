import React, { useEffect, useState } from 'react';
import PageHeader from '../components/common/PageHeader';
import { Printer, Plus, Trash2 } from 'lucide-react';
import { settingsAPI } from '../services/api';
import { LoadingState } from '../components/common/StateFeedback';

const INR = (v) => '₹' + Number(v || 0).toLocaleString('en-IN');

export default function FeeChartPrintPage() {
  const [loading, setLoading] = useState(true);
  const [schoolName, setSchoolName] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [dueDay, setDueDay] = useState(0);
  const [lateFee, setLateFee] = useState(0);
  const [secondChildDisc, setSecondChildDisc] = useState(0);
  const [gstRegistered, setGstRegistered] = useState('No');
  const [gstPercent, setGstPercent] = useState(0);
  const [slabs, setSlabs] = useState([]);
  const [extraCharges, setExtraCharges] = useState([]);

  useEffect(() => {
    setLoading(true);
    settingsAPI.get()
      .then(res => {
        const s = res.data?.data || {};
        setSchoolName(s.schoolName || '');
        setDueDay(s.feeDueDay || 0);
        setLateFee(s.lateFeeAmount || 0);
        setSecondChildDisc(s.secondChildDiscountPercent || 0);
        setGstRegistered(s.gstNumber ? 'Yes' : 'No');
        if (Array.isArray(s.distanceSlabs) && s.distanceSlabs.length > 0) {
          setSlabs(s.distanceSlabs.map(sl => ({
            label: sl.label || `${sl.minKm} to ${sl.maxKm} km`,
            distance: `${sl.minKm} - ${sl.maxKm} km`,
            fee: Number(sl.fee) || 0
          })));
        } else {
          setSlabs([]);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const addSlab = () => {
    setSlabs([...slabs, { label: '', distance: '', fee: 0 }]);
  };

  const updateSlab = (idx, field, val) => {
    const updated = [...slabs];
    updated[idx][field] = field === 'fee' ? Number(val) : val;
    setSlabs(updated);
  };

  const removeSlab = (idx) => {
    setSlabs(slabs.filter((_, i) => i !== idx));
  };

  const addCharge = () => {
    setExtraCharges([...extraCharges, { charge: '', detail: '', unit: '', amount: 0 }]);
  };

  const updateCharge = (idx, field, val) => {
    const updated = [...extraCharges];
    updated[idx][field] = field === 'amount' ? Number(val) : val;
    setExtraCharges(updated);
  };

  const removeCharge = (idx) => {
    setExtraCharges(extraCharges.filter((_, i) => i !== idx));
  };

  if (loading) return <div className="card"><LoadingState message="Loading live fee settings from database..." /></div>;

  return (
    <div>
      <PageHeader
        title="Fee Chart (Parent Copy)"
        subtitle="Live distance slab fee chart populated directly from your Settings database — ready for A4 printing"
        icon="📄"
        actions={
          <button className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={16} /> Print Fee Chart (A4)
          </button>
        }
      />

      {/* Interactive Controls (Hidden during print) */}
      <div className="card mb-4 print-hide" style={{ padding: 20, background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 14 }}>
        <h6 style={{ fontWeight: 700, marginBottom: 14, color: '#0f172a' }}>⚙️ Customize Live Fee Chart</h6>
        <div className="row">
          <div className="col-md-3 mb-2">
            <label className="form-label">School / Operator Name</label>
            <input className="form-control" placeholder="Enter school name" value={schoolName} onChange={e => setSchoolName(e.target.value)} />
          </div>
          <div className="col-md-3 mb-2">
            <label className="form-label">Academic Year</label>
            <input className="form-control" placeholder="e.g. 2026-2027" value={academicYear} onChange={e => setAcademicYear(e.target.value)} />
          </div>
          <div className="col-md-2 mb-2">
            <label className="form-label">Due Day of Month</label>
            <input type="number" className="form-control" placeholder="0" value={dueDay === 0 ? '' : dueDay} onChange={e => setDueDay(Number(e.target.value))} />
          </div>
          <div className="col-md-2 mb-2">
            <label className="form-label">Late Fee (₹)</label>
            <input type="number" className="form-control" placeholder="0" value={lateFee === 0 ? '' : lateFee} onChange={e => setLateFee(Number(e.target.value))} />
          </div>
          <div className="col-md-2 mb-2">
            <label className="form-label">2nd Child Disc (%)</label>
            <input type="number" className="form-control" placeholder="0" value={secondChildDisc === 0 ? '' : secondChildDisc} onChange={e => setSecondChildDisc(Number(e.target.value))} />
          </div>
        </div>
      </div>

      {/* A4 Printable Sheet (Clean, professional for parents) */}
      <div className="card printable-sheet" style={{
        maxWidth: 820, margin: '0 auto', background: '#ffffff', padding: 40,
        boxShadow: '0 8px 30px rgba(0,0,0,0.06)', borderRadius: 16, border: '1px solid #cbd5e1'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', borderBottom: '2px solid #0f172a', paddingBottom: 20, marginBottom: 24 }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.02em', margin: 0 }}>
            {schoolName || 'Transportation Service'}
          </h2>
          <div style={{ fontSize: '1rem', fontWeight: 600, color: '#2563eb', marginTop: 4 }}>
            School Bus &amp; Van Transportation Fee Chart {academicYear ? `(${academicYear})` : ''}
          </div>
        </div>

        {/* Distance Slab Table */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h5 style={{ fontWeight: 700, color: '#0f172a', margin: 0 }}>1. Monthly Transportation Fees (by Distance Slab)</h5>
          <button className="btn btn-sm btn-outline-primary print-hide" onClick={addSlab}><Plus size={14} /> Add Slab</button>
        </div>

        {slabs.length > 0 ? (
          <table className="table table-bordered mb-4" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: '#0f172a', color: '#ffffff' }}>
              <tr>
                <th style={{ padding: '10px 14px' }}>Distance Slab</th>
                <th style={{ padding: '10px 14px' }}>One-way Distance</th>
                <th style={{ padding: '10px 14px' }}>1st Child Fee / Month</th>
                <th style={{ padding: '10px 14px' }}>2nd Child Fee ({secondChildDisc}% Off)</th>
                <th className="print-hide" style={{ width: 40 }}></th>
              </tr>
            </thead>
            <tbody>
              {slabs.map((s, idx) => (
                <tr key={idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8fafc' }}>
                  <td style={{ padding: '8px 12px' }}>
                    <input className="form-control form-control-sm" placeholder="e.g. 0 to 3 km" value={s.label} onChange={e => updateSlab(idx, 'label', e.target.value)} />
                  </td>
                  <td style={{ padding: '8px 12px' }}>
                    <input className="form-control form-control-sm" placeholder="e.g. Up to 3 km" value={s.distance} onChange={e => updateSlab(idx, 'distance', e.target.value)} />
                  </td>
                  <td style={{ padding: '8px 12px' }}>
                    <input type="number" className="form-control form-control-sm" placeholder="₹ 0" value={s.fee === 0 ? '' : s.fee} onChange={e => updateSlab(idx, 'fee', e.target.value)} />
                  </td>
                  <td style={{ padding: '8px 12px', fontWeight: 700, color: '#10b981', verticalAlign: 'middle' }}>
                    {INR(s.fee * (1 - secondChildDisc / 100))}
                  </td>
                  <td className="print-hide" style={{ padding: '8px', textAlign: 'center', verticalAlign: 'middle' }}>
                    <button className="btn btn-sm btn-danger" onClick={() => removeSlab(idx)}><Trash2 size={12} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ background: '#f8fafc', padding: 24, borderRadius: 10, textAlign: 'center', color: '#64748b', marginBottom: 20 }}>
            No distance slabs defined yet. Click "+ Add Slab" above or configure them in System Settings.
          </div>
        )}

        {/* Extra Charges */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 24 }}>
          <h5 style={{ fontWeight: 700, color: '#0f172a', margin: 0 }}>2. Additional &amp; Special Charges</h5>
          <button className="btn btn-sm btn-outline-primary print-hide" onClick={addCharge}><Plus size={14} /> Add Charge</button>
        </div>

        {extraCharges.length > 0 ? (
          <table className="table table-bordered mb-4" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: '#f1f5f9', color: '#334155' }}>
              <tr>
                <th style={{ padding: '8px 14px' }}>Charge Name</th>
                <th style={{ padding: '8px 14px' }}>Detail</th>
                <th style={{ padding: '8px 14px' }}>Billing Basis</th>
                <th style={{ padding: '8px 14px' }}>Amount (₹)</th>
                <th className="print-hide" style={{ width: 40 }}></th>
              </tr>
            </thead>
            <tbody>
              {extraCharges.map((c, i) => (
                <tr key={i}>
                  <td style={{ padding: '8px 12px' }}>
                    <input className="form-control form-control-sm" placeholder="Charge title" value={c.charge} onChange={e => updateCharge(i, 'charge', e.target.value)} />
                  </td>
                  <td style={{ padding: '8px 12px' }}>
                    <input className="form-control form-control-sm" placeholder="Details" value={c.detail} onChange={e => updateCharge(i, 'detail', e.target.value)} />
                  </td>
                  <td style={{ padding: '8px 12px' }}>
                    <input className="form-control form-control-sm" placeholder="e.g. per trip" value={c.unit} onChange={e => updateCharge(i, 'unit', e.target.value)} />
                  </td>
                  <td style={{ padding: '8px 12px' }}>
                    <input type="number" className="form-control form-control-sm" placeholder="₹ 0" value={c.amount === 0 ? '' : c.amount} onChange={e => updateCharge(i, 'amount', e.target.value)} />
                  </td>
                  <td className="print-hide" style={{ padding: '8px', textAlign: 'center', verticalAlign: 'middle' }}>
                    <button className="btn btn-sm btn-danger" onClick={() => removeCharge(i)}><Trash2 size={12} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ background: '#f8fafc', padding: 20, borderRadius: 10, textAlign: 'center', color: '#64748b', marginBottom: 20 }}>
            No extra charges added. Click "+ Add Charge" if you have annual registration, picnic or field trip charges.
          </div>
        )}

        {/* Terms & Payment Rules */}
        <div style={{ background: '#f8fafc', padding: 18, borderRadius: 10, border: '1px solid #e2e8f0', marginTop: 20 }}>
          <h6 style={{ fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>📌 Fee Payment Policy:</h6>
          <ul style={{ margin: 0, paddingLeft: 20, fontSize: '0.85rem', color: '#475569', lineHeight: 1.6 }}>
            <li>Monthly transportation fee must be paid on or before <strong>Day {dueDay || 10}</strong> of every month.</li>
            <li>A late payment fee of <strong>₹{lateFee || 0}</strong> will be applicable for fees paid after the due date.</li>
            <li>Second child concession of <strong>{secondChildDisc || 0}%</strong> is applied automatically for siblings.</li>
            {gstRegistered === 'Yes' && gstPercent > 0 && (
              <li>GST @ {gstPercent}% is applicable as per regulations.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
