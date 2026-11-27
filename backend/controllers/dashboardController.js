import Student from '../models/Student.js';
import Vehicle from '../models/Vehicle.js';
import Route from '../models/Route.js';
import Staff from '../models/Staff.js';
import FeePayment from '../models/FeePayment.js';
import Trip from '../models/Trip.js';
import FuelLog from '../models/FuelLog.js';
import MaintenanceLog from '../models/MaintenanceLog.js';
import StaffPayment from '../models/StaffPayment.js';
import Invoice from '../models/Invoice.js';
import Expense from '../models/Expense.js';
import Complaint from '../models/Complaint.js';
import Setting from '../models/Setting.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { calcStudentFeeChart, round2 } from '../utils/calculations.js';
import { seedSampleDataset, clearSampleDataset } from '../utils/seedSampleData.js';

const getMonthBounds = (monthStr) => {
  const [y, m] = monthStr.split('-').map(Number);
  return {
    start: new Date(Date.UTC(y, m - 1, 1)),
    end: new Date(Date.UTC(y, m, 1)),
  };
};

// ========================== SETTINGS ==========================
export const getSettings = async (req, res, next) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({});
    }
    return sendSuccess(res, 200, 'Settings retrieved', settings);
  } catch (err) {
    return next(err);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create(req.body);
    } else {
      Object.assign(settings, req.body);
      await settings.save();
    }
    return sendSuccess(res, 200, 'Settings saved successfully', settings);
  } catch (err) {
    return next(err);
  }
};

export const seedSampleData = async (req, res, next) => {
  try {
    const result = await seedSampleDataset();
    if (result.alreadySeeded) {
      return sendSuccess(res, 200, 'Sample dataset is already loaded.');
    }
    return sendSuccess(res, 201, 'Sample dataset loaded across all modules.');
  } catch (err) {
    return next(err);
  }
};

export const clearSampleData = async (req, res, next) => {
  try {
    await clearSampleDataset();
    return sendSuccess(res, 200, 'Sample dataset removed cleanly.');
  } catch (err) {
    return next(err);
  }
};

// ========================== DASHBOARD ==========================
export const getDashboardSummary = async (req, res, next) => {
  try {
    const currentMonth = req.query.month || new Date().toISOString().slice(0, 7);
    const { start, end } = getMonthBounds(currentMonth);

    const [
      totalStudents,
      totalVehicles,
      totalDrivers,
      totalRoutes,
      activeStudents,
      monthFeePayments,
      monthInvoices,
      monthDirectEntries,
      monthFuelLogs,
      monthMaintLogs,
      monthStaffPayments,
      recentPayments,
      upcomingServices,
      recentTrips,
      recentComplaints,
      settingsDoc,
    ] = await Promise.all([
      Student.countDocuments({ status: 'Active' }),
      Vehicle.countDocuments({ status: { $ne: 'Inactive' } }),
      Staff.countDocuments({ role: 'Driver', status: 'Active' }),
      Route.countDocuments({ status: 'Active' }),
      Student.find({ status: 'Active' }).populate('route', 'routeName').lean(),
      FeePayment.find({ feeMonth: currentMonth }).lean(),
      Invoice.find({ issueDate: { $gte: start, $lt: end } }).lean(),
      Expense.find({ date: { $gte: start, $lt: end } }).lean(),
      FuelLog.find({ date: { $gte: start, $lt: end } }).lean(),
      MaintenanceLog.find({ serviceDate: { $gte: start, $lt: end } }).lean(),
      StaffPayment.find({ payMonth: currentMonth }).lean(),
      FeePayment.find()
        .populate('student', 'studentId name')
        .sort({ paymentDate: -1, createdAt: -1 })
        .limit(5)
        .lean(),
      MaintenanceLog.find({ nextServiceDate: { $gte: new Date() } })
        .populate('vehicle', 'vehicleNumber vehicleType')
        .sort({ nextServiceDate: 1 })
        .limit(5)
        .lean(),
      Trip.find()
        .populate('route', 'routeName')
        .populate('vehicle', 'vehicleNumber')
        .sort({ tripDate: -1, createdAt: -1 })
        .limit(5)
        .lean(),
      Complaint.find({ status: { $ne: 'Closed' } })
        .populate('route', 'routeName')
        .sort({ complaintDate: -1 })
        .limit(5)
        .lean(),
      Setting.findOne().lean(),
    ]);

    const discountPct = settingsDoc?.secondChildDiscountPercent ?? 15;
    const feeDueDay = settingsDoc?.feeDueDay ?? 10;

    // Fee collection & pending calculation
    const monthlyFeeCollection = round2(
      monthFeePayments.reduce((s, p) => s + (p.amountPaid || 0), 0)
    );
    let totalExpectedFees = 0;
    const upcomingDueDates = [];

    activeStudents.forEach((stu) => {
      const calc = calcStudentFeeChart({
        distanceSlabFee: stu.monthlyFee,
        isSecondChild: stu.isSecondChild,
        secondChildDiscountPercent: discountPct,
      });
      const stuPaid = monthFeePayments
        .filter((p) => String(p.student) === String(stu._id))
        .reduce((s, p) => s + (p.amountPaid || 0), 0);
      const pending = round2(Math.max(0, calc.discountedFee - stuPaid));
      totalExpectedFees += calc.discountedFee;
      if (pending > 0) {
        upcomingDueDates.push({
          studentId: stu.studentId,
          studentName: stu.name,
          routeName: stu.route?.routeName || 'Unassigned',
          dueDate: `${currentMonth}-${String(feeDueDay).padStart(2, '0')}`,
          pendingAmount: pending,
        });
      }
    });

    const pendingFees = round2(Math.max(0, totalExpectedFees - monthlyFeeCollection));

    // Recognized Income & Expenses without double-counting
    const invoiceIncome = monthInvoices.reduce((s, inv) => s + (inv.paidAmount || 0), 0);
    const directIncome = monthDirectEntries
      .filter((e) => e.type === 'Income')
      .reduce((s, e) => s + (e.amount || 0), 0);
    const totalIncome = round2(monthlyFeeCollection + invoiceIncome + directIncome);

    const fuelTotal = monthFuelLogs.reduce((s, f) => s + (f.totalAmount || 0), 0);
    const maintTotal = monthMaintLogs.reduce((s, m) => s + (m.cost || 0), 0);
    const staffTotal = monthStaffPayments.reduce((s, sp) => s + (sp.paidAmount || 0), 0);
    const directExpTotal = monthDirectEntries
      .filter((e) => e.type === 'Expense')
      .reduce((s, e) => s + (e.amount || 0), 0);

    const monthlyExpenses = round2(fuelTotal + maintTotal + staffTotal + directExpTotal);
    const monthlyProfit = round2(totalIncome - monthlyExpenses);

    return sendSuccess(res, 200, 'Dashboard summary retrieved', {
      currentMonth,
      kpis: {
        totalStudents,
        totalVehicles,
        totalDrivers,
        totalRoutes,
        monthlyFeeCollection,
        pendingFees,
        monthlyExpenses,
        monthlyProfit,
      },
      recentPayments,
      upcomingDueDates: upcomingDueDates.slice(0, 6),
      maintenanceReminders: upcomingServices,
      recentTrips,
      recentComplaints,
    });
  } catch (err) {
    return next(err);
  }
};

export const getDashboardCharts = async (req, res, next) => {
  try {
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(d.toISOString().slice(0, 7));
    }

    const [
      allFees,
      allInvoices,
      allFuel,
      allMaint,
      allStaffPay,
      allExpenses,
      vehicles,
      routes,
      students,
      settingsDoc,
    ] = await Promise.all([
      FeePayment.find().lean(),
      Invoice.find().lean(),
      FuelLog.find().lean(),
      MaintenanceLog.find().lean(),
      StaffPayment.find().lean(),
      Expense.find().lean(),
      Vehicle.find().lean(),
      Route.find().populate('vehicle', 'vehicleNumber').lean(),
      Student.find({ status: 'Active' }).lean(),
      Setting.findOne().lean(),
    ]);

    const monthlyTrend = months.map((mKey) => {
      const { start, end } = getMonthBounds(mKey);
      const inBounds = (dt) => {
        const t = new Date(dt);
        return t >= start && t < end;
      };

      const feeInc = allFees
        .filter((f) => f.feeMonth === mKey)
        .reduce((s, f) => s + (f.amountPaid || 0), 0);
      const invInc = allInvoices
        .filter((inv) => inBounds(inv.issueDate))
        .reduce((s, inv) => s + (inv.paidAmount || 0), 0);
      const dirInc = allExpenses
        .filter((e) => e.type === 'Income' && inBounds(e.date))
        .reduce((s, e) => s + (e.amount || 0), 0);

      const fuelExp = allFuel
        .filter((f) => inBounds(f.date))
        .reduce((s, f) => s + (f.totalAmount || 0), 0);
      const maintExp = allMaint
        .filter((m) => inBounds(m.serviceDate))
        .reduce((s, m) => s + (m.cost || 0), 0);
      const staffExp = allStaffPay
        .filter((sp) => sp.payMonth === mKey)
        .reduce((s, sp) => s + (sp.paidAmount || 0), 0);
      const dirExp = allExpenses
        .filter((e) => e.type === 'Expense' && inBounds(e.date))
        .reduce((s, e) => s + (e.amount || 0), 0);

      const income = round2(feeInc + invInc + dirInc);
      const expenses = round2(fuelExp + maintExp + staffExp + dirExp);
      return {
        month: mKey,
        income,
        expenses,
        profit: round2(income - expenses),
      };
    });

    // Fee status breakdown for current month
    const currentMonth = now.toISOString().slice(0, 7);
    const discountPct = settingsDoc?.secondChildDiscountPercent ?? 15;
    let paidCount = 0;
    let partialCount = 0;
    let unpaidCount = 0;

    students.forEach((stu) => {
      const calc = calcStudentFeeChart({
        distanceSlabFee: stu.monthlyFee,
        isSecondChild: stu.isSecondChild,
        secondChildDiscountPercent: discountPct,
      });
      const paid = allFees
        .filter((f) => f.feeMonth === currentMonth && String(f.student) === String(stu._id))
        .reduce((s, f) => s + (f.amountPaid || 0), 0);
      if (paid >= calc.discountedFee && calc.discountedFee > 0) paidCount += 1;
      else if (paid > 0) partialCount += 1;
      else unpaidCount += 1;
    });

    const feeStatusDistribution = [
      { name: 'Paid', value: paidCount },
      { name: 'Partial', value: partialCount },
      { name: 'Unpaid', value: unpaidCount },
    ];

    // Vehicle-wise expenses (current month fuel + maintenance + direct + fixed monthly vehicle profile)
    const { start: cStart, end: cEnd } = getMonthBounds(currentMonth);
    const vehicleExpenses = vehicles.map((v) => {
      const fuel = allFuel
        .filter((f) => String(f.vehicle) === String(v._id) && new Date(f.date) >= cStart && new Date(f.date) < cEnd)
        .reduce((s, f) => s + (f.totalAmount || 0), 0);
      const maint = allMaint
        .filter((m) => String(m.vehicle) === String(v._id) && new Date(m.serviceDate) >= cStart && new Date(m.serviceDate) < cEnd)
        .reduce((s, m) => s + (m.cost || 0), 0);
      const direct = allExpenses
        .filter((e) => e.type === 'Expense' && String(e.vehicle) === String(v._id) && new Date(e.date) >= cStart && new Date(e.date) < cEnd)
        .reduce((s, e) => s + (e.amount || 0), 0);
      return {
        vehicle: v.vehicleNumber,
        fuel: round2(fuel),
        maintenance: round2(maint),
        other: round2(direct),
        total: round2(fuel + maint + direct),
      };
    });

    // Route-wise cost vs expected revenue
    const routeComparison = routes.map((r) => {
      const routeStudents = students.filter((s) => String(s.route) === String(r._id));
      const revenue = round2(routeStudents.reduce((s, st) => s + (st.monthlyFee || 0), 0));
      const directRouteExp = allExpenses
        .filter((e) => e.type === 'Expense' && String(e.route) === String(r._id))
        .reduce((s, e) => s + (e.amount || 0), 0);
      const vehicleFuel = r.vehicle
        ? allFuel
            .filter((f) => String(f.vehicle) === String(r.vehicle._id || r.vehicle))
            .reduce((s, f) => s + (f.totalAmount || 0), 0)
        : 0;
      return {
        route: r.routeName,
        revenue,
        cost: round2(directRouteExp + vehicleFuel),
      };
    });

    return sendSuccess(res, 200, 'Dashboard charts retrieved', {
      monthlyTrend,
      feeStatusDistribution,
      vehicleExpenses,
      routeComparison,
    });
  } catch (err) {
    return next(err);
  }
};

// ========================== REPORTS ==========================
export const getReportData = async (req, res, next) => {
  try {
    const { type } = req.params;
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const { start, end } = getMonthBounds(month);

    let rows = [];
    let summary = {};

    switch (type) {
      case 'monthly-income': {
        const fees = await FeePayment.find({ feeMonth: month }).populate('student', 'studentId name').lean();
        const invoices = await Invoice.find({ issueDate: { $gte: start, $lt: end }, paidAmount: { $gt: 0 } }).lean();
        const directInc = await Expense.find({ type: 'Income', date: { $gte: start, $lt: end } }).lean();
        rows = [
          ...fees.map((f) => ({
            Date: new Date(f.paymentDate).toISOString().slice(0, 10),
            Source: 'Student Fee',
            Reference: f.receiptNumber,
            Party: f.student?.name || 'Student',
            Mode: f.paymentMode,
            Amount: f.amountPaid,
          })),
          ...invoices.map((inv) => ({
            Date: new Date(inv.issueDate).toISOString().slice(0, 10),
            Source: 'Invoice Payment',
            Reference: inv.invoiceNumber,
            Party: inv.customerName,
            Mode: inv.paymentMode,
            Amount: inv.paidAmount,
          })),
          ...directInc.map((e) => ({
            Date: new Date(e.date).toISOString().slice(0, 10),
            Source: e.category,
            Reference: e.reference || '-',
            Party: e.description,
            Mode: e.paymentMode,
            Amount: e.amount,
          })),
        ];
        summary = { totalIncome: round2(rows.reduce((s, r) => s + r.Amount, 0)), count: rows.length };
        break;
      }

      case 'monthly-expense': {
        const [fuels, maints, staffPays, directs] = await Promise.all([
          FuelLog.find({ date: { $gte: start, $lt: end } }).populate('vehicle', 'vehicleNumber').lean(),
          MaintenanceLog.find({ serviceDate: { $gte: start, $lt: end } }).populate('vehicle', 'vehicleNumber').lean(),
          StaffPayment.find({ payMonth: month }).populate('staff', 'name role').lean(),
          Expense.find({ type: 'Expense', date: { $gte: start, $lt: end } }).lean(),
        ]);
        rows = [
          ...fuels.map((f) => ({
            Date: new Date(f.date).toISOString().slice(0, 10),
            Category: `Fuel (${f.fuelType})`,
            Detail: `${f.vehicle?.vehicleNumber || ''} - ${f.quantity} units`,
            Amount: f.totalAmount,
          })),
          ...maints.map((m) => ({
            Date: new Date(m.serviceDate).toISOString().slice(0, 10),
            Category: 'Maintenance',
            Detail: `${m.vehicle?.vehicleNumber || ''} - ${m.serviceType}`,
            Amount: m.cost,
          })),
          ...staffPays.map((sp) => ({
            Date: new Date(sp.paymentDate).toISOString().slice(0, 10),
            Category: `Staff ${sp.paymentType}`,
            Detail: `${sp.staff?.name || ''} (${sp.staff?.role || ''})`,
            Amount: sp.paidAmount,
          })),
          ...directs.map((d) => ({
            Date: new Date(d.date).toISOString().slice(0, 10),
            Category: d.category,
            Detail: d.description,
            Amount: d.amount,
          })),
        ];
        summary = { totalExpenses: round2(rows.reduce((s, r) => s + r.Amount, 0)), count: rows.length };
        break;
      }

      case 'profit-loss': {
        const [fees, invs, dirIncs, fuels, maints, staffPays, dirExps] = await Promise.all([
          FeePayment.find({ feeMonth: month }).lean(),
          Invoice.find({ issueDate: { $gte: start, $lt: end } }).lean(),
          Expense.find({ type: 'Income', date: { $gte: start, $lt: end } }).lean(),
          FuelLog.find({ date: { $gte: start, $lt: end } }).lean(),
          MaintenanceLog.find({ serviceDate: { $gte: start, $lt: end } }).lean(),
          StaffPayment.find({ payMonth: month }).lean(),
          Expense.find({ type: 'Expense', date: { $gte: start, $lt: end } }).lean(),
        ]);
        const feeTotal = round2(fees.reduce((s, f) => s + f.amountPaid, 0));
        const invTotal = round2(invs.reduce((s, i) => s + i.paidAmount, 0));
        const otherIncTotal = round2(dirIncs.reduce((s, e) => s + e.amount, 0));
        const fuelTotal = round2(fuels.reduce((s, f) => s + f.totalAmount, 0));
        const maintTotal = round2(maints.reduce((s, m) => s + m.cost, 0));
        const staffTotal = round2(staffPays.reduce((s, p) => s + p.paidAmount, 0));
        const otherExpTotal = round2(dirExps.reduce((s, e) => s + e.amount, 0));

        const totalIncome = round2(feeTotal + invTotal + otherIncTotal);
        const totalExpenses = round2(fuelTotal + maintTotal + staffTotal + otherExpTotal);
        const netProfit = round2(totalIncome - totalExpenses);

        rows = [
          { Section: 'Income', Item: 'Student Fee Collection', Amount: feeTotal },
          { Section: 'Income', Item: 'Invoice Payments', Amount: invTotal },
          { Section: 'Income', Item: 'Other Direct Income', Amount: otherIncTotal },
          { Section: 'Expense', Item: 'Fuel (Diesel / CNG)', Amount: fuelTotal },
          { Section: 'Expense', Item: 'Maintenance & Service', Amount: maintTotal },
          { Section: 'Expense', Item: 'Driver & Attendant Payments', Amount: staffTotal },
          { Section: 'Expense', Item: 'Direct & Other Expenses', Amount: otherExpTotal },
        ];
        summary = {
          totalIncome,
          totalExpenses,
          netProfit,
          profitMarginPercent: totalIncome > 0 ? round2((netProfit / totalIncome) * 100) : 0,
        };
        break;
      }

      case 'student-fee':
      case 'pending-fee': {
        const students = await Student.find({ status: 'Active' }).populate('route', 'routeName').lean();
        const fees = await FeePayment.find({ feeMonth: month }).lean();
        const settings = (await Setting.findOne().lean()) || { secondChildDiscountPercent: 15 };

        rows = students
          .map((stu) => {
            const calc = calcStudentFeeChart({
              distanceSlabFee: stu.monthlyFee,
              isSecondChild: stu.isSecondChild,
              secondChildDiscountPercent: settings.secondChildDiscountPercent || 0,
            });
            const paid = round2(
              fees.filter((f) => String(f.student) === String(stu._id)).reduce((s, f) => s + f.amountPaid, 0)
            );
            const pending = round2(Math.max(0, calc.discountedFee - paid));
            const status = paid >= calc.discountedFee && calc.discountedFee > 0 ? 'Paid' : paid > 0 ? 'Partial' : 'Unpaid';
            return {
              StudentID: stu.studentId,
              Student: stu.name,
              Parent: stu.parentName,
              Phone: stu.contactNumber,
              Route: stu.route?.routeName || '-',
              ExpectedFee: calc.discountedFee,
              Paid: paid,
              Pending: pending,
              Status: status,
            };
          })
          .filter((r) => (type === 'pending-fee' ? r.Pending > 0 : true));

        summary = {
          students: rows.length,
          totalExpected: round2(rows.reduce((s, r) => s + r.ExpectedFee, 0)),
          totalPaid: round2(rows.reduce((s, r) => s + r.Paid, 0)),
          totalPending: round2(rows.reduce((s, r) => s + r.Pending, 0)),
        };
        break;
      }

      case 'vehicle-expense': {
        const vehicles = await Vehicle.find().lean();
        const fuels = await FuelLog.find({ date: { $gte: start, $lt: end } }).lean();
        const maints = await MaintenanceLog.find({ serviceDate: { $gte: start, $lt: end } }).lean();
        const directs = await Expense.find({ type: 'Expense', date: { $gte: start, $lt: end } }).lean();

        rows = vehicles.map((v) => {
          const fSum = round2(fuels.filter((f) => String(f.vehicle) === String(v._id)).reduce((s, x) => s + x.totalAmount, 0));
          const mSum = round2(maints.filter((m) => String(m.vehicle) === String(v._id)).reduce((s, x) => s + x.cost, 0));
          const dSum = round2(directs.filter((d) => String(d.vehicle) === String(v._id)).reduce((s, x) => s + x.amount, 0));
          return {
            VehicleID: v.vehicleId,
            Number: v.vehicleNumber,
            Type: v.vehicleType,
            FuelCost: fSum,
            MaintenanceCost: mSum,
            DirectExpenses: dSum,
            TotalLoggedCost: round2(fSum + mSum + dSum),
          };
        });
        summary = { totalVehicleExpense: round2(rows.reduce((s, r) => s + r.TotalLoggedCost, 0)) };
        break;
      }

      case 'route-profitability': {
        const routes = await Route.find().populate('vehicle', 'vehicleNumber').lean();
        const students = await Student.find({ status: 'Active' }).lean();
        const fuels = await FuelLog.find({ date: { $gte: start, $lt: end } }).lean();
        const directs = await Expense.find({ type: 'Expense', date: { $gte: start, $lt: end } }).lean();

        rows = routes.map((r) => {
          const rStudents = students.filter((s) => String(s.route) === String(r._id));
          const expectedIncome = round2(rStudents.reduce((s, st) => s + st.monthlyFee, 0));
          const vFuel = r.vehicle
            ? fuels.filter((f) => String(f.vehicle) === String(r.vehicle._id)).reduce((s, x) => s + x.totalAmount, 0)
            : 0;
          const rDir = directs.filter((d) => String(d.route) === String(r._id)).reduce((s, x) => s + x.amount, 0);
          const expenses = round2(vFuel + rDir);
          const profit = round2(expectedIncome - expenses);
          return {
            RouteID: r.routeId,
            RouteName: r.routeName,
            Vehicle: r.vehicle?.vehicleNumber || 'Unassigned',
            Students: rStudents.length,
            MonthlyKm: r.monthlyKilometres,
            ExpectedIncome: expectedIncome,
            LoggedExpenses: expenses,
            EstimatedProfit: profit,
          };
        });
        break;
      }

      case 'fuel-consumption': {
        const fuels = await FuelLog.find({ date: { $gte: start, $lt: end } }).populate('vehicle', 'vehicleNumber').lean();
        rows = fuels.map((f) => ({
          Date: new Date(f.date).toISOString().slice(0, 10),
          Vehicle: f.vehicle?.vehicleNumber || '-',
          FuelType: f.fuelType,
          DistanceKm: f.kmSinceLastFill,
          Quantity: f.quantity,
          Rate: f.unitRate,
          TotalCost: f.totalAmount,
          Mileage: f.calculatedMileage,
        }));
        summary = {
          totalQuantity: round2(rows.reduce((s, r) => s + r.Quantity, 0)),
          totalFuelCost: round2(rows.reduce((s, r) => s + r.TotalCost, 0)),
        };
        break;
      }

      case 'maintenance': {
        const maints = await MaintenanceLog.find({ serviceDate: { $gte: start, $lt: end } }).populate('vehicle', 'vehicleNumber').lean();
        rows = maints.map((m) => ({
          Date: new Date(m.serviceDate).toISOString().slice(0, 10),
          Vehicle: m.vehicle?.vehicleNumber || '-',
          ServiceType: m.serviceType,
          Description: m.description,
          Cost: m.cost,
          NextServiceDate: m.nextServiceDate ? new Date(m.nextServiceDate).toISOString().slice(0, 10) : '-',
        }));
        summary = { totalMaintenanceCost: round2(rows.reduce((s, r) => s + r.Cost, 0)) };
        break;
      }

      case 'driver-salary': {
        const staffPays = await StaffPayment.find({ payMonth: month }).populate('staff', 'staffId name role').lean();
        rows = staffPays.map((sp) => ({
          Date: new Date(sp.paymentDate).toISOString().slice(0, 10),
          StaffID: sp.staff?.staffId || '-',
          Name: sp.staff?.name || '-',
          Role: sp.staff?.role || '-',
          Type: sp.paymentType,
          Mode: sp.paymentMode,
          AmountPaid: sp.paidAmount,
        }));
        summary = { totalStaffPaid: round2(rows.reduce((s, r) => s + r.AmountPaid, 0)) };
        break;
      }

      case 'trip': {
        const trips = await Trip.find({ tripDate: { $gte: start, $lt: end } })
          .populate('route', 'routeName')
          .populate('vehicle', 'vehicleNumber')
          .lean();
        rows = trips.map((t) => ({
          Date: new Date(t.tripDate).toISOString().slice(0, 10),
          Route: t.route?.routeName || '-',
          Vehicle: t.vehicle?.vehicleNumber || '-',
          TripType: t.tripType,
          StartKm: t.startOdometer,
          EndKm: t.endOdometer,
          TotalKm: t.totalKilometres,
          Students: t.childrenOnBoard,
          DelayMin: t.delayMinutes,
        }));
        summary = {
          totalTrips: rows.length,
          totalKilometres: round2(rows.reduce((s, r) => s + r.TotalKm, 0)),
        };
        break;
      }

      default:
        break;
    }

    return sendSuccess(res, 200, 'Report generated', {
      type,
      month,
      rows,
      summary,
    });
  } catch (err) {
    return next(err);
  }
};
