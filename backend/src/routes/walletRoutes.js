import { Router } from 'express';
import {
  getWallet,
  getWallets,
  patchWalletBalance,
  postWallet,
  removeWallet
} from '../controllers/walletController.js';

const router = Router();

router.get('/', getWallets);
router.post('/', postWallet);
router.patch('/:id', patchWalletBalance);
router.delete('/:id', removeWallet);
router.get('/:id', getWallet);

export default router;
