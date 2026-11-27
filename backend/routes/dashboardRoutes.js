import express from 'express';
import {
  getDashboardSummary, getDashboardCharts,
  getSettings, updateSettings,
  seedSampleData, clearSampleData,
  getReportData,
} from '../controllers/dashboardController.js';

const router = express.Router();

router.get('/dashboard/summary', getDashboardSummary);
router.get('/dashboard/charts', getDashboardCharts);

router.get('/settings', getSettings);
router.put('/settings', updateSettings);

router.post('/seed', seedSampleData);
router.delete('/seed', clearSampleData);

router.get('/reports/:type', getReportData);

export default router;
