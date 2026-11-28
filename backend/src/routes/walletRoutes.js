import { Router } from 'express';
import {
  getWallet,
  getWallets,
  postWallet,
  removeWallet
} from '../controllers/walletController.js';

const router = Router();

router.get('/', getWallets);
router.post('/', postWallet);
router.delete('/:id', removeWallet);
router.get('/:id', getWallet);

export default router;
