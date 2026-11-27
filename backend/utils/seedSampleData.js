import Student from '../models/Student.js';
import Parent from '../models/Parent.js';
import Vehicle from '../models/Vehicle.js';
import Route from '../models/Route.js';
import Stop from '../models/Stop.js';
import Staff from '../models/Staff.js';
import FeePayment from '../models/FeePayment.js';
import Trip from '../models/Trip.js';
import FuelLog from '../models/FuelLog.js';
import MaintenanceLog from '../models/MaintenanceLog.js';
import StaffAttendance from '../models/StaffAttendance.js';
import StaffPayment from '../models/StaffPayment.js';
import Invoice from '../models/Invoice.js';
import Expense from '../models/Expense.js';
import Complaint from '../models/Complaint.js';
import { round2 } from '../utils/calculations.js';

/**
 * Populates a clearly labeled sample dataset (isSampleData: true) for development/evaluation.
 * Can be removed cleanly without affecting user-created records.
 */
export async function seedSampleDataset() {
  const existingSampleCount = await Vehicle.countDocuments({ isSampleData: true });
  if (existingSampleCount > 0) {
    return { alreadySeeded: true };
  }

  const bus1 = await Vehicle.create({
    vehicleId: 'VEH-S01',
    vehicleNumber: 'MH12SB1001',
    vehicleType: 'Bus',
    capacity: 40,
    fuelType: 'Diesel',
    mileage: 5.5,
    emiPerMonth: 28000,
    insurancePerYear: 42000,
    repairAndMaintenance: 4500,
    tyreCost: 60000,
    tyreLife: 24,
    papersMonthlyFee: 2500,
    status: 'Active',
    isSampleData: true,
  });

  const van1 = await Vehicle.create({
    vehicleId: 'VEH-S02',
    vehicleNumber: 'MH12SV2002',
    vehicleType: 'Van',
    capacity: 14,
    fuelType: 'CNG',
    mileage: 16,
    emiPerMonth: 14500,
    insurancePerYear: 18000,
    repairAndMaintenance: 2000,
    tyreCost: 22000,
    tyreLife: 24,
    papersMonthlyFee: 1200,
    status: 'Active',
    isSampleData: true,
  });

  const route1 = await Route.create({
    routeId: 'RTE-S01',
    routeName: 'North City Express (Sample)',
    vehicle: bus1._id,
    tripsPerDay: 2,
    oneWayDistanceKm: 18,
    depotDistanceKm: 4,
    depotTripsPerDay: 2,
    schoolDaysPerMonth: 24,
    dailyKilometres: 44,
    monthlyKilometres: 1056,
    status: 'Active',
    isSampleData: true,
  });

  const route2 = await Route.create({
    routeId: 'RTE-S02',
    routeName: 'West Suburb Van (Sample)',
    vehicle: van1._id,
    tripsPerDay: 2,
    oneWayDistanceKm: 10,
    depotDistanceKm: 2,
    depotTripsPerDay: 2,
    schoolDaysPerMonth: 24,
    dailyKilometres: 24,
    monthlyKilometres: 576,
    status: 'Active',
    isSampleData: true,
  });

  const stop1 = await Stop.create({
    stopId: 'STP-S01',
    route: route1._id,
    stopName: 'Shivaji Nagar Square',
    distanceFromSchoolKm: 4.5,
    pickupTime: '07:25 AM',
    dropTime: '02:15 PM',
    sequenceOrder: 1,
    suggestedMonthlyFee: 1100,
    isSampleData: true,
  });

  const stop2 = await Stop.create({
    stopId: 'STP-S02',
    route: route1._id,
    stopName: 'Aundh Baner Road',
    distanceFromSchoolKm: 9.0,
    pickupTime: '07:10 AM',
    dropTime: '02:35 PM',
    sequenceOrder: 2,
    suggestedMonthlyFee: 1400,
    isSampleData: true,
  });

  const stop3 = await Stop.create({
    stopId: 'STP-S03',
    route: route2._id,
    stopName: 'Kothrud Stand',
    distanceFromSchoolKm: 5.5,
    pickupTime: '07:35 AM',
    dropTime: '02:20 PM',
    sequenceOrder: 1,
    suggestedMonthlyFee: 1100,
    isSampleData: true,
  });

  const parent1 = await Parent.create({
    parentId: 'PAR-S01',
    name: 'Rajesh Kulkarni',
    contactNumber: '9876543210',
    address: 'Shivaji Nagar, Pune',
    isSampleData: true,
  });

  const parent2 = await Parent.create({
    parentId: 'PAR-S02',
    name: 'Sneha Deshmukh',
    contactNumber: '9822011223',
    address: 'Kothrud, Pune',
    isSampleData: true,
  });

  const stu1 = await Student.create({
    studentId: 'STU-S01',
    name: 'Aarav Kulkarni',
    parent: parent1._id,
    parentName: parent1.name,
    contactNumber: parent1.contactNumber,
    address: parent1.address,
    classGrade: '5th A',
    route: route1._id,
    stop: stop1._id,
    distanceFromSchoolKm: 4.5,
    monthlyFee: 1100,
    isSecondChild: false,
    status: 'Active',
    isSampleData: true,
  });

  const stu2 = await Student.create({
    studentId: 'STU-S02',
    name: 'Ananya Kulkarni',
    parent: parent1._id,
    parentName: parent1.name,
    contactNumber: parent1.contactNumber,
    address: parent1.address,
    classGrade: '2nd B',
    route: route1._id,
    stop: stop1._id,
    distanceFromSchoolKm: 4.5,
    monthlyFee: 1100,
    isSecondChild: true,
    status: 'Active',
    isSampleData: true,
  });

  const stu3 = await Student.create({
    studentId: 'STU-S03',
    name: 'Vivaan Deshmukh',
    parent: parent2._id,
    parentName: parent2.name,
    contactNumber: parent2.contactNumber,
    address: parent2.address,
    classGrade: '7th C',
    route: route2._id,
    stop: stop3._id,
    distanceFromSchoolKm: 5.5,
    monthlyFee: 1100,
    isSecondChild: false,
    status: 'Active',
    isSampleData: true,
  });

  const driver1 = await Staff.create({
    staffId: 'STF-S01',
    name: 'Suresh Pawar',
    role: 'Driver',
    contactNumber: '9890112233',
    licenseNumber: 'MH12-2019-004512',
    assignedVehicle: bus1._id,
    payType: 'Monthly',
    monthlySalary: 18000,
    overtimeRatePerHour: 120,
    extraTripRate: 200,
    status: 'Active',
    isSampleData: true,
  });

  const attendant1 = await Staff.create({
    staffId: 'STF-S02',
    name: 'Sunita Shinde',
    role: 'Attendant',
    contactNumber: '9850223344',
    assignedVehicle: bus1._id,
    payType: 'Monthly',
    monthlySalary: 9500,
    overtimeRatePerHour: 80,
    extraTripRate: 120,
    status: 'Active',
    isSampleData: true,
  });

  const driver2 = await Staff.create({
    staffId: 'STF-S03',
    name: 'Mahesh Jadhav',
    role: 'Driver',
    contactNumber: '9765445566',
    licenseNumber: 'MH12-2020-008812',
    assignedVehicle: van1._id,
    payType: 'Monthly',
    monthlySalary: 15000,
    overtimeRatePerHour: 100,
    extraTripRate: 150,
    status: 'Active',
    isSampleData: true,
  });

  const now = new Date();
  const currentMonth = now.toISOString().slice(0, 7);

  await FeePayment.create([
    {
      receiptNumber: 'RCPT-S001',
      student: stu1._id,
      feeMonth: currentMonth,
      baseFee: 1100,
      secondChildDiscount: 0,
      lateFee: 0,
      additionalCharges: 0,
      netFeeDue: 1100,
      amountPaid: 1100,
      paymentDate: now,
      paymentMode: 'UPI',
      notes: 'Sample full fee payment',
      isSampleData: true,
    },
    {
      receiptNumber: 'RCPT-S002',
      student: stu2._id,
      feeMonth: currentMonth,
      baseFee: 1100,
      secondChildDiscount: 165,
      lateFee: 0,
      additionalCharges: 0,
      netFeeDue: 935,
      amountPaid: 500,
      paymentDate: now,
      paymentMode: 'Cash',
      notes: 'Sample partial payment',
      isSampleData: true,
    },
  ]);

  await Trip.create([
    {
      tripDate: now,
      route: route1._id,
      vehicle: bus1._id,
      tripType: 'Morning Pickup',
      startOdometer: 45200,
      endOdometer: 45222,
      totalKilometres: 22,
      childrenOnBoard: 28,
      delayMinutes: 4,
      isSampleData: true,
    },
    {
      tripDate: now,
      route: route2._id,
      vehicle: van1._id,
      tripType: 'Morning Pickup',
      startOdometer: 21800,
      endOdometer: 21812,
      totalKilometres: 12,
      childrenOnBoard: 11,
      delayMinutes: 0,
      isSampleData: true,
    },
  ]);

  await FuelLog.create([
    {
      date: now,
      vehicle: bus1._id,
      fuelType: 'Diesel',
      kmSinceLastFill: 264,
      quantity: 48,
      unitRate: 92,
      totalAmount: round2(48 * 92),
      calculatedMileage: round2(264 / 48),
      isSampleData: true,
    },
    {
      date: now,
      vehicle: van1._id,
      fuelType: 'CNG',
      kmSinceLastFill: 192,
      quantity: 12,
      unitRate: 78,
      totalAmount: round2(12 * 78),
      calculatedMileage: round2(192 / 12),
      isSampleData: true,
    },
  ]);

  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 10);
  await MaintenanceLog.create([
    {
      serviceDate: now,
      vehicle: bus1._id,
      serviceType: 'Oil & Brake Inspection',
      description: 'Routine 10,000 km brake pad & engine oil change',
      cost: 4200,
      nextServiceDate: nextMonth,
      vendor: 'City Motors Garage',
      isSampleData: true,
    },
  ]);

  await StaffPayment.create([
    {
      staff: driver1._id,
      payMonth: currentMonth,
      paymentType: 'Advance',
      paidAmount: 3000,
      paymentDate: now,
      paymentMode: 'Cash',
      notes: 'Sample mid-month advance',
      isSampleData: true,
    },
  ]);

  const todayUtc = new Date();
  todayUtc.setUTCHours(0, 0, 0, 0);
  await StaffAttendance.create([
    { staff: driver1._id, date: todayUtc, status: 'P', dutyType: 'Regular', isSampleData: true },
    { staff: attendant1._id, date: todayUtc, status: 'P', dutyType: 'Regular', isSampleData: true },
    { staff: driver2._id, date: todayUtc, status: 'P', dutyType: 'Regular', isSampleData: true },
  ]);

  await Invoice.create({
    invoiceNumber: 'INV-S001',
    customerName: 'Sunshine Public School PTA Event',
    customerPhone: '9811223344',
    dueDate: nextMonth,
    items: [{ description: 'Special Picnic Bus Charter (Sample)', quantity: 1, rate: 6500, amount: 6500 }],
    subtotal: 6500,
    taxAmount: 0,
    totalAmount: 6500,
    paidAmount: 4000,
    balance: 2500,
    paymentMode: 'Bank Transfer',
    status: 'Partial',
    isSampleData: true,
  });

  await Expense.create({
    date: now,
    type: 'Expense',
    category: 'Toll & Parking',
    description: 'Highway toll pass (Sample)',
    vehicle: bus1._id,
    amount: 1200,
    paymentMode: 'UPI',
    sourceModule: 'Direct',
    isSampleData: true,
  });

  await Complaint.create({
    complaintNumber: 'CMP-S001',
    parent: parent1._id,
    parentName: parent1.name,
    contactNumber: parent1.contactNumber,
    student: stu1._id,
    studentName: stu1.name,
    route: route1._id,
    complaintDate: new Date(now.getTime() - 2 * 86400000),
    complaintType: 'Bus Delay',
    description: 'Morning pickup delayed by 10 minutes near Shivaji Nagar.',
    actionTaken: 'Adjusted route buffer time by 5 minutes.',
    status: 'In Progress',
    isSampleData: true,
  });

  return { alreadySeeded: false };
}

export async function clearSampleDataset() {
  await Promise.all([
    Student.deleteMany({ isSampleData: true }),
    Parent.deleteMany({ isSampleData: true }),
    Vehicle.deleteMany({ isSampleData: true }),
    Route.deleteMany({ isSampleData: true }),
    Stop.deleteMany({ isSampleData: true }),
    Staff.deleteMany({ isSampleData: true }),
    FeePayment.deleteMany({ isSampleData: true }),
    Trip.deleteMany({ isSampleData: true }),
    FuelLog.deleteMany({ isSampleData: true }),
    MaintenanceLog.deleteMany({ isSampleData: true }),
    StaffAttendance.deleteMany({ isSampleData: true }),
    StaffPayment.deleteMany({ isSampleData: true }),
    Invoice.deleteMany({ isSampleData: true }),
    Expense.deleteMany({ isSampleData: true }),
    Complaint.deleteMany({ isSampleData: true }),
  ]);
}
