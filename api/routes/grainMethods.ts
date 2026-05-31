import { Router } from 'express';
import {
  getGrainMethods,
  getGrainMethod,
  compareMethods,
} from '../controllers/grainMethodController.js';

const router = Router();

router.get('/', getGrainMethods);
router.get('/:id', getGrainMethod);
router.post('/compare', compareMethods);

export default router;
