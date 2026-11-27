import React, { useState } from 'react';
import PageHeader from '../components/common/PageHeader';
import {
  calcRouteDailyMonthlyKm,
  calcFuelCost,
  calcStaffSalary,
  calcEmiInsurance,
  calcMaintenanceTyre,
  calcPapersYearlyFees,
  calcTotalVehicleCost,
  calcCostPerSeat,
} from '../utils/calculations';

const INR = (v) => '₹' + Number(v || 0).toLocaleString('en-IN');

export default function RouteCostSheetPage() {
  // Tool 01 Inputs (Route Distance & Trips)
  const [t1, setT1] = useState({ oneWayKm: 0, depotKm: 0, tripsPerDay: 0, schoolDaysPerMonth: 0 });
  const r1 = calcRouteDailyMonthlyKm(t1);

  // Tool 02 Inputs (Fuel: Diesel / CNG)
  const [t2, setT2] = useState({ mileage: 0, fuelPrice: 0 });
  const r2 = calcFuelCost({ monthlyKm: r1.monthlyKm, mileage: t2.mileage, fuelPricePerUnit: t2.fuelPrice });

  // Tool 03 Inputs (Staff Salary)
  const [t3, setT3] = useState({ driverSalary: 0, attendantSalary: 0, spareDriver: 0 });
  const r3 = calcStaffSalary({
    driverSalary: t3.driverSalary,
    attendantSalary: t3.attendantSalary,
    spareDriverSalary: t3.spareDriver,
    numSpareDrivers: 0,
  });

  // Tool 04 Inputs (EMI & Insurance)
  const [t4, setT4] = useState({ monthlyEmi: 0, annualInsurance: 0 });
  const r4 = calcEmiInsurance(t4);

  // Tool 05 Inputs (Maintenance & Tyres)
  const [t5, setT5] = useState({ monthlyRepair: 0, tyreSetCost: 0, tyreLifeMonths: 0 });
  const r5 = calcMaintenanceTyre(t5);

  // Tool 06 Inputs (Papers & Yearly Fees)
  const [papers, setPapers] = useState([]);
  const r6 = calcPapersYearlyFees({ items: papers });

  // Tool 07 Inputs (Total Vehicle Cost)
  const r7 = calcTotalVehicleCost({
    monthlyFuelCost: r2.monthlyFuelCost,
    totalStaffCost: r3.totalStaffCost,
    totalMonthlyFinanceCost: r4.totalMonthlyFinanceCost,
    totalMonthlyMaintenance: r5.totalMonthlyMaintenance,
    papersMonthly: r6.monthlyTotal,
    otherMonthly: 0,
  });

  // Tool 08 Inputs (Cost per Seat)
  const [t8, setT8] = useState({ totalSeats: 0, occupiedSeats: 0 });
  const r8 = calcCostPerSeat({
    totalMonthlyCost: r7.totalMonthlyCost,
    totalSeats: t8.totalSeats || 1,
    occupiedSeats: t8.occupiedSeats || 1,
  });

  const addPaper = () => {
    setPapers([...papers, { name: '', amount: 0, frequencyMonths: 12 }]);
  };

  const updatePaper = (index, field, value) => {
    const updated = [...papers];
    updated[index][field] = field === 'name' ? value : Number(value);
    setPapers(updated);
  };

  const removePaper = (index) => {
    setPapers(papers.filter((_, i) => i !== index));
  };

  return (
    <div>
      <PageHeader
        title="Sheet 01: Route & Cost"
        subtitle="PDF Toolkit: Tools 1 to 8 — Automatic route km, fuel, staff, EMI, upkeep, papers and cost per seat"
        icon="🚌"
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
        {/* Tool 01 */}
        <div className="card" style={{ borderTop: '4px solid #2563eb' }}>
          <div className="card-header">
            <div>
              <div className="card-title">Tool 01: Route Distance &amp; Trips</div>
              <div className="card-subtitle">Daily &amp; monthly kilometres</div>
            </div>
            <span className="badge badge-royal">Tool 01</span>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Km one way</label>
                <input type="number" placeholder="0" className="form-control" value={t1.oneWayKm === 0 ? '' : t1.oneWayKm} onChange={e => setT1({ ...t1, oneWayKm: Number(e.target.value) })} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Depot km a day</label>
                <input type="number" placeholder="0" className="form-control" value={t1.depotKm === 0 ? '' : t1.depotKm} onChange={e => setT1({ ...t1, depotKm: Number(e.target.value) })} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Trips a day</label>
                <input type="number" placeholder="0" className="form-control" value={t1.tripsPerDay === 0 ? '' : t1.tripsPerDay} onChange={e => setT1({ ...t1, tripsPerDay: Number(e.target.value) })} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">School days/month</label>
                <input type="number" placeholder="0" className="form-control" value={t1.schoolDaysPerMonth === 0 ? '' : t1.schoolDaysPerMonth} onChange={e => setT1({ ...t1, schoolDaysPerMonth: Number(e.target.value) })} />
              </div>
            </div>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: '#64748b' }}>Km a day:</span>
                <strong>{r1.dailyTotal} km</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Km a month:</span>
                <strong style={{ color: '#2563eb', fontSize: '1.05rem' }}>{r1.monthlyKm} km</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Tool 02 */}
        <div className="card" style={{ borderTop: '4px solid #10b981' }}>
          <div className="card-header">
            <div>
              <div className="card-title">Tool 02: Diesel / CNG Cost</div>
              <div className="card-subtitle">Linked to km from Tool 01</div>
            </div>
            <span className="badge badge-success">Tool 02</span>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Fuel Rate (₹/litre or kg)</label>
                <input type="number" placeholder="0" className="form-control" value={t2.fuelPrice === 0 ? '' : t2.fuelPrice} onChange={e => setT2({ ...t2, fuelPrice: Number(e.target.value) })} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Mileage (km/L or kg)</label>
                <input type="number" placeholder="0" className="form-control" value={t2.mileage === 0 ? '' : t2.mileage} onChange={e => setT2({ ...t2, mileage: Number(e.target.value) })} />
              </div>
            </div>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: '#64748b' }}>Fuel ₹ a km:</span>
                <strong>{INR(r2.fuelCostPerKm)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Monthly Fuel Cost:</span>
                <strong style={{ color: '#10b981', fontSize: '1.05rem' }}>{INR(r2.monthlyFuelCost)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Tool 03 */}
        <div className="card" style={{ borderTop: '4px solid #f59e0b' }}>
          <div className="card-header">
            <div>
              <div className="card-title">Tool 03: Driver &amp; Attendant Salary</div>
              <div className="card-subtitle">Pay by Vehicle Class</div>
            </div>
            <span className="badge badge-warning">Tool 03</span>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-4 mb-3">
                <label className="form-label">Driver ₹</label>
                <input type="number" placeholder="0" className="form-control" value={t3.driverSalary === 0 ? '' : t3.driverSalary} onChange={e => setT3({ ...t3, driverSalary: Number(e.target.value) })} />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">Attendant ₹</label>
                <input type="number" placeholder="0" className="form-control" value={t3.attendantSalary === 0 ? '' : t3.attendantSalary} onChange={e => setT3({ ...t3, attendantSalary: Number(e.target.value) })} />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">Spare Driver ₹</label>
                <input type="number" placeholder="0" className="form-control" value={t3.spareDriver === 0 ? '' : t3.spareDriver} onChange={e => setT3({ ...t3, spareDriver: Number(e.target.value) })} />
              </div>
            </div>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Salaries a Month:</span>
                <strong style={{ color: '#f59e0b', fontSize: '1.05rem' }}>{INR(r3.totalStaffCost)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Tool 04 */}
        <div className="card" style={{ borderTop: '4px solid #8b5cf6' }}>
          <div className="card-header">
            <div>
              <div className="card-title">Tool 04: Vehicle EMI &amp; Insurance</div>
              <div className="card-subtitle">Monthly finance allocation</div>
            </div>
            <span className="badge badge-navy">Tool 04</span>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">EMI a month (₹)</label>
                <input type="number" placeholder="0" className="form-control" value={t4.monthlyEmi === 0 ? '' : t4.monthlyEmi} onChange={e => setT4({ ...t4, monthlyEmi: Number(e.target.value) })} />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Insurance a year (₹)</label>
                <input type="number" placeholder="0" className="form-control" value={t4.annualInsurance === 0 ? '' : t4.annualInsurance} onChange={e => setT4({ ...t4, annualInsurance: Number(e.target.value) })} />
              </div>
            </div>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>EMI + Insurance a month:</span>
                <strong style={{ color: '#8b5cf6', fontSize: '1.05rem' }}>{INR(r4.totalMonthlyFinanceCost)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Tool 05 */}
        <div className="card" style={{ borderTop: '4px solid #06b6d4' }}>
          <div className="card-header">
            <div>
              <div className="card-title">Tool 05: Maintenance &amp; Tyres</div>
              <div className="card-subtitle">Repairs and tyre replacements</div>
            </div>
            <span className="badge badge-info">Tool 05</span>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-4 mb-3">
                <label className="form-label">Repairs a month</label>
                <input type="number" placeholder="0" className="form-control" value={t5.monthlyRepair === 0 ? '' : t5.monthlyRepair} onChange={e => setT5({ ...t5, monthlyRepair: Number(e.target.value) })} />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">Tyre set ₹</label>
                <input type="number" placeholder="0" className="form-control" value={t5.tyreSetCost === 0 ? '' : t5.tyreSetCost} onChange={e => setT5({ ...t5, tyreSetCost: Number(e.target.value) })} />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">Tyre life (months)</label>
                <input type="number" placeholder="0" className="form-control" value={t5.tyreLifeMonths === 0 ? '' : t5.tyreLifeMonths} onChange={e => setT5({ ...t5, tyreLifeMonths: Number(e.target.value) })} />
              </div>
            </div>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Total Upkeep a month:</span>
                <strong style={{ color: '#06b6d4', fontSize: '1.05rem' }}>{INR(r5.totalMonthlyMaintenance)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Tool 06 */}
        <div className="card" style={{ borderTop: '4px solid #ec4899' }}>
          <div className="card-header">
            <div>
              <div className="card-title">Tool 06: Papers &amp; Yearly Fees</div>
              <div className="card-subtitle">Spread actual fees over months</div>
            </div>
            <span className="badge badge-danger">Tool 06</span>
          </div>
          <div className="card-body">
            {papers.length > 0 ? (
              papers.map((p, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 10, marginBottom: 8, alignItems: 'center' }}>
                  <input className="form-control form-control-sm" placeholder="Paper name" value={p.name} onChange={e => updatePaper(idx, 'name', e.target.value)} />
                  <input type="number" className="form-control form-control-sm" placeholder="₹ Amount" value={p.amount === 0 ? '' : p.amount} onChange={e => updatePaper(idx, 'amount', e.target.value)} style={{ width: 100 }} />
                  <input type="number" className="form-control form-control-sm" placeholder="Months" value={p.frequencyMonths === 0 ? '' : p.frequencyMonths} onChange={e => updatePaper(idx, 'frequencyMonths', e.target.value)} style={{ width: 80 }} />
                  <button className="btn btn-sm btn-danger" onClick={() => removePaper(idx)}>✕</button>
                </div>
              ))
            ) : (
              <p style={{ color: '#64748b', fontSize: '0.85rem' }}>No papers or tax entries. Click below to add.</p>
            )}
            <button className="btn btn-sm btn-outline-primary mb-2" onClick={addPaper}>+ Add Fee Paper</button>
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0', marginTop: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Papers a month:</span>
                <strong style={{ color: '#ec4899', fontSize: '1.05rem' }}>{INR(r6.monthlyTotal)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Tool 07 & 08 Combined Master Result */}
        <div className="card" style={{ gridColumn: '1 / -1', background: 'linear-gradient(135deg, #0f172a, #1e293b)', color: '#fff', padding: 24, borderRadius: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
            <div>
              <div style={{ color: '#94a3b8', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 700 }}>Tool 07 Result</div>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#38bdf8', marginTop: 4 }}>{INR(r7.totalMonthlyCost)}</div>
              <div style={{ color: '#94a3b8', fontSize: '0.82rem' }}>Total Cost per Vehicle / Month</div>
            </div>

            <div>
              <div style={{ color: '#94a3b8', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 700 }}>Tool 08: Vehicle Capacity</div>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>Total Seats</label>
                  <input type="number" placeholder="0" className="form-control form-control-sm" value={t8.totalSeats === 0 ? '' : t8.totalSeats} onChange={e => setT8({ ...t8, totalSeats: Number(e.target.value) })} style={{ width: 80, background: '#334155', color: '#fff', border: '1px solid #475569' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>Occupied</label>
                  <input type="number" placeholder="0" className="form-control form-control-sm" value={t8.occupiedSeats === 0 ? '' : t8.occupiedSeats} onChange={e => setT8({ ...t8, occupiedSeats: Number(e.target.value) })} style={{ width: 80, background: '#334155', color: '#fff', border: '1px solid #475569' }} />
                </div>
              </div>
            </div>

            <div>
              <div style={{ color: '#94a3b8', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 700 }}>Tool 08: Cost per Seat</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#4ade80', marginTop: 4 }}>{INR(r8.costPerOccupiedSeat)}</div>
              <div style={{ color: '#94a3b8', fontSize: '0.82rem' }}>per occupied child/month ({INR(r8.costPerSeat)} per total seat)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
