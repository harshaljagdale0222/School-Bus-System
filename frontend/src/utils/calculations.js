// ============================================================
// All 15 Calculator Functions (Frontend Mirror of Backend)
// ============================================================

const safe = (n) => (isNaN(n) || !isFinite(n) ? 0 : n);
const div = (a, b) => (b === 0 ? 0 : safe(a / b));

// Tool 01 – Route Distance & Trips per Day
export function calcRouteDailyMonthlyKm({
  oneWayKm = 0,
  depotKm = 0,
  tripsPerDay = 2,
  schoolDaysPerMonth = 26,
}) {
  const dailyRouteKm = oneWayKm * tripsPerDay;
  const dailyTotal = dailyRouteKm + depotKm;
  const monthlyKm = dailyTotal * schoolDaysPerMonth;
  return { dailyRouteKm: safe(dailyRouteKm), dailyTotal: safe(dailyTotal), monthlyKm: safe(monthlyKm) };
}

// Tool 02 – Diesel / CNG Cost per Month
export function calcFuelCost({
  monthlyKm = 0,
  mileage = 1,
  fuelPricePerUnit = 0,
}) {
  const fuelUnits = div(monthlyKm, mileage);
  const monthlyFuelCost = safe(fuelUnits * fuelPricePerUnit);
  const fuelCostPerKm = div(fuelPricePerUnit, mileage);
  return { fuelUnits: safe(fuelUnits), monthlyFuelCost, fuelCostPerKm: safe(fuelCostPerKm) };
}

// Tool 03 – Driver & Attendant Salary
export function calcStaffSalary({
  driverSalary = 0,
  attendantSalary = 0,
  spareDriverSalary = 0,
  numSpareDrivers = 0,
}) {
  const totalStaffCost = safe(driverSalary + attendantSalary + spareDriverSalary * numSpareDrivers);
  return { totalStaffCost };
}

// Tool 04 – EMI & Insurance per Month
export function calcEmiInsurance({
  monthlyEmi = 0,
  annualInsurance = 0,
}) {
  const monthlyInsurance = div(annualInsurance, 12);
  const totalMonthlyFinanceCost = safe(monthlyEmi + monthlyInsurance);
  return { monthlyInsurance: safe(monthlyInsurance), totalMonthlyFinanceCost };
}

// Tool 05 – Maintenance & Tyre Cost
export function calcMaintenanceTyre({
  monthlyRepair = 0,
  tyreSetCost = 0,
  tyreLifeMonths = 1,
}) {
  const monthlyTyreCost = div(tyreSetCost, tyreLifeMonths);
  const totalMonthlyMaintenance = safe(monthlyRepair + monthlyTyreCost);
  return { monthlyTyreCost: safe(monthlyTyreCost), totalMonthlyMaintenance };
}

// Tool 06 – Papers & Yearly Fees
export function calcPapersYearlyFees({ items = [] }) {
  // items: [{ name, amount, frequencyMonths }]
  const monthlyTotal = items.reduce((sum, item) => {
    const freq = item.frequencyMonths > 0 ? item.frequencyMonths : 12;
    return sum + div(item.amount, freq);
  }, 0);
  return { monthlyTotal: safe(monthlyTotal) };
}

// Tool 07 – Total Cost per Vehicle
export function calcTotalVehicleCost({
  monthlyFuelCost = 0,
  totalStaffCost = 0,
  totalMonthlyFinanceCost = 0,
  totalMonthlyMaintenance = 0,
  papersMonthly = 0,
  otherMonthly = 0,
}) {
  const total = safe(
    monthlyFuelCost + totalStaffCost + totalMonthlyFinanceCost + totalMonthlyMaintenance + papersMonthly + otherMonthly
  );
  return { totalMonthlyCost: total };
}

// Tool 08 – Cost per Seat
export function calcCostPerSeat({
  totalMonthlyCost = 0,
  totalSeats = 1,
  occupiedSeats = 1,
}) {
  const costPerSeat = div(totalMonthlyCost, totalSeats);
  const costPerOccupiedSeat = div(totalMonthlyCost, occupiedSeats);
  return { costPerSeat: safe(costPerSeat), costPerOccupiedSeat: safe(costPerOccupiedSeat) };
}

// Tool 09 – Fee by Distance Slab
export function calcFeeByDistanceSlab({
  slabs = [],
  routeMonthlyCost = 0,
  profitMarginPct = 10,
}) {
  // slabs: [{ label, distanceKm, studentCount }]
  const totalWeightedKm = slabs.reduce((s, sl) => s + sl.distanceKm * sl.studentCount, 0);
  return slabs.map((sl) => {
    const proportion = div(sl.distanceKm * sl.studentCount, totalWeightedKm);
    const slabCost = safe(proportion * routeMonthlyCost);
    const baseFeePerStudent = div(slabCost, sl.studentCount);
    const feeWithMargin = safe(baseFeePerStudent * (1 + profitMarginPct / 100));
    return { ...sl, slabCost: safe(slabCost), baseFeePerStudent: safe(baseFeePerStudent), feeWithMargin: safe(feeWithMargin) };
  });
}

// Tool 10 – Student Fee Chart
export function calcStudentFeeChart({
  baseFee = 0,
  secondChildDiscountPct = 0,
  lateFeeAmount = 0,
  additionalCharges = 0,
}) {
  const secondChildFee = safe(baseFee * (1 - secondChildDiscountPct / 100));
  const totalWithLate = safe(baseFee + lateFeeAmount + additionalCharges);
  return { secondChildFee, totalWithLate };
}

// Tool 11 – Break-Even Students
export function calcBreakEven({
  totalMonthlyCost = 0,
  avgFeePerStudent = 1,
}) {
  const breakEvenStudents = Math.ceil(div(totalMonthlyCost, avgFeePerStudent));
  return { breakEvenStudents: safe(breakEvenStudents) };
}

// Tool 12 – Route Profit Calculator
export function calcRouteProfit({
  totalMonthlyIncome = 0,
  totalMonthlyExpense = 0,
}) {
  const profit = safe(totalMonthlyIncome - totalMonthlyExpense);
  const profitMarginPct = totalMonthlyIncome === 0 ? 0 : safe((profit / totalMonthlyIncome) * 100);
  return { profit, profitMarginPct };
}

// Tool 13 – Staff Contract Quote
export function calcStaffContractQuote({
  staffSalaryTotal = 0,
  vehicleCost = 0,
  additionalExpenses = 0,
  desiredMarginPct = 10,
}) {
  const baseCost = safe(staffSalaryTotal + vehicleCost + additionalExpenses);
  const contractPrice = safe(baseCost * (1 + desiredMarginPct / 100));
  const marginAmount = safe(contractPrice - baseCost);
  return { baseCost, contractPrice, marginAmount };
}

// Tool 14 – Fee Increase Calculator
export function calcFeeIncrease({
  currentFee = 0,
  increasePct = 0,
  totalStudents = 0,
}) {
  const newFee = safe(currentFee * (1 + increasePct / 100));
  const increaseAmount = safe(newFee - currentFee);
  const additionalMonthlyRevenue = safe(increaseAmount * totalStudents);
  return { newFee, increaseAmount, additionalMonthlyRevenue };
}

// Tool 15 – Monthly Profit Calculator
export function calcMonthlyProfit({
  totalMonthlyIncome = 0,
  totalMonthlyExpenses = 0,
}) {
  const netProfit = safe(totalMonthlyIncome - totalMonthlyExpenses);
  const profitPct = totalMonthlyIncome === 0 ? 0 : safe((netProfit / totalMonthlyIncome) * 100);
  return { netProfit, profitPct };
}
