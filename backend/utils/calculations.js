/**
 * Reusable dynamic calculation functions for all 15 School Bus & Van Toolkit calculators.
 * Safely handles zero values, missing inputs, and invalid numbers without NaN/Infinity.
 */

export const toNum = (value, fallback = 0) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

export const toPositive = (value, fallback = 0) => {
  const num = toNum(value, fallback);
  return num > 0 ? num : 0;
};

export const round2 = (value) => {
  const num = toNum(value, 0);
  return Math.round((num + Number.EPSILON) * 100) / 100;
};

/** Tool 01: Route Distance & Trips per Day */
export function calcRouteDistance({
  oneWayKm = 0,
  depotKm = 0,
  tripsPerDay = 0,
  schoolDays = 0,
  depotTripsPerDay = 2,
} = {}) {
  const oneWay = toPositive(oneWayKm);
  const depot = toPositive(depotKm);
  const trips = toPositive(tripsPerDay);
  const days = toPositive(schoolDays);
  const depotTrips = toPositive(depotTripsPerDay);

  const dailyRouteKm = round2(oneWay * trips);
  const dailyDepotKm = round2(depot * depotTrips);
  const dailyKilometres = round2(dailyRouteKm + dailyDepotKm);
  const monthlyKilometres = round2(dailyKilometres * days);
  const totalMonthlyTrips = Math.round(trips * days);

  return {
    dailyRouteKm,
    dailyDepotKm,
    dailyKilometres,
    monthlyKilometres,
    totalMonthlyTrips,
  };
}

/** Tool 02: Diesel / CNG Cost per Month */
export function calcFuelCost({
  monthlyKilometres = 0,
  mileage = 0,
  fuelRate = 0,
} = {}) {
  const km = toPositive(monthlyKilometres);
  const mil = toPositive(mileage);
  const rate = toPositive(fuelRate);

  if (mil <= 0) {
    return {
      fuelConsumption: 0,
      monthlyFuelExpense: 0,
      fuelCostPerKm: 0,
      isValidMileage: false,
    };
  }

  const fuelConsumption = round2(km / mil);
  const monthlyFuelExpense = round2(fuelConsumption * rate);
  const fuelCostPerKm = km > 0 ? round2(monthlyFuelExpense / km) : round2(rate / mil);

  return {
    fuelConsumption,
    monthlyFuelExpense,
    fuelCostPerKm,
    isValidMileage: true,
  };
}

/** Tool 03: Driver & Attendant Salary */
export function calcStaffCost({
  driverSalary = 0,
  attendantSalary = 0,
  spareDriverExpenses = 0,
  otherAllowance = 0,
} = {}) {
  const driver = toPositive(driverSalary);
  const attendant = toPositive(attendantSalary);
  const spare = toPositive(spareDriverExpenses);
  const other = toPositive(otherAllowance);

  return {
    driverSalary: round2(driver),
    attendantSalary: round2(attendant),
    spareDriverExpenses: round2(spare),
    otherAllowance: round2(other),
    totalMonthlyStaffCost: round2(driver + attendant + spare + other),
  };
}

/** Tool 04: Vehicle EMI & Insurance per Month */
export function calcEmiInsurance({
  monthlyEmi = 0,
  annualInsurance = 0,
} = {}) {
  const emi = toPositive(monthlyEmi);
  const annualIns = toPositive(annualInsurance);
  const monthlyInsuranceCost = round2(annualIns / 12);

  return {
    monthlyEmi: round2(emi),
    annualInsurance: round2(annualIns),
    monthlyInsuranceCost,
    totalMonthlyFinanceCost: round2(emi + monthlyInsuranceCost),
  };
}

/** Tool 05: Maintenance & Tyre Cost */
export function calcMaintenanceTyre({
  repairExpenses = 0,
  maintenanceExpenses = 0,
  tyreReplacementCost = 0,
  tyreLifeMode = 'months', // 'months' or 'km'
  tyreLifeValue = 24,
  monthlyKilometres = 0,
} = {}) {
  const repair = toPositive(repairExpenses);
  const maint = toPositive(maintenanceExpenses);
  const tyreCost = toPositive(tyreReplacementCost);
  const life = toPositive(tyreLifeValue);
  const km = toPositive(monthlyKilometres);

  let monthlyTyreAllocation = 0;
  if (tyreCost > 0 && life > 0) {
    if (tyreLifeMode === 'km') {
      monthlyTyreAllocation = km > 0 ? round2((tyreCost / life) * km) : 0;
    } else {
      monthlyTyreAllocation = round2(tyreCost / life);
    }
  }

  return {
    repairExpenses: round2(repair),
    maintenanceExpenses: round2(maint),
    monthlyTyreAllocation,
    monthlyMaintenanceAllocation: round2(repair + maint + monthlyTyreAllocation),
  };
}

/** Tool 06: Papers and Yearly Fees */
export function calcPapersYearlyFees(items = []) {
  const normalized = (Array.isArray(items) ? items : []).map((item) => {
    const amount = toPositive(item.amount);
    const intervalMonths = toPositive(item.intervalMonths, 12);
    const monthlyAllocation = intervalMonths > 0 ? round2(amount / intervalMonths) : 0;
    return {
      name: item.name || 'Paperwork Fee',
      amount: round2(amount),
      intervalMonths,
      monthlyAllocation,
    };
  });

  const totalMonthlyPaperCost = round2(
    normalized.reduce((sum, item) => sum + item.monthlyAllocation, 0)
  );
  const annualizedTotal = round2(totalMonthlyPaperCost * 12);

  return {
    items: normalized,
    totalMonthlyPaperCost,
    annualizedTotal,
  };
}

/** Tool 07: Total Cost per Vehicle */
export function calcTotalVehicleCost({
  fuelCost = 0,
  staffCost = 0,
  emiCost = 0,
  insuranceCost = 0,
  maintenanceCost = 0,
  tyreCost = 0,
  papersCost = 0,
  monthlyKilometres = 0,
} = {}) {
  const breakdown = {
    fuelCost: round2(toPositive(fuelCost)),
    staffCost: round2(toPositive(staffCost)),
    emiCost: round2(toPositive(emiCost)),
    insuranceCost: round2(toPositive(insuranceCost)),
    maintenanceCost: round2(toPositive(maintenanceCost)),
    tyreCost: round2(toPositive(tyreCost)),
    papersCost: round2(toPositive(papersCost)),
  };

  const totalMonthlyVehicleCost = round2(
    Object.values(breakdown).reduce((sum, val) => sum + val, 0)
  );
  const fixedMonthlyCost = round2(
    breakdown.staffCost + breakdown.emiCost + breakdown.insuranceCost + breakdown.papersCost
  );
  const variableMonthlyCost = round2(
    breakdown.fuelCost + breakdown.maintenanceCost + breakdown.tyreCost
  );
  const km = toPositive(monthlyKilometres);
  const costPerKm = km > 0 ? round2(totalMonthlyVehicleCost / km) : null;

  return {
    ...breakdown,
    fixedMonthlyCost,
    variableMonthlyCost,
    totalMonthlyVehicleCost,
    costPerKm,
  };
}

/** Tool 08: Cost per Seat */
export function calcCostPerSeat({
  totalVehicleCost = 0,
  availableSeats = 0,
  occupiedSeats = 0,
} = {}) {
  const cost = toPositive(totalVehicleCost);
  const seats = Math.floor(toPositive(availableSeats));
  const occupied = Math.floor(toPositive(occupiedSeats));

  return {
    costPerAvailableSeat: seats > 0 ? round2(cost / seats) : null,
    costPerOccupiedSeat: occupied > 0 ? round2(cost / occupied) : null,
    occupancyPercent: seats > 0 ? round2((occupied / seats) * 100) : 0,
    emptySeats: Math.max(0, seats - occupied),
  };
}

/** Tool 09: Fee Calculator by Distance Slab */
export function calcFeeByDistanceSlab({
  routeCost = 0,
  desiredMarginPercent = 0,
  slabs = [],
} = {}) {
  const cost = toPositive(routeCost);
  const marginPct = toNum(desiredMarginPercent, 0);
  const targetRevenue = round2(cost * (1 + marginPct / 100));

  const validSlabs = (Array.isArray(slabs) ? slabs : []).map((s) => ({
    label: s.label || 'Slab',
    minKm: toPositive(s.minKm),
    maxKm: toPositive(s.maxKm),
    studentsCount: Math.floor(toPositive(s.studentsCount)),
    weight: toPositive(s.weight, 1),
  }));

  const totalStudents = validSlabs.reduce((sum, s) => sum + s.studentsCount, 0);
  const totalWeightedUnits = validSlabs.reduce(
    (sum, s) => sum + s.studentsCount * s.weight,
    0
  );

  const unitFee = totalWeightedUnits > 0 ? targetRevenue / totalWeightedUnits : 0;
  const averageCostPerChild = totalStudents > 0 ? round2(cost / totalStudents) : null;

  const calculatedSlabs = validSlabs.map((s) => {
    const suggestedMonthlyFee = totalWeightedUnits > 0 ? round2(unitFee * s.weight) : 0;
    const slabRevenue = round2(suggestedMonthlyFee * s.studentsCount);
    return {
      ...s,
      suggestedMonthlyFee,
      slabRevenue,
    };
  });

  return {
    totalStudents,
    targetRevenue,
    averageCostPerChild,
    slabs: calculatedSlabs,
  };
}

/** Tool 10: Student Fee Chart */
export function calcStudentFeeChart({
  distanceSlabFee = 0,
  isSecondChild = false,
  secondChildDiscountPercent = 0,
  isLate = false,
  latePaymentCharge = 0,
  additionalCharges = 0,
} = {}) {
  const base = toPositive(distanceSlabFee);
  const discPct = Math.min(100, toPositive(secondChildDiscountPercent));
  const discountAmount = isSecondChild ? round2((base * discPct) / 100) : 0;
  const discountedFee = round2(Math.max(0, base - discountAmount));
  const lateCharge = isLate ? round2(toPositive(latePaymentCharge)) : 0;
  const extra = round2(toPositive(additionalCharges));
  const netMonthlyFee = round2(discountedFee + lateCharge + extra);

  return {
    baseFee: round2(base),
    discountAmount,
    discountedFee,
    lateCharge,
    additionalCharges: extra,
    netMonthlyFee,
  };
}

/** Tool 11: Break-Even Students */
export function calcBreakEvenStudents({
  monthlyFixedCosts = 0,
  feePerStudent = 0,
  variableCostPerStudent = 0,
} = {}) {
  const fixed = toPositive(monthlyFixedCosts);
  const fee = toPositive(feePerStudent);
  const variable = toPositive(variableCostPerStudent);
  const contributionPerStudent = round2(fee - variable);

  if (contributionPerStudent <= 0) {
    return {
      valid: false,
      contributionPerStudent,
      breakEvenStudents: null,
      exactBreakEven: null,
      breakEvenRevenue: null,
    };
  }

  const exactBreakEven = round2(fixed / contributionPerStudent);
  const breakEvenStudents = Math.ceil(fixed / contributionPerStudent);
  const breakEvenRevenue = round2(breakEvenStudents * fee);

  return {
    valid: true,
    contributionPerStudent,
    exactBreakEven,
    breakEvenStudents,
    breakEvenRevenue,
  };
}

/** Tool 12: Route Profit Calculator */
export function calcRouteProfit({
  monthlyIncome = 0,
  monthlyExpenses = 0,
} = {}) {
  const income = toPositive(monthlyIncome);
  const expenses = toPositive(monthlyExpenses);
  const monthlyProfit = round2(income - expenses);
  const profitMargin = income > 0 ? round2((monthlyProfit / income) * 100) : null;

  return {
    monthlyIncome: round2(income),
    monthlyExpenses: round2(expenses),
    monthlyProfit,
    profitMargin,
  };
}

/** Tool 13: Staff Contract Quote */
export function calcStaffContractQuote({
  staffSalary = 0,
  vehicleCost = 0,
  additionalExpenses = 0,
  desiredMarginPercent = 0,
} = {}) {
  const staff = toPositive(staffSalary);
  const vehicle = toPositive(vehicleCost);
  const extra = toPositive(additionalExpenses);
  const marginPct = toNum(desiredMarginPercent, 0);

  const totalCost = round2(staff + vehicle + extra);
  const marginAmount = round2((totalCost * marginPct) / 100);
  const totalContractPrice = round2(totalCost + marginAmount);

  return {
    totalCost,
    marginAmount,
    totalContractPrice,
  };
}

/** Tool 14: Fee Increase Calculator */
export function calcFeeIncrease({
  currentFee = 0,
  mode = 'amount', // 'amount' or 'percent'
  increaseInput = 0,
  studentCount = 0,
} = {}) {
  const current = toPositive(currentFee);
  const input = toPositive(increaseInput);
  const students = Math.floor(toPositive(studentCount));

  let increaseAmount = 0;
  let percentageIncrease = 0;

  if (mode === 'percent') {
    percentageIncrease = round2(input);
    increaseAmount = round2((current * input) / 100);
  } else {
    increaseAmount = round2(input);
    percentageIncrease = current > 0 ? round2((input / current) * 100) : 0;
  }

  const newMonthlyFee = round2(current + increaseAmount);
  const additionalMonthlyRevenue = round2(increaseAmount * students);
  const additionalAnnualRevenue = round2(additionalMonthlyRevenue * 12);

  return {
    currentFee: round2(current),
    increaseAmount,
    percentageIncrease,
    newMonthlyFee,
    additionalMonthlyRevenue,
    additionalAnnualRevenue,
  };
}

/** Tool 15: Monthly Profit Calculator */
export function calcMonthlyProfit({
  feeIncome = 0,
  otherIncome = 0,
  fuelExpenses = 0,
  staffExpenses = 0,
  emiInsuranceExpenses = 0,
  maintenanceExpenses = 0,
  otherExpenses = 0,
} = {}) {
  const totalMonthlyIncome = round2(toPositive(feeIncome) + toPositive(otherIncome));
  const totalMonthlyExpenses = round2(
    toPositive(fuelExpenses) +
      toPositive(staffExpenses) +
      toPositive(emiInsuranceExpenses) +
      toPositive(maintenanceExpenses) +
      toPositive(otherExpenses)
  );
  const netProfit = round2(totalMonthlyIncome - totalMonthlyExpenses);
  const profitPercentage =
    totalMonthlyIncome > 0 ? round2((netProfit / totalMonthlyIncome) * 100) : null;

  return {
    totalMonthlyIncome,
    totalMonthlyExpenses,
    netProfit,
    profitPercentage,
  };
}
