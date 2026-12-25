import React, { useEffect, useState } from 'react';
import PageHeader from '../components/common/PageHeader';
import { feesAPI, fuelAPI, maintenanceAPI, staffAPI } from '../services/api';
import { exportToPDF, exportToExcel } from '../utils/exportUtils';
import {
  calcFeeByDistanceSlab,
  calcStudentFeeChart,
  calcBreakEven,
  calcRouteProfit,
  calcStaffContractQuote,
  calcFeeIncrease,
  calcMonthlyProfit,
} from '../utils/calculations';

const INR = (v) => '₹' + Number(v || 0).toLocaleString('en-IN');

export default function FeesProfitSheetPage() {
  const [liveMonth, setLiveMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const [live, setLive] = useState({ collection: 0, fuel: 0, maintenance: 0, staff: 0, loading: true });

  useEffect(() => {
    let mounted = true;
    setLive((p) => ({ ...p, loading: true }));
    Promise.all([
      feesAPI.getAll({ feeMonth: liveMonth }).catch(() => ({ data: [] })),
      fuelAPI.getAll().catch(() => ({ data: [] })),
      maintenanceAPI.getAll().catch(() => ({ data: [] })),
      staffAPI.getAll().catch(() => ({ data: [] })),
    ]).then(([fRes, flRes, mRes, stRes]) => {
      if (!mounted) return;
      const fees = Array.isArray(fRes.data) ? fRes.data : fRes.data?.payments || fRes.data?.data || [];
      const fuels = Array.isArray(flRes.data) ? flRes.data : flRes.data?.data || [];
      const maints = Array.isArray(mRes.data) ? mRes.data : mRes.data?.data || [];
      const staffs = Array.isArray(stRes.data) ? stRes.data : stRes.data?.data || [];

      const collection = fees.reduce((s, f) => s + Number(f.amountPaid || 0), 0);
      const fuel = fuels
        .filter((x) => !x.date || String(x.date).slice(0, 7) === liveMonth)
        .reduce((s, x) => s + Number(x.totalAmount || 0), 0);
      const maintenance = maints
        .filter((x) => !x.serviceDate || String(x.serviceDate).slice(0, 7) === liveMonth)
        .reduce((s, x) => s + Number(x.cost || 0), 0);
      const staff = staffs
        .filter((x) => x.status === 'Active')
        .reduce((s, x) => s + Number(x.monthlySalary || 0), 0);

      setLive({ collection, fuel, maintenance, staff, loading: false });
    });
    return () => { mounted = false; };
  }, [liveMonth]);

  const totalExpense = live.fuel + live.maintenance + live.staff;
  const netProfit = live.collection - totalExpense;

  // Tool 09 & Distance Slabs
  const [costChildMonth, setCostChildMonth] = useState(0);
  const [marginPct, setMarginPct] = useState(0);
  const [slabs, setSlabs] = useState([]);

  const slabResults = calcFeeByDistanceSlab({
    slabs,
    routeMonthlyCost: costChildMonth * (slabs.reduce((s, sl) => s + sl.studentCount, 0) || 1),
    profitMarginPct: marginPct,
  });

  const addSlab = () => {
    setSlabs([...slabs, { label: '', distanceKm: 0, studentCount: 0 }]);
  };

  const updateSlab = (index, field, value) => {
    const updated = [...slabs];
    updated[index][field] = field === 'label' ? value : Number(value);
    setSlabs(updated);
  };

  const removeSlab = (index) => {
    setSlabs(slabs.filter((_, i) => i !== index));
  };

  // Tool 10: Fee Chart & Discount
  const [t10, setT10] = useState({ baseFee: 0, discountPct: 0, lateFee: 0 });
  const r10 = calcStudentFeeChart({
    baseFee: t10.baseFee,
    secondChildDiscountPct: t10.discountPct,
    lateFeeAmount: t10.lateFee,
    additionalCharges: 0,
  });

  // Tool 11: Break-even
  const [t11, setT11] = useState({ totalVehicleCost: 0, avgFee: 0 });
  const r11 = calcBreakEven({
    totalMonthlyCost: t11.totalVehicleCost,
    avgFeePerStudent: t11.avgFee || 1,
  });

  // Tool 12: Route Profit
  const [t12, setT12] = useState({ income: 0, expenses: 0 });
  const r12 = calcRouteProfit({ totalMonthlyIncome: t12.income, totalMonthlyExpense: t12.expenses });

  // Tool 13: Staff Contract Quote
  const [t13, setT13] = useState({ staffSalary: 0, vehicleCost: 0, extraExp: 0, margin: 0 });
  const r13 = calcStaffContractQuote({
    staffSalaryTotal: t13.staffSalary,
    vehicleCost: t13.vehicleCost,
    additionalExpenses: t13.extraExp,
    desiredMarginPct: t13.margin,
  });

  // Tool 14: Fee Increase
  const [t14, setT14] = useState({ currentFee: 0, increasePct: 0, count: 0 });
  const r14 = calcFeeIncrease({ currentFee: t14.currentFee, increasePct: t14.increasePct, totalStudents: t14.count });

  // Tool 15: Monthly Profit
  const [t15, setT15] = useState({ totalIncome: 0, totalExpenses: 0 });
  const r15 = calcMonthlyProfit({ totalMonthlyIncome: t15.totalIncome, totalMonthlyExpenses: t15.totalExpenses });

  return (
    <div>
      <PageHeader
        title="Sheet 02: Fees & Profit"
        subtitle="PDF Toolkit: Tools 9 to 15 — Fee per child by distance slab, fee chart, break-even children, route profit, quotes & monthly profit"
        icon="💰"
      />

      {/* Live Monthly Profit & Loss Summary */}
      <div className="card mb-4" style={{ borderTop: '4px solid #0f294a', marginBottom: 24 }}>
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div className="card-title">Live Monthly Profit &amp; Loss ({liveMonth})</div>
            <div className="card-subtitle">Real-time collection, fuel, service &amp; driver salary summary</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <input type="month" className="form-control" style={{ width: 165 }} value={liveMonth} onChange={(e) => setLiveMonth(e.target.value)} />
            <button
              className="btn btn-outline btn-sm"
              onClick={() => {
                const cols = [
                  { label: 'Category', key: 'category' },
                  { label: 'Type', key: 'type' },
                  { label: 'Amount', key: 'amount' },
                ];
                const rows = [
                  { category: 'Total Fee Collection', type: 'Income', amount: `Rs. ${live.collection}` },
                  { category: 'Diesel / Fuel Cost', type: 'Expense', amount: `Rs. ${live.fuel}` },
                  { category: 'Service / Maintenance Cost', type: 'Expense', amount: `Rs. ${live.maintenance}` },
                  { category: 'Driver & Staff Salary', type: 'Expense', amount: `Rs. ${live.staff}` },
                  { category: 'Total Expense', type: 'Total Expense', amount: `Rs. ${totalExpense}` },
                  { category: netProfit >= 0 ? 'Net Profit' : 'Net Loss', type: 'Summary', amount: `Rs. ${Math.abs(netProfit)}` },
                ];
                exportToPDF(`Profit & Loss Report (${liveMonth})`, cols, rows);
              }}
            >
              Export PDF
            </button>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => {
                const rows = [
                  { Month: liveMonth, Category: 'Total Fee Collection', Type: 'Income', Amount: live.collection },
                  { Month: liveMonth, Category: 'Diesel / Fuel Cost', Type: 'Expense', Amount: live.fuel },
                  { Month: liveMonth, Category: 'Service / Maintenance Cost', Type: 'Expense', Amount: live.maintenance },
                  { Month: liveMonth, Category: 'Driver & Staff Salary', Type: 'Expense', Amount: live.staff },
                  { Month: liveMonth, Category: 'Total Expense', Type: 'Total Expense', Amount: totalExpense },
                  { Month: liveMonth, Category: netProfit >= 0 ? 'Net Profit' : 'Net Loss', Type: 'Summary', Amount: Math.abs(netProfit) },
                ];
                exportToExcel(`profit_loss_${liveMonth}`, rows);
              }}
            >
              Export Excel
            </button>
          </div>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
            <div style={{ background: '#f0fdf4', padding: 14, borderRadius: 10, borderLeft: '4px solid #15803d' }}>
              <div style={{ fontSize: 12, color: '#64748b' }}>Total Fee Collection</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#15803d' }}>{INR(live.collection)}</div>
            </div>
            <div style={{ background: '#fef2f2', padding: 14, borderRadius: 10, borderLeft: '4px solid #dc2626' }}>
              <div style={{ fontSize: 12, color: '#64748b' }}>Diesel / Fuel Cost</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#dc2626' }}>{INR(live.fuel)}</div>
            </div>
            <div style={{ background: '#fef2f2', padding: 14, borderRadius: 10, borderLeft: '4px solid #dc2626' }}>
              <div style={{ fontSize: 12, color: '#64748b' }}>Service / Maintenance</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#dc2626' }}>{INR(live.maintenance)}</div>
            </div>
            <div style={{ background: '#fef2f2', padding: 14, borderRadius: 10, borderLeft: '4px solid #dc2626' }}>
              <div style={{ fontSize: 12, color: '#64748b' }}>Driver / Staff Salary</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#dc2626' }}>{INR(live.staff)}</div>
            </div>
            <div style={{ background: '#fff7ed', padding: 14, borderRadius: 10, borderLeft: '4px solid #ea580c' }}>
              <div style={{ fontSize: 12, color: '#64748b' }}>Total Expense</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: '#ea580c' }}>{INR(totalExpense)}</div>
            </div>
            <div style={{ background: netProfit >= 0 ? '#ecfdf5' : '#fef2f2', padding: 14, borderRadius: 10, borderLeft: `4px solid ${netProfit >= 0 ? '#059669' : '#dc2626'}` }}>
              <div style={{ fontSize: 12, color: '#64748b' }}>{netProfit >= 0 ? 'Net Profit' : 'Net Loss'}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: netProfit >= 0 ? '#059669' : '#dc2626' }}>{INR(Math.abs(netProfit))}</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
        {/* Tool 09 */}
        <div className="card" style={{ gridColumn: '1 / -1', borderTop: '4px solid #2563eb' }}>
          <div className="card-header">
            <div>
              <div className="card-title">Tool 09: Fee Calculator by Distance Slab</div>
              <div className="card-subtitle">Cost a child a month + Desired Margin = Slabs Fee</div>
            </div>
            <span className="badge badge-royal">Tool 09</span>
          </div>
          <div className="card-body">
            <div className="row mb-3">
              <div className="col-md-4 mb-2">
                <label className="form-label">Cost a child a month (₹)</label>
                <input type="number" placeholder="0" className="form-control" value={costChildMonth === 0 ? '' : costChildMonth} onChange={e => setCostChildMonth(Number(e.target.value))} />
              </div>
              <div className="col-md-4 mb-2">
                <label className="form-label">Margin you want (%)</label>
                <input type="number" placeholder="0" className="form-control" value={marginPct === 0 ? '' : marginPct} onChange={e => setMarginPct(Number(e.target.value))} />
              </div>
              <div className="col-md-4 mb-2">
                <label className="form-label">Average Fee Needed</label>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#10b981', marginTop: 4 }}>
                  {INR(costChildMonth * (1 + marginPct / 100))}
                </div>
              </div>
            </div>

            {slabs.length > 0 ? (
              <div className="table-responsive mb-3">
                <table className="table table-sm table-bordered">
                  <thead style={{ background: '#f8fafc' }}>
                    <tr><th>Distance Slab</th><th>Avg Km to school</th><th>Children</th><th>Base Fee / Child</th><th>Fee with Margin</th><th></th></tr>
                  </thead>
                  <tbody>
                    {slabResults.map((sl, i) => (
                      <tr key={i}>
                        <td><input className="form-control form-control-sm" placeholder="e.g. 0 to 3 km" value={slabs[i].label} onChange={e => updateSlab(i, 'label', e.target.value)} /></td>
                        <td><input type="number" className="form-control form-control-sm" placeholder="Km" value={slabs[i].distanceKm === 0 ? '' : slabs[i].distanceKm} onChange={e => updateSlab(i, 'distanceKm', e.target.value)} /></td>
                        <td><input type="number" className="form-control form-control-sm" placeholder="Children" value={slabs[i].studentCount === 0 ? '' : slabs[i].studentCount} onChange={e => updateSlab(i, 'studentCount', e.target.value)} /></td>
                        <td>{INR(sl.baseFeePerStudent)}</td>
                        <td><strong style={{ color: '#2563eb', fontSize: '1rem' }}>{INR(sl.feeWithMargin)}</strong></td>
                        <td><button className="btn btn-sm btn-danger" onClick={() => removeSlab(i)}>✕</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: '#64748b', fontSize: '0.85rem' }}>No distance slabs entered. Click below to add your route distance slabs.</p>
            )}
            <button className="btn btn-sm btn-outline-primary" onClick={addSlab}>+ Add Distance Slab</button>
          </div>
        </div>

        {/* Tool 10 */}
        <div className="card" style={{ borderTop: '4px solid #10b981' }}>
          <div className="card-header">
            <div>
              <div className="card-title">Tool 10: Fee Chart &amp; 2nd Child</div>
              <div className="card-subtitle">Second child discount &amp; late charges</div>
            </div>
            <span className="badge badge-success">Tool 10</span>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Base Fee ₹</label>
                <input type="number" placeholder="0" className="form-control" value={t10.baseFee === 0 ? '' : t10.baseFee} onChange={e => setT10({ ...t10, baseFee: Number(e.target.value) })} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">2nd child discount %</label>
                <input type="number" placeholder="0" className="form-control" value={t10.discountPct === 0 ? '' : t10.discountPct} onChange={e => setT10({ ...t10, discountPct: Number(e.target.value) })} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Extra after due day (₹)</label>
                <input type="number" placeholder="0" className="form-control" value={t10.lateFee === 0 ? '' : t10.lateFee} onChange={e => setT10({ ...t10, lateFee: Number(e.target.value) })} />
              </div>
            </div>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: '#64748b' }}>2nd Child Fee:</span>
                <strong style={{ color: '#10b981' }}>{INR(r10.secondChildFee)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>With Late Charge:</span>
                <strong>{INR(r10.totalWithLate)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Tool 11 */}
        <div className="card" style={{ borderTop: '4px solid #f59e0b' }}>
          <div className="card-header">
            <div>
              <div className="card-title">Tool 11: Break-Even Children</div>
              <div className="card-subtitle">Minimum children to cover cost</div>
            </div>
            <span className="badge badge-warning">Tool 11</span>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Vehicle cost a month</label>
                <input type="number" placeholder="0" className="form-control" value={t11.totalVehicleCost === 0 ? '' : t11.totalVehicleCost} onChange={e => setT11({ ...t11, totalVehicleCost: Number(e.target.value) })} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Average fee / child</label>
                <input type="number" placeholder="0" className="form-control" value={t11.avgFee === 0 ? '' : t11.avgFee} onChange={e => setT11({ ...t11, avgFee: Number(e.target.value) })} />
              </div>
            </div>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0', textAlign: 'center' }}>
              <div style={{ color: '#64748b', fontSize: '0.82rem' }}>Break-even Children:</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f59e0b', marginTop: 4 }}>
                {r11.breakEvenStudents} children
              </div>
            </div>
          </div>
        </div>

        {/* Tool 12 */}
        <div className="card" style={{ borderTop: '4px solid #8b5cf6' }}>
          <div className="card-header">
            <div>
              <div className="card-title">Tool 12: Route Profit</div>
              <div className="card-subtitle">Route income minus route cost</div>
            </div>
            <span className="badge badge-navy">Tool 12</span>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Route income / mo</label>
                <input type="number" placeholder="0" className="form-control" value={t12.income === 0 ? '' : t12.income} onChange={e => setT12({ ...t12, income: Number(e.target.value) })} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Route cost / mo</label>
                <input type="number" placeholder="0" className="form-control" value={t12.expenses === 0 ? '' : t12.expenses} onChange={e => setT12({ ...t12, expenses: Number(e.target.value) })} />
              </div>
            </div>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: '#64748b' }}>Route Profit:</span>
                <strong style={{ color: '#8b5cf6', fontSize: '1.1rem' }}>{INR(r12.profit)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Margin %:</span>
                <strong>{r12.profitMarginPct.toFixed(1)}%</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Tool 13 */}
        <div className="card" style={{ borderTop: '4px solid #06b6d4' }}>
          <div className="card-header">
            <div>
              <div className="card-title">Tool 13: Staff Contract Quote</div>
              <div className="card-subtitle">Base cost + Desired margin</div>
            </div>
            <span className="badge badge-info">Tool 13</span>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Staff salaries</label>
                <input type="number" placeholder="0" className="form-control" value={t13.staffSalary === 0 ? '' : t13.staffSalary} onChange={e => setT13({ ...t13, staffSalary: Number(e.target.value) })} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Vehicle cost</label>
                <input type="number" placeholder="0" className="form-control" value={t13.vehicleCost === 0 ? '' : t13.vehicleCost} onChange={e => setT13({ ...t13, vehicleCost: Number(e.target.value) })} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Extra expense</label>
                <input type="number" placeholder="0" className="form-control" value={t13.extraExp === 0 ? '' : t13.extraExp} onChange={e => setT13({ ...t13, extraExp: Number(e.target.value) })} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Margin %</label>
                <input type="number" placeholder="0" className="form-control" value={t13.margin === 0 ? '' : t13.margin} onChange={e => setT13({ ...t13, margin: Number(e.target.value) })} />
              </div>
            </div>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Contract Quote Price:</span>
                <strong style={{ color: '#06b6d4', fontSize: '1.1rem' }}>{INR(r13.contractPrice)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Tool 14 */}
        <div className="card" style={{ borderTop: '4px solid #ec4899' }}>
          <div className="card-header">
            <div>
              <div className="card-title">Tool 14: Fee Increase Calculator</div>
              <div className="card-subtitle">Impact of % increase on revenue</div>
            </div>
            <span className="badge badge-danger">Tool 14</span>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-4 mb-3">
                <label className="form-label">Current Fee</label>
                <input type="number" placeholder="0" className="form-control" value={t14.currentFee === 0 ? '' : t14.currentFee} onChange={e => setT14({ ...t14, currentFee: Number(e.target.value) })} />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">Increase %</label>
                <input type="number" placeholder="0" className="form-control" value={t14.increasePct === 0 ? '' : t14.increasePct} onChange={e => setT14({ ...t14, increasePct: Number(e.target.value) })} />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">Total Children</label>
                <input type="number" placeholder="0" className="form-control" value={t14.count === 0 ? '' : t14.count} onChange={e => setT14({ ...t14, count: Number(e.target.value) })} />
              </div>
            </div>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: '#64748b' }}>New Fee per child:</span>
                <strong>{INR(r14.newFee)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Added Monthly Revenue:</span>
                <strong style={{ color: '#ec4899', fontSize: '1.05rem' }}>+{INR(r14.additionalMonthlyRevenue)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Tool 15: Monthly Profit */}
        <div className="card" style={{ gridColumn: '1 / -1', background: 'linear-gradient(135deg, #059669, #047857)', color: '#fff', padding: 24, borderRadius: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
            <div>
              <div style={{ color: '#a7f3d0', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 700 }}>Tool 15: Overall Monthly Profit</div>
              <div style={{ fontSize: '2.4rem', fontWeight: 800, marginTop: 4 }}>{INR(r15.netProfit)}</div>
              <div style={{ color: '#d1fae5', fontSize: '0.88rem' }}>Profit Percentage: {r15.profitPct.toFixed(1)}%</div>
            </div>
            <div style={{ display: 'flex', gap: 14 }}>
              <div>
                <label style={{ fontSize: '0.78rem', color: '#a7f3d0' }}>Total Monthly Income</label>
                <input type="number" placeholder="0" className="form-control form-control-sm" value={t15.totalIncome === 0 ? '' : t15.totalIncome} onChange={e => setT15({ ...t15, totalIncome: Number(e.target.value) })} style={{ width: 140, background: '#065f46', color: '#fff', border: '1px solid #10b981' }} />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', color: '#a7f3d0' }}>Total Monthly Expenses</label>
                <input type="number" placeholder="0" className="form-control form-control-sm" value={t15.totalExpenses === 0 ? '' : t15.totalExpenses} onChange={e => setT15({ ...t15, totalExpenses: Number(e.target.value) })} style={{ width: 140, background: '#065f46', color: '#fff', border: '1px solid #10b981' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
