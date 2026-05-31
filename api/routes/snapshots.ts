import { Router } from 'express';
import {
  getSnapshots,
  getSnapshot,
  createSnapshot,
  deleteSnapshot,
} from '../controllers/snapshotController.js';

const router = Router();

router.get('/', getSnapshots);
router.get('/:id', getSnapshot);
router.post('/', createSnapshot);
router.delete('/:id', deleteSnapshot);

export default router;
