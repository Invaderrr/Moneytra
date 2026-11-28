import * as transactionModel from '../models/transactionModel.js';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isValidDate(value) {
  if (value == null || value === '') return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export async function getTransactions(_req, res, next) {
  try {
    res.json({ data: await transactionModel.listTransactions() });
  } catch (error) {
    next(error);
  }
}

export async function postTransaction(req, res, next) {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Body permintaan harus berupa JSON object.' });
    }
    const { wallet_id, title, amount, type, category, notes = null, transaction_date } = req.body;
    if (typeof wallet_id !== 'string' || !uuidPattern.test(wallet_id)) {
      return res.status(400).json({ error: 'Dompet yang dipilih tidak valid.' });
    }
    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'Nama transaksi wajib diisi.' });
    }
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ error: 'Nominal transaksi harus lebih besar dari nol.' });
    }
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ error: 'Tipe transaksi harus income atau expense.' });
    }
    if (typeof category !== 'string' || !category.trim()) {
      return res.status(400).json({ error: 'Kategori transaksi wajib diisi.' });
    }
    if (!isValidDate(transaction_date)) {
      return res.status(400).json({ error: 'Tanggal transaksi tidak valid.' });
    }

    const transaction = await transactionModel.createTransaction({
      wallet_id,
      title: title.trim(),
      amount: parsedAmount,
      type,
      category: category.trim(),
      notes: typeof notes === 'string' ? notes.trim() || null : null,
      transaction_date
    });
    res.status(201).json({ data: transaction });
  } catch (error) {
    next(error);
  }
}

export async function getTransaction(req, res, next) {
  try {
    const transaction = await transactionModel.findTransaction(req.params.id);
    if (!transaction) return res.status(404).json({ error: 'Transaksi tidak ditemukan.' });
    res.json({ data: transaction });
  } catch (error) {
    next(error);
  }
}

export async function removeTransaction(req, res, next) {
  try {
    const deleted = await transactionModel.deleteTransaction(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Transaksi tidak ditemukan.' });
    res.json({ data: deleted, message: 'Transaksi berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
}
