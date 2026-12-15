// Reconstructed from the original production bundle (dist/assets/index-DKnUZ0kk.js, `S0`/`ql`).
// The shipped build used a stub that reports a "Supabase env is missing" error for every call,
// i.e. all business data runs in local/API mode. Keep that behaviour unless env is provided.
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

const createStub = () => {
  const error = new Error('Supabase env is missing (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).');
  const query = () => {
    const q = {};
    for (const m of ['select', 'insert', 'update', 'delete', 'upsert', 'order', 'eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'in', 'single', 'maybeSingle']) q[m] = () => q;
    q.then = (resolve) => resolve({ data: null, error });
    return q;
  };
  const fail = async () => ({ data: null, error });
  return {
    from: () => query(),
    auth: {
      signInWithPassword: fail,
      signOut: fail,
      getSession: fail,
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
  };
};

export const supabase = url && key ? createClient(url, key) : createStub();
