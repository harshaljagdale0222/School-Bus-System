import Student from '../models/Student.js';
import FeePayment from '../models/FeePayment.js';
import Trip from '../models/Trip.js';
import FuelLog from '../models/FuelLog.js';
import MaintenanceLog from '../models/MaintenanceLog.js';
import Staff from '../models/Staff.js';
import StaffAttendance from '../models/StaffAttendance.js';
import StaffPayment from '../models/StaffPayment.js';
import Invoice from '../models/Invoice.js';
import Expense from '../models/Expense.js';
import Complaint from '../models/Complaint.js';
import Setting from '../models/Setting.js';
import { generateNextCode } from '../utils/idGenerator.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { calcStudentFeeChart, round2 } from '../utils/calculations.js';

// ========================== KIT 1: FEE PAYMENTS ==========================
export const getFeePayments = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.feeMonth) filter.feeMonth = req.query.feeMonth;
    if (req.query.student) filter.student = req.query.student;

    const payments = await FeePayment.find(filter)
      .populate({
        path: 'student',
        select: 'studentId name classGrade parentName contactNumber monthlyFee isSecondChild route',
        populate: { path: 'route', select: 'routeName' },
      })
      .sort({ paymentDate: -1, createdAt: -1 })
      .lean();

    // Compute per-(student, feeMonth) cumulative status without overwriting payment history
    const activeStudents = await Student.find({ status: 'Active' })
      .populate('route', 'routeName')
      .lean();
    const targetMonth = req.query.feeMonth || new Date().toISOString().slice(0, 7);
    const settings = (await Setting.findOne().lean()) || { secondChildDiscountPercent: 15 };

    const monthPayments = await FeePayment.find({ feeMonth: targetMonth }).lean();

    const ledger = activeStudents.map((stu) => {
      const stuPayments = monthPayments.filter((p) => String(p.student) === String(stu._id));
      const calc = calcStudentFeeChart({
        distanceSlabFee: stu.monthlyFee,
        isSecondChild: stu.isSecondChild,
        secondChildDiscountPercent: settings.secondChildDiscountPercent || 0,
      });
      const extraChargesTotal = stuPayments.reduce(
        (s, p) => s + (p.lateFee || 0) + (p.additionalCharges || 0),
        0
      );
      const totalDue = round2(calc.discountedFee + extraChargesTotal);
      const totalPaid = round2(stuPayments.reduce((s, p) => s + (p.amountPaid || 0), 0));
      const pendingAmount = round2(Math.max(0, totalDue - totalPaid));

      let status = 'Unpaid';
      if (totalPaid >= totalDue && totalDue > 0) status = 'Paid';
      else if (totalPaid > 0 && pendingAmount > 0) status = 'Partial';

      return {
        studentId: stu._id,
        studentCode: stu.studentId,
        studentName: stu.name,
        parentName: stu.parentName,
        contactNumber: stu.contactNumber,
        routeName: stu.route?.routeName || 'Unassigned',
        routeId: stu.route?._id || null,
        feeMonth: targetMonth,
        baseFee: stu.monthlyFee,
        discount: calc.discountAmount,
        extraCharges: extraChargesTotal,
        totalDue,
        totalPaid,
        pendingAmount,
        status,
        paymentCount: stuPayments.length,
      };
    });

    return sendSuccess(res, 200, 'Fee payments and ledger retrieved', {
      payments,
      ledger,
      feeMonth: targetMonth,
    });
  } catch (err) {
    return next(err);
  }
};

export const createFeePayment = async (req, res, next) => {
  try {
    const {
      student,
      feeMonth,
      amountPaid,
      lateFee = 0,
      additionalCharges = 0,
      paymentMode = 'Cash',
      paymentDate,
      notes = '',
    } = req.body;

    if (!student || !feeMonth) {
      return sendError(res, 400, 'Student and fee month (YYYY-MM) are required.');
    }
    if (Number(amountPaid) < 0) {
      return sendError(res, 400, 'Payment amount cannot be negative.');
    }

    const stuDoc = await Student.findById(student);
    if (!stuDoc) return sendError(res, 404, 'Student not found');

    const settings = (await Setting.findOne().lean()) || { secondChildDiscountPercent: 15 };
    const feeCalc = calcStudentFeeChart({
      distanceSlabFee: stuDoc.monthlyFee,
      isSecondChild: stuDoc.isSecondChild,
      secondChildDiscountPercent: settings.secondChildDiscountPercent || 0,
      isLate: Number(lateFee) > 0,
      latePaymentCharge: Number(lateFee) || 0,
      additionalCharges: Number(additionalCharges) || 0,
    });

    const receiptNumber = await generateNextCode(FeePayment, 'receiptNumber', 'RCPT', 4);
    const payment = await FeePayment.create({
      receiptNumber,
      student,
      feeMonth,
      baseFee: feeCalc.baseFee,
      secondChildDiscount: feeCalc.discountAmount,
      lateFee: feeCalc.lateCharge,
      additionalCharges: feeCalc.additionalCharges,
      netFeeDue: feeCalc.netMonthlyFee,
      amountPaid: Number(amountPaid),
      paymentDate: paymentDate || new Date(),
      paymentMode,
      notes,
    });

    const populated = await FeePayment.findById(payment._id).populate(
      'student',
      'studentId name parentName'
    );
    return sendSuccess(res, 201, 'Fee payment recorded successfully', populated);
  } catch (err) {
    return next(err);
  }
};

export const deleteFeePayment = async (req, res, next) => {
  try {
    const deleted = await FeePayment.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, 'Fee payment not found');
    return sendSuccess(res, 200, 'Fee payment deleted');
  } catch (err) {
    return next(err);
  }
};

// ========================== KIT 2: ROUTE & TRIP LOG ==========================
export const getTrips = async (req, res, next) => {
  try {
    const trips = await Trip.find()
      .populate('route', 'routeId routeName')
      .populate('vehicle', 'vehicleId vehicleNumber vehicleType')
      .sort({ tripDate: -1, createdAt: -1 });
    return sendSuccess(res, 200, 'Trips retrieved', trips);
  } catch (err) {
    return next(err);
  }
};

export const createTrip = async (req, res, next) => {
  try {
    const { startOdometer, endOdometer, vehicle } = req.body;
    const start = Number(startOdometer);
    const end = Number(endOdometer);

    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end < 0) {
      return sendError(res, 400, 'Valid non-negative odometer readings are required.');
    }
    if (end < start) {
      return sendError(
        res,
        400,
        'Ending odometer reading cannot be lower than starting odometer reading (negative distance rejected).'
      );
    }

    const totalKilometres = round2(end - start);
    let odometerWarning = '';

    const lastTrip = await Trip.findOne({ vehicle }).sort({ tripDate: -1, createdAt: -1 }).lean();
    if (lastTrip && start < lastTrip.endOdometer) {
      odometerWarning = `Warning: Start odometer (${start} km) is lower than previous recorded end odometer (${lastTrip.endOdometer} km).`;
    }

    const trip = await Trip.create({
      ...req.body,
      startOdometer: start,
      endOdometer: end,
      totalKilometres,
      odometerWarning,
    });

    const populated = await Trip.findById(trip._id)
      .populate('route', 'routeId routeName')
      .populate('vehicle', 'vehicleId vehicleNumber vehicleType');

    return sendSuccess(
      res,
      201,
      odometerWarning ? `Trip saved with warning: ${odometerWarning}` : 'Trip logged successfully',
      populated
    );
  } catch (err) {
    return next(err);
  }
};

export const deleteTrip = async (req, res, next) => {
  try {
    const deleted = await Trip.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, 'Trip not found');
    return sendSuccess(res, 200, 'Trip deleted');
  } catch (err) {
    return next(err);
  }
};

// ========================== KIT 3: FUEL & MAINTENANCE LOGS ==========================
export const getFuelLogs = async (req, res, next) => {
  try {
    const logs = await FuelLog.find()
      .populate('vehicle', 'vehicleId vehicleNumber vehicleType fuelType')
      .sort({ date: -1, createdAt: -1 });
    return sendSuccess(res, 200, 'Fuel logs retrieved', logs);
  } catch (err) {
    return next(err);
  }
};

export const createFuelLog = async (req, res, next) => {
  try {
    const km = Number(req.body.kmSinceLastFill || 0);
    const qty = Number(req.body.quantity);
    const rate = Number(req.body.unitRate);

    if (!Number.isFinite(qty) || qty <= 0) {
      return sendError(res, 400, 'Fuel quantity must be greater than zero.');
    }
    if (!Number.isFinite(rate) || rate < 0 || km < 0) {
      return sendError(res, 400, 'Distance and fuel rate cannot be negative.');
    }

    const totalAmount = round2(qty * rate);
    const calculatedMileage = km > 0 ? round2(km / qty) : 0;

    const log = await FuelLog.create({
      ...req.body,
      kmSinceLastFill: km,
      quantity: qty,
      unitRate: rate,
      totalAmount,
      calculatedMileage,
    });

    const populated = await FuelLog.findById(log._id).populate(
      'vehicle',
      'vehicleId vehicleNumber vehicleType fuelType'
    );
    return sendSuccess(res, 201, 'Fuel fill logged successfully', populated);
  } catch (err) {
    return next(err);
  }
};

export const deleteFuelLog = async (req, res, next) => {
  try {
    const deleted = await FuelLog.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, 'Fuel log not found');
    return sendSuccess(res, 200, 'Fuel log deleted');
  } catch (err) {
    return next(err);
  }
};

export const getMaintenanceLogs = async (req, res, next) => {
  try {
    const logs = await MaintenanceLog.find()
      .populate('vehicle', 'vehicleId vehicleNumber vehicleType')
      .sort({ serviceDate: -1, createdAt: -1 });
    return sendSuccess(res, 200, 'Maintenance logs retrieved', logs);
  } catch (err) {
    return next(err);
  }
};

export const createMaintenanceLog = async (req, res, next) => {
  try {
    if (Number(req.body.cost) < 0) {
      return sendError(res, 400, 'Service cost cannot be negative.');
    }
    const log = await MaintenanceLog.create(req.body);
    const populated = await MaintenanceLog.findById(log._id).populate(
      'vehicle',
      'vehicleId vehicleNumber vehicleType'
    );
    return sendSuccess(res, 201, 'Maintenance log added successfully', populated);
  } catch (err) {
    return next(err);
  }
};

export const deleteMaintenanceLog = async (req, res, next) => {
  try {
    const deleted = await MaintenanceLog.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, 'Maintenance log not found');
    return sendSuccess(res, 200, 'Maintenance log deleted');
  } catch (err) {
    return next(err);
  }
};

// ========================== KIT 4: STAFF ATTENDANCE & PAYMENTS ==========================
export const getStaffAttendance = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.staff) filter.staff = req.query.staff;
    if (req.query.month) {
      const [y, m] = req.query.month.split('-').map(Number);
      filter.date = {
        $gte: new Date(y, m - 1, 1),
        $lt: new Date(y, m, 1),
      };
    }

    const records = await StaffAttendance.find(filter)
      .populate('staff', 'staffId name role')
      .sort({ date: -1 });
    return sendSuccess(res, 200, 'Attendance retrieved', records);
  } catch (err) {
    return next(err);
  }
};

export const upsertStaffAttendance = async (req, res, next) => {
  try {
    const { staff, date, status, dutyType, overtimeHours = 0, extraTrips = 0, notes = '' } = req.body;
    if (!staff || !date || !status) {
      return sendError(res, 400, 'Staff, date, and attendance status (P/A/H/L) are required.');
    }
    const normalizedDate = new Date(date);
    normalizedDate.setUTCHours(0, 0, 0, 0);

    const record = await StaffAttendance.findOneAndUpdate(
      { staff, date: normalizedDate },
      {
        staff,
        date: normalizedDate,
        status,
        dutyType: dutyType || 'Regular',
        overtimeHours: Math.max(0, Number(overtimeHours) || 0),
        extraTrips: Math.max(0, Number(extraTrips) || 0),
        notes,
      },
      { new: true, upsert: true, runValidators: true }
    ).populate('staff', 'staffId name role');

    return sendSuccess(res, 200, 'Attendance saved', record);
  } catch (err) {
    return next(err);
  }
};

export const getStaffPayments = async (req, res, next) => {
  try {
    const payMonth = req.query.month || new Date().toISOString().slice(0, 7);
    const [y, m] = payMonth.split('-').map(Number);
    const startDate = new Date(Date.UTC(y, m - 1, 1));
    const endDate = new Date(Date.UTC(y, m, 1));

    const staffList = await Staff.find({ status: 'Active' }).lean();
    const attendance = await StaffAttendance.find({
      date: { $gte: startDate, $lt: endDate },
    }).lean();
    const payments = await StaffPayment.find()
      .populate('staff', 'staffId name role')
      .sort({ paymentDate: -1, createdAt: -1 })
      .lean();

    const monthPayments = payments.filter((p) => p.payMonth === payMonth);

    const payrollSummary = staffList.map((st) => {
      const att = attendance.filter((a) => String(a.staff) === String(st._id));
      const presentDays = att.filter((a) => a.status === 'P').length;
      const absentDays = att.filter((a) => a.status === 'A').length;
      const holidayDays = att.filter((a) => a.status === 'H').length;
      const leaveDays = att.filter((a) => a.status === 'L').length;
      const overtimeHours = round2(att.reduce((s, a) => s + (a.overtimeHours || 0), 0));
      const extraTrips = att.reduce((s, a) => s + (a.extraTrips || 0), 0);

      const overtimeAmount = round2(overtimeHours * (st.overtimeRatePerHour || 0));
      const extraTripAmount = round2(extraTrips * (st.extraTripRate || 0));

      const basePay =
        st.payType === 'Daily'
          ? round2((presentDays + holidayDays) * (st.dailyWage || 0))
          : round2(st.monthlySalary || 0);

      const staffMonthPays = monthPayments.filter((p) => String(p.staff?._id || p.staff) === String(st._id));
      const advancesPaid = round2(
        staffMonthPays
          .filter((p) => p.paymentType === 'Advance')
          .reduce((s, p) => s + (p.paidAmount || 0), 0)
      );
      const salaryPaid = round2(
        staffMonthPays
          .filter((p) => p.paymentType === 'Salary')
          .reduce((s, p) => s + (p.paidAmount || 0), 0)
      );

      const grossPay = round2(basePay + overtimeAmount + extraTripAmount);
      const netPayable = round2(Math.max(0, grossPay - advancesPaid));
      const balanceRemaining = round2(Math.max(0, netPayable - salaryPaid));

      return {
        staffId: st._id,
        staffCode: st.staffId,
        name: st.name,
        role: st.role,
        payType: st.payType,
        presentDays,
        absentDays,
        holidayDays,
        leaveDays,
        overtimeHours,
        extraTrips,
        basePay,
        overtimeAmount,
        extraTripAmount,
        grossPay,
        advancesPaid,
        netPayable,
        salaryPaid,
        balanceRemaining,
      };
    });

    return sendSuccess(res, 200, 'Staff payroll and payment history retrieved', {
      payMonth,
      payrollSummary,
      payments,
    });
  } catch (err) {
    return next(err);
  }
};

export const createStaffPayment = async (req, res, next) => {
  try {
    if (Number(req.body.paidAmount) < 0) {
      return sendError(res, 400, 'Payment amount cannot be negative.');
    }
    const payment = await StaffPayment.create(req.body);
    const populated = await StaffPayment.findById(payment._id).populate(
      'staff',
      'staffId name role'
    );
    return sendSuccess(res, 201, 'Staff payment recorded successfully', populated);
  } catch (err) {
    return next(err);
  }
};

export const deleteStaffPayment = async (req, res, next) => {
  try {
    const deleted = await StaffPayment.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, 'Staff payment deleted');
    return sendSuccess(res, 200, 'Staff payment deleted');
  } catch (err) {
    return next(err);
  }
};

// ========================== KIT 5: INVOICES & EXPENSES ==========================
export const getInvoices = async (req, res, next) => {
  try {
    const invoices = await Invoice.find().sort({ issueDate: -1, createdAt: -1 });
    return sendSuccess(res, 200, 'Invoices retrieved', invoices);
  } catch (err) {
    return next(err);
  }
};

export const createInvoice = async (req, res, next) => {
  try {
    const items = (req.body.items || []).map((item) => {
      const quantity = Math.max(1, Number(item.quantity) || 1);
      const rate = Math.max(0, Number(item.rate) || 0);
      return {
        description: item.description,
        quantity,
        rate,
        amount: round2(quantity * rate),
      };
    });

    if (items.length === 0) {
      return sendError(res, 400, 'At least one invoice line item is required.');
    }

    const subtotal = round2(items.reduce((s, item) => s + item.amount, 0));
    const taxAmount = round2(Math.max(0, Number(req.body.taxAmount) || 0));
    const totalAmount = round2(subtotal + taxAmount);
    const paidAmount = round2(Math.min(totalAmount, Math.max(0, Number(req.body.paidAmount) || 0)));
    const balance = round2(Math.max(0, totalAmount - paidAmount));
    const status = balance === 0 ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Unpaid';

    const invoiceNumber = await generateNextCode(Invoice, 'invoiceNumber', 'INV', 4);
    const invoice = await Invoice.create({
      ...req.body,
      invoiceNumber,
      items,
      subtotal,
      taxAmount,
      totalAmount,
      paidAmount,
      balance,
      status,
    });

    return sendSuccess(res, 201, 'Invoice created successfully', invoice);
  } catch (err) {
    return next(err);
  }
};

export const recordInvoicePayment = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return sendError(res, 404, 'Invoice not found');

    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return sendError(res, 400, 'Payment amount must be greater than zero.');
    }

    invoice.paidAmount = round2(Math.min(invoice.totalAmount, invoice.paidAmount + amount));
    invoice.balance = round2(Math.max(0, invoice.totalAmount - invoice.paidAmount));
    invoice.status = invoice.balance === 0 ? 'Paid' : 'Partial';
    if (req.body.paymentMode) invoice.paymentMode = req.body.paymentMode;
    await invoice.save();

    return sendSuccess(res, 200, 'Invoice payment recorded', invoice);
  } catch (err) {
    return next(err);
  }
};

export const deleteInvoice = async (req, res, next) => {
  try {
    const deleted = await Invoice.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, 'Invoice not found');
    return sendSuccess(res, 200, 'Invoice deleted');
  } catch (err) {
    return next(err);
  }
};

export const getExpenses = async (req, res, next) => {
  try {
    const expenses = await Expense.find()
      .populate('vehicle', 'vehicleId vehicleNumber')
      .populate('route', 'routeId routeName')
      .sort({ date: -1, createdAt: -1 });
    return sendSuccess(res, 200, 'Cash book entries retrieved', expenses);
  } catch (err) {
    return next(err);
  }
};

export const createExpense = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (!payload.vehicle) payload.vehicle = null;
    if (!payload.route) payload.route = null;
    if (Number(payload.amount) <= 0) {
      return sendError(res, 400, 'Amount must be greater than zero.');
    }
    const entry = await Expense.create(payload);
    return sendSuccess(res, 201, 'Cash book entry recorded', entry);
  } catch (err) {
    return next(err);
  }
};

export const deleteExpense = async (req, res, next) => {
  try {
    const deleted = await Expense.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, 'Entry not found');
    return sendSuccess(res, 200, 'Entry deleted');
  } catch (err) {
    return next(err);
  }
};

// ========================== KIT 6: COMPLAINTS ==========================
export const getComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find()
      .populate('route', 'routeId routeName')
      .populate('student', 'studentId name')
      .populate('parent', 'parentId name contactNumber')
      .sort({ complaintDate: -1, createdAt: -1 })
      .lean();

    const now = Date.now();
    const enriched = complaints.map((c) => {
      const startMs = new Date(c.complaintDate).getTime();
      const endMs = c.status === 'Closed' && c.closedDate ? new Date(c.closedDate).getTime() : now;
      const daysOpen = Math.max(0, Math.floor((endMs - startMs) / (1000 * 60 * 60 * 24)));
      return { ...c, daysOpen };
    });

    return sendSuccess(res, 200, 'Complaints retrieved', enriched);
  } catch (err) {
    return next(err);
  }
};

export const createComplaint = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    payload.complaintNumber =
      payload.complaintNumber || (await generateNextCode(Complaint, 'complaintNumber', 'CMP', 4));
    if (!payload.parent) payload.parent = null;
    if (!payload.student) payload.student = null;
    if (!payload.route) payload.route = null;
    if (payload.status === 'Closed' && !payload.closedDate) {
      payload.closedDate = new Date();
    }

    const complaint = await Complaint.create(payload);
    return sendSuccess(res, 201, 'Complaint registered', complaint);
  } catch (err) {
    return next(err);
  }
};

export const updateComplaint = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.status === 'Closed' && !payload.closedDate) {
      payload.closedDate = new Date();
    }
    if (payload.status && payload.status !== 'Closed') {
      payload.closedDate = null;
    }

    const updated = await Complaint.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!updated) return sendError(res, 404, 'Complaint not found');
    return sendSuccess(res, 200, 'Complaint updated', updated);
  } catch (err) {
    return next(err);
  }
};

export const deleteComplaint = async (req, res, next) => {
  try {
    const deleted = await Complaint.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, 'Complaint not found');
    return sendSuccess(res, 200, 'Complaint deleted');
  } catch (err) {
    return next(err);
  }
};
