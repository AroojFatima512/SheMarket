import express from 'express';
import { addOrderItems, getMyOrders, getSellerOrders, updateOrderStatus, getAllOrders, autoFulfillOrders } from '../controllers/orderController.js';
import { protect, seller, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(protect, addOrderItems);
router.route('/all').get(protect, admin, getAllOrders);
router.route('/auto-fulfill').post(protect, admin, autoFulfillOrders);
router.route('/myorders').get(protect, getMyOrders);
router.route('/seller').get(protect, seller, getSellerOrders);
router.route('/:id/status').put(protect, seller, updateOrderStatus);

export default router;
