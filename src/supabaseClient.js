// This project uses the LOCAL database only (SQLite via server/, or browser localStorage).
// No Supabase client is bundled: this stub keeps legacy `supabase.from(...)` call sites
// (src/context/AppContext.jsx) compiling and makes every remote call resolve to a clear error,
// matching the behaviour of the original production build (no Supabase env configured).
const error = new Error('Supabase is not used: this app runs on the local database only.');

const query = () => {
  const q = {};
  for (const m of ['select', 'insert', 'update', 'delete', 'upsert', 'order', 'eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'in', 'single', 'maybeSingle']) q[m] = () => q;
  q.then = (resolve) => resolve({ data: null, error });
  return q;
};
const fail = async () => ({ data: null, error });

export const supabase = {
  from: () => query(),
  auth: {
    signInWithPassword: fail,
    signOut: fail,
    getSession: fail,
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
  },
};
