import express from 'express';
import { getBlogs, getBlogByIdOrSlug, seedBlogs } from '../controllers/blogController.js';

const router = express.Router();

router.route('/').get(getBlogs);
router.route('/seed').post(seedBlogs);
router.route('/:idOrSlug').get(getBlogByIdOrSlug);

export default router;
