import express from 'express';
import {
  authUser,
  registerUser,
  getUserProfile,
  getSellers,
  getUsers,
  deleteUser,
  syncUserData,
  googleAuth,
  forgotPassword,
  resetPassword,
} from '../controllers/userController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(registerUser).get(protect, admin, getUsers);
router.post('/login', authUser);
router.get('/sellers', getSellers);
router.delete('/:id', protect, admin, deleteUser);
router.route('/profile').get(protect, getUserProfile);
router.route('/profile/sync').put(protect, syncUserData);

router.post('/auth/google', googleAuth);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

export default router;
