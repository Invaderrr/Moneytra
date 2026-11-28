import { supabase } from '../config/supabase.js';

export async function listTransactions() {
  const { data, error } = await supabase
    .from('transactions')
    .select('*, wallets(id, name, type)')
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function findTransaction(id) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*, wallets(id, name, type)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function createTransaction(transaction) {
  const { data, error } = await supabase.rpc('create_transaction', {
    p_wallet_id: transaction.wallet_id,
    p_title: transaction.title,
    p_amount: transaction.amount,
    p_type: transaction.type,
    p_category: transaction.category,
    p_notes: transaction.notes ?? null,
    p_transaction_date: transaction.transaction_date || null
  });
  if (error) throw error;
  return data;
}

export async function deleteTransaction(id) {
  const { data, error } = await supabase.rpc('delete_transaction', {
    p_transaction_id: id
  });
  if (error) throw error;
  return data;
}
