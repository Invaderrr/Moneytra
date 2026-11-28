import { supabase } from '../config/supabase.js';

export async function listWallets() {
  const { data, error } = await supabase
    .from('wallets')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data;
}

export async function createWallet(wallet) {
  const { data, error } = await supabase
    .from('wallets')
    .insert(wallet)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateWalletBalance(id, balance) {
  const { data, error } = await supabase
    .from('wallets')
    .update({ balance })
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function deleteWallet(id) {
  const { data, error } = await supabase
    .from('wallets')
    .delete()
    .eq('id', id)
    .select('id, name')
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function findWallet(id) {
  const { data, error } = await supabase
    .from('wallets')
    .select('*, transactions(*)')
    .eq('id', id)
    .order('transaction_date', { referencedTable: 'transactions', ascending: false })
    .order('created_at', { referencedTable: 'transactions', ascending: false })
    .maybeSingle();
  if (error) throw error;
  return data;
}
