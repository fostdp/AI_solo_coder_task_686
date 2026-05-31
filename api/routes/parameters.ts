import { Router } from 'express';
import {
  getParameters,
  getParameter,
  createParameter,
  deleteParameter,
} from '../controllers/parameterController.js';

const router = Router();

router.get('/', getParameters);
router.get('/:id', getParameter);
router.post('/', createParameter);
router.delete('/:id', deleteParameter);

export default router;
