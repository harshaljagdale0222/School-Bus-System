import express from 'express';
import { getAuthStatus, registerOwner, loginOwner, getMe, updateAccount } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/status', getAuthStatus);
router.post('/register', registerOwner);
router.post('/login', loginOwner);
router.get('/me', protect, getMe);
router.put('/account', protect, updateAccount);

export default router;
