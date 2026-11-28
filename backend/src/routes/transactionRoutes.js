import { Router } from 'express';
import {
  getTransaction,
  getTransactions,
  postTransaction,
  removeTransaction
} from '../controllers/transactionController.js';

const router = Router();

router.get('/', getTransactions);
router.post('/', postTransaction);
router.get('/:id', getTransaction);
router.delete('/:id', removeTransaction);

export default router;
