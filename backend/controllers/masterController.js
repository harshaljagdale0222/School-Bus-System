import Student from '../models/Student.js';
import Parent from '../models/Parent.js';
import Vehicle from '../models/Vehicle.js';
import Route from '../models/Route.js';
import Stop from '../models/Stop.js';
import Staff from '../models/Staff.js';
import { generateNextCode } from '../utils/idGenerator.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import {
  calcRouteDistance,
  calcEmiInsurance,
  calcMaintenanceTyre,
  round2,
} from '../utils/calculations.js';

// ========================== PARENTS ==========================
export const getParents = async (req, res, next) => {
  try {
    const parents = await Parent.find().sort({ createdAt: -1 }).lean();
    const students = await Student.find().select('name studentId parent route').populate('route', 'routeName').lean();
    const enriched = parents.map((p) => ({
      ...p,
      students: students.filter((s) => String(s.parent) === String(p._id)),
    }));
    return sendSuccess(res, 200, 'Parents retrieved', enriched);
  } catch (err) {
    return next(err);
  }
};

export const createParent = async (req, res, next) => {
  try {
    const parentId = req.body.parentId || (await generateNextCode(Parent, 'parentId', 'PAR', 3));
    const parent = await Parent.create({ ...req.body, parentId });
    return sendSuccess(res, 201, 'Parent record created', parent);
  } catch (err) {
    return next(err);
  }
};

export const updateParent = async (req, res, next) => {
  try {
    const updated = await Parent.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return sendError(res, 404, 'Parent not found');
    return sendSuccess(res, 200, 'Parent updated', updated);
  } catch (err) {
    return next(err);
  }
};

export const deleteParent = async (req, res, next) => {
  try {
    const deleted = await Parent.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, 'Parent not found');
    return sendSuccess(res, 200, 'Parent deleted');
  } catch (err) {
    return next(err);
  }
};

// ========================== STUDENTS ==========================
export const getStudents = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
    if (req.query.route && req.query.route !== 'all') filter.route = req.query.route;

    const students = await Student.find(filter)
      .populate('route', 'routeId routeName')
      .populate('stop', 'stopId stopName distanceFromSchoolKm')
      .populate('parent', 'parentId name contactNumber')
      .sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Students retrieved', students);
  } catch (err) {
    return next(err);
  }
};

export const getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('route')
      .populate('stop')
      .populate('parent');
    if (!student) return sendError(res, 404, 'Student not found');
    return sendSuccess(res, 200, 'Student profile retrieved', student);
  } catch (err) {
    return next(err);
  }
};

export const createStudent = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    payload.studentId = payload.studentId || (await generateNextCode(Student, 'studentId', 'STU', 3));

    // Automatically link or create a Parent directory entry if not explicitly linked
    if (!payload.parent && payload.parentName && payload.contactNumber) {
      let parentDoc = await Parent.findOne({ contactNumber: payload.contactNumber.trim() });
      if (!parentDoc) {
        const parentId = await generateNextCode(Parent, 'parentId', 'PAR', 3);
        parentDoc = await Parent.create({
          parentId,
          name: payload.parentName,
          contactNumber: payload.contactNumber,
          address: payload.address || '',
        });
      }
      payload.parent = parentDoc._id;
    }

    if (!payload.route) payload.route = null;
    if (!payload.stop) payload.stop = null;

    const student = await Student.create(payload);
    const populated = await Student.findById(student._id)
      .populate('route', 'routeId routeName')
      .populate('stop', 'stopId stopName distanceFromSchoolKm')
      .populate('parent', 'parentId name contactNumber');

    return sendSuccess(res, 201, 'Student added successfully', populated);
  } catch (err) {
    return next(err);
  }
};

export const updateStudent = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.route === '') payload.route = null;
    if (payload.stop === '') payload.stop = null;
    if (payload.parent === '') payload.parent = null;

    const updated = await Student.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    })
      .populate('route', 'routeId routeName')
      .populate('stop', 'stopId stopName distanceFromSchoolKm')
      .populate('parent', 'parentId name contactNumber');

    if (!updated) return sendError(res, 404, 'Student not found');
    return sendSuccess(res, 200, 'Student updated successfully', updated);
  } catch (err) {
    return next(err);
  }
};

export const deleteStudent = async (req, res, next) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, 'Student not found');
    return sendSuccess(res, 200, 'Student deleted successfully');
  } catch (err) {
    return next(err);
  }
};

// ========================== VEHICLES ==========================
export const getVehicles = async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find().sort({ createdAt: -1 }).lean();
    const staffList = await Staff.find({ status: 'Active' }).select('name role monthlySalary assignedVehicle').lean();
    const routes = await Route.find({ status: 'Active' }).select('routeName vehicle monthlyKilometres').lean();

    const enriched = vehicles.map((v) => {
      const assignedStaff = staffList.filter((s) => String(s.assignedVehicle) === String(v._id));
      const staffSalaryTotal = assignedStaff.reduce((sum, s) => sum + (s.monthlySalary || 0), 0);
      const finance = calcEmiInsurance({
        monthlyEmi: v.emiPerMonth,
        annualInsurance: v.insurancePerYear,
      });
      const maint = calcMaintenanceTyre({
        repairExpenses: v.repairAndMaintenance,
        tyreReplacementCost: v.tyreCost,
        tyreLifeMode: 'months',
        tyreLifeValue: v.tyreLife || 24,
      });
      const fixedMonthlyEstimatedCost = round2(
        finance.totalMonthlyFinanceCost +
          maint.monthlyMaintenanceAllocation +
          (v.papersMonthlyFee || 0) +
          staffSalaryTotal
      );
      const assignedRoutes = routes.filter((r) => String(r.vehicle) === String(v._id));

      return {
        ...v,
        assignedStaff,
        assignedRoutes,
        monthlyInsurance: finance.monthlyInsuranceCost,
        monthlyTyreAllocation: maint.monthlyTyreAllocation,
        estimatedMonthlyCost: fixedMonthlyEstimatedCost,
      };
    });

    return sendSuccess(res, 200, 'Vehicles retrieved', enriched);
  } catch (err) {
    return next(err);
  }
};

export const createVehicle = async (req, res, next) => {
  try {
    const vehicleId = req.body.vehicleId || (await generateNextCode(Vehicle, 'vehicleId', 'VEH', 3));
    const vehicle = await Vehicle.create({ ...req.body, vehicleId });
    return sendSuccess(res, 201, 'Vehicle added successfully', vehicle);
  } catch (err) {
    return next(err);
  }
};

export const updateVehicle = async (req, res, next) => {
  try {
    const updated = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return sendError(res, 404, 'Vehicle not found');
    return sendSuccess(res, 200, 'Vehicle updated successfully', updated);
  } catch (err) {
    return next(err);
  }
};

export const deleteVehicle = async (req, res, next) => {
  try {
    const deleted = await Vehicle.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, 'Vehicle not found');
    return sendSuccess(res, 200, 'Vehicle deleted successfully');
  } catch (err) {
    return next(err);
  }
};

// ========================== ROUTES & STOPS ==========================
export const getRoutes = async (req, res, next) => {
  try {
    const routes = await Route.find()
      .populate('vehicle', 'vehicleId vehicleNumber vehicleType capacity fuelType mileage')
      .sort({ createdAt: -1 })
      .lean();

    const stops = await Stop.find().sort({ sequenceOrder: 1, distanceFromSchoolKm: 1 }).lean();
    const students = await Student.find({ status: 'Active' }).select('route stop monthlyFee').lean();

    const enriched = routes.map((r) => {
      const routeStops = stops.filter((st) => String(st.route) === String(r._id));
      const routeStudents = students.filter((s) => String(s.route) === String(r._id));
      const monthlyStudentRevenue = round2(
        routeStudents.reduce((sum, s) => sum + (s.monthlyFee || 0), 0)
      );
      return {
        ...r,
        stops: routeStops,
        stopCount: routeStops.length,
        studentCount: routeStudents.length,
        monthlyStudentRevenue,
      };
    });

    return sendSuccess(res, 200, 'Routes retrieved', enriched);
  } catch (err) {
    return next(err);
  }
};

export const createRoute = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    payload.routeId = payload.routeId || (await generateNextCode(Route, 'routeId', 'RTE', 3));
    if (!payload.vehicle) payload.vehicle = null;

    const kmStats = calcRouteDistance({
      oneWayKm: payload.oneWayDistanceKm,
      depotKm: payload.depotDistanceKm,
      tripsPerDay: payload.tripsPerDay,
      schoolDays: payload.schoolDaysPerMonth,
      depotTripsPerDay: payload.depotTripsPerDay ?? 2,
    });
    payload.dailyKilometres = kmStats.dailyKilometres;
    payload.monthlyKilometres = kmStats.monthlyKilometres;

    const route = await Route.create(payload);
    return sendSuccess(res, 201, 'Route created successfully', route);
  } catch (err) {
    return next(err);
  }
};

export const updateRoute = async (req, res, next) => {
  try {
    const existing = await Route.findById(req.params.id);
    if (!existing) return sendError(res, 404, 'Route not found');

    const payload = { ...req.body };
    if (payload.vehicle === '') payload.vehicle = null;

    const kmStats = calcRouteDistance({
      oneWayKm: payload.oneWayDistanceKm ?? existing.oneWayDistanceKm,
      depotKm: payload.depotDistanceKm ?? existing.depotDistanceKm,
      tripsPerDay: payload.tripsPerDay ?? existing.tripsPerDay,
      schoolDays: payload.schoolDaysPerMonth ?? existing.schoolDaysPerMonth,
      depotTripsPerDay: payload.depotTripsPerDay ?? existing.depotTripsPerDay,
    });
    payload.dailyKilometres = kmStats.dailyKilometres;
    payload.monthlyKilometres = kmStats.monthlyKilometres;

    const updated = await Route.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    return sendSuccess(res, 200, 'Route updated successfully', updated);
  } catch (err) {
    return next(err);
  }
};

export const deleteRoute = async (req, res, next) => {
  try {
    const deleted = await Route.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, 'Route not found');
    await Stop.deleteMany({ route: req.params.id });
    return sendSuccess(res, 200, 'Route and its stops deleted successfully');
  } catch (err) {
    return next(err);
  }
};

export const getStops = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.route) filter.route = req.query.route;
    const stops = await Stop.find(filter)
      .populate('route', 'routeId routeName')
      .sort({ sequenceOrder: 1, distanceFromSchoolKm: 1 });
    return sendSuccess(res, 200, 'Stops retrieved', stops);
  } catch (err) {
    return next(err);
  }
};

export const createStop = async (req, res, next) => {
  try {
    const stopId = req.body.stopId || (await generateNextCode(Stop, 'stopId', 'STP', 3));
    const stop = await Stop.create({ ...req.body, stopId });
    return sendSuccess(res, 201, 'Stop added successfully', stop);
  } catch (err) {
    return next(err);
  }
};

export const updateStop = async (req, res, next) => {
  try {
    const updated = await Stop.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return sendError(res, 404, 'Stop not found');
    return sendSuccess(res, 200, 'Stop updated successfully', updated);
  } catch (err) {
    return next(err);
  }
};

export const deleteStop = async (req, res, next) => {
  try {
    const deleted = await Stop.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, 'Stop not found');
    return sendSuccess(res, 200, 'Stop deleted successfully');
  } catch (err) {
    return next(err);
  }
};

// ========================== STAFF (DRIVERS & ATTENDANTS) ==========================
export const getStaff = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.role && req.query.role !== 'all') filter.role = req.query.role;
    const staff = await Staff.find(filter)
      .populate('assignedVehicle', 'vehicleId vehicleNumber vehicleType')
      .sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Staff records retrieved', staff);
  } catch (err) {
    return next(err);
  }
};

export const createStaff = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    payload.staffId = payload.staffId || (await generateNextCode(Staff, 'staffId', 'STF', 3));
    if (!payload.assignedVehicle) payload.assignedVehicle = null;

    const staff = await Staff.create(payload);
    const populated = await Staff.findById(staff._id).populate(
      'assignedVehicle',
      'vehicleId vehicleNumber vehicleType'
    );
    return sendSuccess(res, 201, 'Staff member added successfully', populated);
  } catch (err) {
    return next(err);
  }
};

export const updateStaff = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.assignedVehicle === '') payload.assignedVehicle = null;

    const updated = await Staff.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    }).populate('assignedVehicle', 'vehicleId vehicleNumber vehicleType');
    if (!updated) return sendError(res, 404, 'Staff member not found');
    return sendSuccess(res, 200, 'Staff member updated successfully', updated);
  } catch (err) {
    return next(err);
  }
};

export const deleteStaff = async (req, res, next) => {
  try {
    const deleted = await Staff.findByIdAndDelete(req.params.id);
    if (!deleted) return sendError(res, 404, 'Staff member not found');
    return sendSuccess(res, 200, 'Staff member deleted successfully');
  } catch (err) {
    return next(err);
  }
};
