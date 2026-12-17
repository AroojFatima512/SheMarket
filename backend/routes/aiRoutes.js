import express from 'express';
import { processChatQuery } from '../controllers/aiController.js';

const router = express.Router();

router.post('/chat', processChatQuery);

export default router;
