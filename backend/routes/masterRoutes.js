import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getParents, createParent, updateParent, deleteParent,
  getStudents, getStudentById, createStudent, updateStudent, deleteStudent,
  getVehicles, createVehicle, updateVehicle, deleteVehicle,
  getRoutes, createRoute, updateRoute, deleteRoute,
  getStops, createStop, updateStop, deleteStop,
  getStaff, createStaff, updateStaff, deleteStaff,
} from '../controllers/masterController.js';

const router = express.Router();
router.use(protect);

// Parents
router.get('/parents', getParents);
router.post('/parents', createParent);
router.put('/parents/:id', updateParent);
router.delete('/parents/:id', deleteParent);

// Students
router.get('/students', getStudents);
router.get('/students/:id', getStudentById);
router.post('/students', createStudent);
router.put('/students/:id', updateStudent);
router.delete('/students/:id', deleteStudent);

// Vehicles
router.get('/vehicles', getVehicles);
router.post('/vehicles', createVehicle);
router.put('/vehicles/:id', updateVehicle);
router.delete('/vehicles/:id', deleteVehicle);

// Routes
router.get('/routes', getRoutes);
router.post('/routes', createRoute);
router.put('/routes/:id', updateRoute);
router.delete('/routes/:id', deleteRoute);

// Stops
router.get('/stops', getStops);
router.post('/stops', createStop);
router.put('/stops/:id', updateStop);
router.delete('/stops/:id', deleteStop);

// Staff
router.get('/staff', getStaff);
router.post('/staff', createStaff);
router.put('/staff/:id', updateStaff);
router.delete('/staff/:id', deleteStaff);

export default router;
