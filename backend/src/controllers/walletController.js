import * as walletModel from '../models/walletModel.js';

const walletTypes = new Set(['Cash', 'Bank', 'E-Wallet']);
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function getWallets(_req, res, next) {
  try {
    res.json({ data: await walletModel.listWallets() });
  } catch (error) {
    next(error);
  }
}

export async function postWallet(req, res, next) {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Body permintaan harus berupa JSON object.' });
    }
    const { name, type, balance = 0, description = null } = req.body;
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Nama dompet wajib diisi.' });
    }
    if (!walletTypes.has(type)) {
      return res.status(400).json({ error: 'Tipe dompet harus Cash, Bank, atau E-Wallet.' });
    }
    const parsedBalance = Number(balance);
    if (!Number.isFinite(parsedBalance) || parsedBalance < 0) {
      return res.status(400).json({ error: 'Saldo awal harus berupa angka nol atau lebih.' });
    }
    const wallet = await walletModel.createWallet({
      name: name.trim(),
      type,
      balance: parsedBalance,
      description: typeof description === 'string' ? description.trim() || null : null
    });
    res.status(201).json({ data: wallet });
  } catch (error) {
    next(error);
  }
}

export async function getWallet(req, res, next) {
  try {
    const wallet = await walletModel.findWallet(req.params.id);
    if (!wallet) return res.status(404).json({ error: 'Dompet tidak ditemukan.' });
    res.json({ data: wallet });
  } catch (error) {
    next(error);
  }
}

export async function patchWalletBalance(req, res, next) {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Body permintaan harus berupa JSON object.' });
    }

    const balanceInput = req.body.balance;
    const balanceText = typeof balanceInput === 'number'
      ? String(balanceInput)
      : typeof balanceInput === 'string'
        ? balanceInput.trim()
        : '';

    if (!/^\d{1,13}(?:\.\d{1,2})?$/.test(balanceText)) {
      return res.status(400).json({ error: 'Saldo harus berupa angka nol atau lebih dengan maksimal dua angka desimal.' });
    }

    if (!uuidPattern.test(req.params.id)) {
      return res.status(400).json({ error: 'ID dompet tidak valid.' });
    }

    const wallet = await walletModel.updateWalletBalance(req.params.id, Number(balanceText));
    if (!wallet) return res.status(404).json({ error: 'Dompet tidak ditemukan.' });
    res.json({ data: wallet, message: 'Saldo dompet berhasil diperbarui.' });
  } catch (error) {
    next(error);
  }
}

export async function removeWallet(req, res, next) {
  try {
    if (!uuidPattern.test(req.params.id)) {
      return res.status(400).json({ error: 'ID dompet tidak valid.' });
    }

    const wallet = await walletModel.deleteWallet(req.params.id);
    if (!wallet) return res.status(404).json({ error: 'Dompet tidak ditemukan.' });
    res.json({
      data: wallet,
      message: 'Dompet dan seluruh transaksi terkait berhasil dihapus.'
    });
  } catch (error) {
    next(error);
  }
}
