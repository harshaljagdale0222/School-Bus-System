import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getDashboardSummary, getDashboardCharts,
  getSettings, updateSettings,
  seedSampleData, clearSampleData,
  getReportData,
} from '../controllers/dashboardController.js';

const router = express.Router();
router.use(protect);

router.get('/dashboard/summary', getDashboardSummary);
router.get('/dashboard/charts', getDashboardCharts);

router.get('/settings', getSettings);
router.put('/settings', updateSettings);

router.post('/seed', seedSampleData);
router.delete('/seed', clearSampleData);

router.get('/reports/:type', getReportData);

export default router;
