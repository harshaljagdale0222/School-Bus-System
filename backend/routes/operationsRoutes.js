import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getFeePayments, createFeePayment, deleteFeePayment,
  getTrips, createTrip, deleteTrip,
  getFuelLogs, createFuelLog, deleteFuelLog,
  getMaintenanceLogs, createMaintenanceLog, deleteMaintenanceLog,
  getStaffAttendance, upsertStaffAttendance,
  getStaffPayments, createStaffPayment, deleteStaffPayment,
  getInvoices, createInvoice, recordInvoicePayment, deleteInvoice,
  getExpenses, createExpense, deleteExpense,
  getComplaints, createComplaint, updateComplaint, deleteComplaint,
} from '../controllers/operationsController.js';

const router = express.Router();
router.use(protect);

// Kit 1: Fee Payments
router.get('/fees', getFeePayments);
router.post('/fees', createFeePayment);
router.delete('/fees/:id', deleteFeePayment);

// Kit 2: Trip Log
router.get('/trips', getTrips);
router.post('/trips', createTrip);
router.delete('/trips/:id', deleteTrip);

// Kit 3: Fuel & Maintenance
router.get('/fuel-logs', getFuelLogs);
router.post('/fuel-logs', createFuelLog);
router.delete('/fuel-logs/:id', deleteFuelLog);

router.get('/maintenance-logs', getMaintenanceLogs);
router.post('/maintenance-logs', createMaintenanceLog);
router.delete('/maintenance-logs/:id', deleteMaintenanceLog);

// Kit 4: Staff Attendance & Payroll
router.get('/staff-attendance', getStaffAttendance);
router.post('/staff-attendance', upsertStaffAttendance);

router.get('/staff-payments', getStaffPayments);
router.post('/staff-payments', createStaffPayment);
router.delete('/staff-payments/:id', deleteStaffPayment);

// Kit 5: Invoices & Cash Book
router.get('/invoices', getInvoices);
router.post('/invoices', createInvoice);
router.patch('/invoices/:id/pay', recordInvoicePayment);
router.delete('/invoices/:id', deleteInvoice);

router.get('/expenses', getExpenses);
router.post('/expenses', createExpense);
router.delete('/expenses/:id', deleteExpense);

// Kit 6: Complaints
router.get('/complaints', getComplaints);
router.post('/complaints', createComplaint);
router.put('/complaints/:id', updateComplaint);
router.delete('/complaints/:id', deleteComplaint);

export default router;
