import { Router } from 'express';
import {
  getEfficiencyAnalyses,
  getEfficiencyAnalysis,
  getBestParams,
  getTrend,
  createAnalysis,
} from '../controllers/efficiencyController.js';

const router = Router();

router.get('/', getEfficiencyAnalyses);
router.get('/best', getBestParams);
router.get('/trend', getTrend);
router.get('/:id', getEfficiencyAnalysis);
router.post('/', createAnalysis);

export default router;
