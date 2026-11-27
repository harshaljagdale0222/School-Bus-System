import React, { useState } from 'react';
import {
  calcRouteDailyMonthlyKm,
  calcFuelCost,
  calcStaffSalary,
  calcEmiInsurance,
  calcMaintenanceTyre,
  calcPapersYearlyFees,
  calcTotalVehicleCost,
  calcCostPerSeat,
  calcFeeByDistanceSlab,
  calcStudentFeeChart,
  calcBreakEven,
  calcRouteProfit,
  calcStaffContractQuote,
  calcFeeIncrease,
  calcMonthlyProfit,
} from '../utils/calculations';
import PageHeader from '../components/common/PageHeader';

const INR = (v) => '₹' + Number(v || 0).toLocaleString('en-IN');

const tools = [
  'Route Distance & Trips', 'Fuel Cost', 'Staff Salary',
  'EMI & Insurance', 'Maintenance & Tyre', 'Papers & Yearly Fees',
  'Total Vehicle Cost', 'Cost per Seat', 'Fee by Distance Slab',
  'Student Fee Chart', 'Break-Even Students', 'Route Profit',
  'Staff Contract Quote', 'Fee Increase', 'Monthly Profit',
];

function ResultBox({ label, value, highlight = false }) {
  return (
    <div style={{
      background: highlight ? 'linear-gradient(135deg, #1e293b, #0f172a)' : '#f8fafc',
      color: highlight ? '#fff' : '#0f172a',
      border: highlight ? 'none' : '1px solid #e2e8f0',
      borderRadius: 12, padding: '14px 18px', margin: '10px 0', display: 'flex',
      justifyContent: 'space-between', alignItems: 'center',
      boxShadow: highlight ? '0 4px 12px rgba(15, 23, 42, 0.15)' : 'none'
    }}>
      <span style={{ fontSize: 13, fontWeight: 500, color: highlight ? '#94a3b8' : '#64748b' }}>{label}</span>
      <strong style={{ fontSize: 16, fontWeight: 700 }}>{value}</strong>
    </div>
  );
}

function Num({ label, value, onChange, min = 0, step = 1, placeholder = '0' }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input
        type="number"
        className="form-control"
        min={min}
        step={step}
        placeholder={placeholder}
        value={value === 0 ? '' : value}
        onChange={e => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
      />
    </div>
  );
}

// Tool 01: Route Distance
function Tool01() {
  const [v, setV] = useState({ oneWayKm: 0, depotKm: 0, tripsPerDay: 0, schoolDaysPerMonth: 0 });
  const r = calcRouteDailyMonthlyKm(v);
  return (
    <div className="row">
      <div className="col-md-6">
        <Num label="One-way Route Distance (km)" value={v.oneWayKm} onChange={x => setV({ ...v, oneWayKm: x })} />
        <Num label="Depot Distance per Day (km)" value={v.depotKm} onChange={x => setV({ ...v, depotKm: x })} />
        <Num label="Trips per Day" value={v.tripsPerDay} onChange={x => setV({ ...v, tripsPerDay: x })} />
        <Num label="School Days per Month" value={v.schoolDaysPerMonth} onChange={x => setV({ ...v, schoolDaysPerMonth: x })} />
      </div>
      <div className="col-md-6">
        <ResultBox label="Daily Route KM" value={`${r.dailyRouteKm} km`} />
        <ResultBox label="Daily Total KM (incl. depot)" value={`${r.dailyTotal} km`} />
        <ResultBox label="Monthly Total KM" value={`${r.monthlyKm} km`} highlight />
      </div>
    </div>
  );
}

// Tool 02: Fuel Cost
function Tool02() {
  const [v, setV] = useState({ monthlyKm: 0, mileage: 0, fuelPricePerUnit: 0 });
  const r = calcFuelCost(v);
  return (
    <div className="row">
      <div className="col-md-6">
        <Num label="Monthly KM" value={v.monthlyKm} onChange={x => setV({ ...v, monthlyKm: x })} />
        <Num label="Mileage (km per litre/kg)" value={v.mileage} onChange={x => setV({ ...v, mileage: x })} step={0.1} />
        <Num label="Fuel Price per Litre/kg (₹)" value={v.fuelPricePerUnit} onChange={x => setV({ ...v, fuelPricePerUnit: x })} step={0.5} />
      </div>
      <div className="col-md-6">
        <ResultBox label="Fuel Units Required" value={`${r.fuelUnits.toFixed(2)} L/kg`} />
        <ResultBox label="Fuel Cost per KM" value={INR(r.fuelCostPerKm)} />
        <ResultBox label="Monthly Fuel Cost" value={INR(r.monthlyFuelCost)} highlight />
      </div>
    </div>
  );
}

// Tool 03: Staff Salary
function Tool03() {
  const [v, setV] = useState({ driverSalary: 0, attendantSalary: 0, spareDriverSalary: 0, numSpareDrivers: 0 });
  const r = calcStaffSalary(v);
  return (
    <div className="row">
      <div className="col-md-6">
        <Num label="Driver Monthly Salary (₹)" value={v.driverSalary} onChange={x => setV({ ...v, driverSalary: x })} />
        <Num label="Attendant Monthly Salary (₹)" value={v.attendantSalary} onChange={x => setV({ ...v, attendantSalary: x })} />
        <Num label="Spare Driver Salary (₹)" value={v.spareDriverSalary} onChange={x => setV({ ...v, spareDriverSalary: x })} />
        <Num label="Number of Spare Drivers" value={v.numSpareDrivers} onChange={x => setV({ ...v, numSpareDrivers: x })} />
      </div>
      <div className="col-md-6">
        <ResultBox label="Total Monthly Staff Cost" value={INR(r.totalStaffCost)} highlight />
      </div>
    </div>
  );
}

// Tool 04: EMI & Insurance
function Tool04() {
  const [v, setV] = useState({ monthlyEmi: 0, annualInsurance: 0 });
  const r = calcEmiInsurance(v);
  return (
    <div className="row">
      <div className="col-md-6">
        <Num label="Monthly EMI (₹)" value={v.monthlyEmi} onChange={x => setV({ ...v, monthlyEmi: x })} />
        <Num label="Annual Insurance (₹)" value={v.annualInsurance} onChange={x => setV({ ...v, annualInsurance: x })} />
      </div>
      <div className="col-md-6">
        <ResultBox label="Monthly Insurance Cost" value={INR(r.monthlyInsurance)} />
        <ResultBox label="Total Monthly Finance Cost" value={INR(r.totalMonthlyFinanceCost)} highlight />
      </div>
    </div>
  );
}

// Tool 05: Maintenance & Tyre
function Tool05() {
  const [v, setV] = useState({ monthlyRepair: 0, tyreSetCost: 0, tyreLifeMonths: 0 });
  const r = calcMaintenanceTyre(v);
  return (
    <div className="row">
      <div className="col-md-6">
        <Num label="Monthly Repair & Maintenance (₹)" value={v.monthlyRepair} onChange={x => setV({ ...v, monthlyRepair: x })} />
        <Num label="Tyre Set Cost (₹)" value={v.tyreSetCost} onChange={x => setV({ ...v, tyreSetCost: x })} />
        <Num label="Tyre Life (months)" value={v.tyreLifeMonths} onChange={x => setV({ ...v, tyreLifeMonths: x })} />
      </div>
      <div className="col-md-6">
        <ResultBox label="Monthly Tyre Cost" value={INR(r.monthlyTyreCost)} />
        <ResultBox label="Total Monthly Maintenance" value={INR(r.totalMonthlyMaintenance)} highlight />
      </div>
    </div>
  );
}

// Tool 06: Papers & Yearly Fees
function Tool06() {
  const [items, setItems] = useState([]);
  const r = calcPapersYearlyFees({ items });
  const update = (i, field, val) => {
    const updated = [...items];
    updated[i] = { ...updated[i], [field]: field === 'name' ? val : Number(val) };
    setItems(updated);
  };
  const add = () => setItems([...items, { name: '', amount: 0, frequencyMonths: 12 }]);
  const remove = (i) => setItems(items.filter((_, idx) => idx !== i));
  return (
    <div>
      {items.length > 0 ? (
        <div className="table-responsive mb-3">
          <table className="table table-sm">
            <thead><tr><th>Item Name</th><th>Amount (₹)</th><th>Every (months)</th><th></th></tr></thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={i}>
                  <td><input className="form-control form-control-sm" placeholder="e.g. Road Tax" value={item.name} onChange={e => update(i, 'name', e.target.value)} /></td>
                  <td><input type="number" className="form-control form-control-sm" placeholder="0" value={item.amount === 0 ? '' : item.amount} onChange={e => update(i, 'amount', e.target.value === '' ? 0 : Number(e.target.value))} /></td>
                  <td><input type="number" className="form-control form-control-sm" placeholder="12" value={item.frequencyMonths === 0 ? '' : item.frequencyMonths} onChange={e => update(i, 'frequencyMonths', e.target.value === '' ? 0 : Number(e.target.value))} min={1} /></td>
                  <td><button className="btn btn-sm btn-danger" onClick={() => remove(i)}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: 16 }}>No fee items added yet. Click below to add taxes, permits or insurance fees.</p>
      )}
      <button className="btn btn-sm btn-outline-primary mb-3" onClick={add}>+ Add Fee Item</button>
      <ResultBox label="Monthly Allocation for Papers & Fees" value={INR(r.monthlyTotal)} highlight />
    </div>
  );
}

// Tool 07: Total Vehicle Cost
function Tool07() {
  const [v, setV] = useState({
    monthlyFuelCost: 0, totalStaffCost: 0, totalMonthlyFinanceCost: 0,
    totalMonthlyMaintenance: 0, papersMonthly: 0, otherMonthly: 0,
  });
  const r = calcTotalVehicleCost(v);
  const labels = {
    monthlyFuelCost: 'Monthly Fuel Cost (₹)',
    totalStaffCost: 'Staff Salary Total (₹)',
    totalMonthlyFinanceCost: 'EMI + Insurance (₹)',
    totalMonthlyMaintenance: 'Maintenance + Tyre (₹)',
    papersMonthly: 'Papers & Permits (₹)',
    otherMonthly: 'Other Monthly (₹)',
  };
  return (
    <div className="row">
      <div className="col-md-6">
        {Object.entries(labels).map(([key, label]) => (
          <Num key={key} label={label} value={v[key]} onChange={x => setV({ ...v, [key]: x })} />
        ))}
      </div>
      <div className="col-md-6">
        {Object.entries(v).map(([key, val]) => (
          <ResultBox key={key} label={labels[key]} value={INR(val)} />
        ))}
        <ResultBox label="Total Monthly Vehicle Cost" value={INR(r.totalMonthlyCost)} highlight />
      </div>
    </div>
  );
}

// Tool 08: Cost per Seat
function Tool08() {
  const [v, setV] = useState({ totalMonthlyCost: 0, totalSeats: 0, occupiedSeats: 0 });
  const r = calcCostPerSeat(v);
  return (
    <div className="row">
      <div className="col-md-6">
        <Num label="Total Monthly Vehicle Cost (₹)" value={v.totalMonthlyCost} onChange={x => setV({ ...v, totalMonthlyCost: x })} />
        <Num label="Total Seats in Vehicle" value={v.totalSeats} onChange={x => setV({ ...v, totalSeats: x })} min={1} />
        <Num label="Occupied Seats (actual students)" value={v.occupiedSeats} onChange={x => setV({ ...v, occupiedSeats: x })} min={1} />
      </div>
      <div className="col-md-6">
        <ResultBox label="Cost per Available Seat" value={INR(r.costPerSeat)} />
        <ResultBox label="Cost per Occupied Seat" value={INR(r.costPerOccupiedSeat)} highlight />
      </div>
    </div>
  );
}

// Tool 09: Fee by Distance Slab
function Tool09() {
  const [profitMarginPct, setProfitMarginPct] = useState(0);
  const [routeMonthlyCost, setRouteMonthlyCost] = useState(0);
  const [slabs, setSlabs] = useState([]);
  const results = calcFeeByDistanceSlab({ slabs, routeMonthlyCost, profitMarginPct });
  const updateSlab = (i, field, val) => {
    const updated = [...slabs];
    updated[i] = { ...updated[i], [field]: field === 'label' ? val : Number(val) };
    setSlabs(updated);
  };
  return (
    <div>
      <div className="row mb-3">
        <div className="col-md-6">
          <Num label="Route Monthly Cost (₹)" value={routeMonthlyCost} onChange={setRouteMonthlyCost} />
          <Num label="Desired Profit Margin (%)" value={profitMarginPct} onChange={setProfitMarginPct} step={0.5} />
        </div>
      </div>
      {slabs.length > 0 ? (
        <div className="table-responsive mb-3">
          <table className="table table-sm table-bordered">
            <thead style={{ background: '#f1f5f9', color: '#334155' }}>
              <tr><th>Slab Label</th><th>Avg Distance (km)</th><th>Students</th><th>Slab Cost</th><th>Base Fee/Student</th><th>Fee with Margin</th></tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={i}>
                  <td><input className="form-control form-control-sm" placeholder="e.g. 0-3 km" value={slabs[i].label} onChange={e => updateSlab(i, 'label', e.target.value)} /></td>
                  <td><input type="number" className="form-control form-control-sm" placeholder="0" value={slabs[i].distanceKm === 0 ? '' : slabs[i].distanceKm} onChange={e => updateSlab(i, 'distanceKm', e.target.value === '' ? 0 : Number(e.target.value))} /></td>
                  <td><input type="number" className="form-control form-control-sm" placeholder="0" value={slabs[i].studentCount === 0 ? '' : slabs[i].studentCount} onChange={e => updateSlab(i, 'studentCount', e.target.value === '' ? 0 : Number(e.target.value))} /></td>
                  <td><strong>{INR(r.slabCost)}</strong></td>
                  <td>{INR(r.baseFeePerStudent)}</td>
                  <td><strong style={{ color: '#15803d' }}>{INR(r.feeWithMargin)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: 16 }}>No distance slabs configured. Click below to add slabs.</p>
      )}
      <button className="btn btn-sm btn-outline-primary" onClick={() => setSlabs([...slabs, { label: '', distanceKm: 0, studentCount: 0 }])}>+ Add Distance Slab</button>
    </div>
  );
}

// Tool 10: Student Fee Chart
function Tool10() {
  const [v, setV] = useState({ baseFee: 0, secondChildDiscountPct: 0, lateFeeAmount: 0, additionalCharges: 0 });
  const r = calcStudentFeeChart(v);
  return (
    <div className="row">
      <div className="col-md-6">
        <Num label="Base Monthly Fee (₹)" value={v.baseFee} onChange={x => setV({ ...v, baseFee: x })} />
        <Num label="2nd Child Discount (%)" value={v.secondChildDiscountPct} onChange={x => setV({ ...v, secondChildDiscountPct: x })} step={0.5} />
        <Num label="Late Payment Fee (₹)" value={v.lateFeeAmount} onChange={x => setV({ ...v, lateFeeAmount: x })} />
        <Num label="Additional Charges (₹)" value={v.additionalCharges} onChange={x => setV({ ...v, additionalCharges: x })} />
      </div>
      <div className="col-md-6">
        <ResultBox label="Regular Fee" value={INR(v.baseFee)} />
        <ResultBox label="2nd Child Fee" value={INR(r.secondChildFee)} />
        <ResultBox label="Total (with late fee + extras)" value={INR(r.totalWithLate)} highlight />
      </div>
    </div>
  );
}

// Tool 11: Break-Even
function Tool11() {
  const [v, setV] = useState({ totalMonthlyCost: 0, avgFeePerStudent: 0 });
  const r = calcBreakEven(v);
  return (
    <div className="row">
      <div className="col-md-6">
        <Num label="Total Monthly Vehicle Cost (₹)" value={v.totalMonthlyCost} onChange={x => setV({ ...v, totalMonthlyCost: x })} />
        <Num label="Average Fee per Student (₹)" value={v.avgFeePerStudent} onChange={x => setV({ ...v, avgFeePerStudent: x })} min={1} />
      </div>
      <div className="col-md-6">
        <ResultBox label="Minimum Students to Break Even" value={`${r.breakEvenStudents} students`} highlight />
      </div>
    </div>
  );
}

// Tool 12: Route Profit
function Tool12() {
  const [v, setV] = useState({ totalMonthlyIncome: 0, totalMonthlyExpense: 0 });
  const r = calcRouteProfit(v);
  return (
    <div className="row">
      <div className="col-md-6">
        <Num label="Total Monthly Income (₹)" value={v.totalMonthlyIncome} onChange={x => setV({ ...v, totalMonthlyIncome: x })} />
        <Num label="Total Monthly Expense (₹)" value={v.totalMonthlyExpense} onChange={x => setV({ ...v, totalMonthlyExpense: x })} />
      </div>
      <div className="col-md-6">
        <ResultBox label="Monthly Profit" value={INR(r.profit)} highlight />
        <ResultBox label="Profit Margin %" value={`${r.profitMarginPct.toFixed(1)}%`} />
      </div>
    </div>
  );
}

// Tool 13: Contract Quote
function Tool13() {
  const [v, setV] = useState({ staffSalaryTotal: 0, vehicleCost: 0, additionalExpenses: 0, desiredMarginPct: 0 });
  const r = calcStaffContractQuote(v);
  return (
    <div className="row">
      <div className="col-md-6">
        <Num label="Staff Salary Total (₹)" value={v.staffSalaryTotal} onChange={x => setV({ ...v, staffSalaryTotal: x })} />
        <Num label="Vehicle Operating Cost (₹)" value={v.vehicleCost} onChange={x => setV({ ...v, vehicleCost: x })} />
        <Num label="Additional Expenses (₹)" value={v.additionalExpenses} onChange={x => setV({ ...v, additionalExpenses: x })} />
        <Num label="Desired Margin (%)" value={v.desiredMarginPct} onChange={x => setV({ ...v, desiredMarginPct: x })} step={0.5} />
      </div>
      <div className="col-md-6">
        <ResultBox label="Base Cost" value={INR(r.baseCost)} />
        <ResultBox label="Margin Amount" value={INR(r.marginAmount)} />
        <ResultBox label="Contract Quote Price" value={INR(r.contractPrice)} highlight />
      </div>
    </div>
  );
}

// Tool 14: Fee Increase
function Tool14() {
  const [v, setV] = useState({ currentFee: 0, increasePct: 0, totalStudents: 0 });
  const r = calcFeeIncrease(v);
  return (
    <div className="row">
      <div className="col-md-6">
        <Num label="Current Monthly Fee (₹)" value={v.currentFee} onChange={x => setV({ ...v, currentFee: x })} />
        <Num label="Fee Increase (%)" value={v.increasePct} onChange={x => setV({ ...v, increasePct: x })} step={0.5} />
        <Num label="Total Students" value={v.totalStudents} onChange={x => setV({ ...v, totalStudents: x })} />
      </div>
      <div className="col-md-6">
        <ResultBox label="New Monthly Fee" value={INR(r.newFee)} />
        <ResultBox label="Increase Amount per Student" value={INR(r.increaseAmount)} />
        <ResultBox label="Additional Monthly Revenue" value={INR(r.additionalMonthlyRevenue)} highlight />
      </div>
    </div>
  );
}

// Tool 15: Monthly Profit
function Tool15() {
  const [v, setV] = useState({ totalMonthlyIncome: 0, totalMonthlyExpenses: 0 });
  const r = calcMonthlyProfit(v);
  return (
    <div className="row">
      <div className="col-md-6">
        <Num label="Total Monthly Income (₹)" value={v.totalMonthlyIncome} onChange={x => setV({ ...v, totalMonthlyIncome: x })} />
        <Num label="Total Monthly Expenses (₹)" value={v.totalMonthlyExpenses} onChange={x => setV({ ...v, totalMonthlyExpenses: x })} />
      </div>
      <div className="col-md-6">
        <ResultBox label="Net Monthly Profit" value={INR(r.netProfit)} highlight />
        <ResultBox label="Profit Percentage" value={`${r.profitPct.toFixed(1)}%`} />
      </div>
    </div>
  );
}

const toolComponents = [
  Tool01, Tool02, Tool03, Tool04, Tool05, Tool06, Tool07, Tool08,
  Tool09, Tool10, Tool11, Tool12, Tool13, Tool14, Tool15,
];

export default function CalculatorsPage() {
  const [active, setActive] = useState(0);
  const ActiveTool = toolComponents[active];

  return (
    <div>
      <PageHeader
        title="15 Cost & Fee Calculators"
        subtitle="Dynamic calculators — enter your actual figures to calculate costs, fees and profitability"
        icon="🧮"
      />
      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 24, alignItems: 'flex-start' }}>
        <div style={{ width: 260, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 6, background: '#fff', padding: 12, borderRadius: 16, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          {tools.map((name, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', textAlign: 'left', padding: '10px 14px',
                borderRadius: 10, border: 'none', cursor: 'pointer', transition: 'all 0.2s ease',
                background: active === i ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' : 'transparent',
                color: active === i ? '#fff' : '#334155',
                fontWeight: active === i ? 600 : 500, fontSize: 13,
                boxShadow: active === i ? '0 4px 10px rgba(37, 99, 235, 0.25)' : 'none'
              }}
            >
              <span>{name}</span>
              <span style={{ fontSize: 11, opacity: active === i ? 0.9 : 0.4, fontWeight: 700 }}>#{String(i + 1).padStart(2, '0')}</span>
            </button>
          ))}
        </div>
        <div style={{ flex: 1, background: '#fff', borderRadius: 16, padding: 32, border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', minWidth: 320 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: 16, marginBottom: 24 }}>
            <h5 style={{ color: '#0f172a', margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>
              <span style={{ color: '#2563eb', marginRight: 8 }}>Tool {String(active + 1).padStart(2, '0')}:</span> {tools[active]}
            </h5>
          </div>
          <ActiveTool />
        </div>
      </div>
    </div>
  );
}
