import express from 'express';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getSellerProducts,
  getProductById,
  createProductReview,
  updateProductReview,
  deleteProductReview,
  getAutocompleteSuggestions,
  generateMetaTags,
  restockInventory,
  optimizeImages,
} from '../controllers/productController.js';
import { protect, seller, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(getProducts).post(protect, seller, createProduct);
router.route('/autocomplete').get(getAutocompleteSuggestions);
router.route('/generate-meta-tags').post(protect, admin, generateMetaTags);
router.route('/restock').post(protect, admin, restockInventory);
router.route('/optimize-images').post(protect, admin, optimizeImages);
router.route('/myproducts').get(protect, seller, getSellerProducts);
router.route('/:id')
  .get(getProductById)
  .put(protect, seller, updateProduct)
  .delete(protect, seller, deleteProduct);

router.route('/:id/reviews')
  .post(protect, createProductReview)
  .put(protect, updateProductReview)
  .delete(protect, deleteProductReview);

export default router;
