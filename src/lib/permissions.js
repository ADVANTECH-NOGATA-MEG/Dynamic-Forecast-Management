import { createContext, useContext } from 'react';

// Which resource (see server/rbac.js) a page needs before it is shown. Settings is open to everyone.
export const PAGE_RESOURCE = {
  dashboard: 'analytics', analytics: 'analytics', accounts: 'crm', pipeline: 'analytics', forecast: 'forecast', orders: 'orders', leadtime: 'supply', offset: 'offset',
  waterfall: 'versions', analysis: 'versions', mrp: 'analytics', boms: 'boms', customers: 'customers', products: 'products',
  exceptions: 'exceptions', logs: 'audit', users: 'users', datasources: 'system', settings: null,
};

export const PermissionContext = createContext({ permissions: {}, restricted: false });
export const usePermissions = () => {
  const ctx = useContext(PermissionContext);
  const has = (resource, action) => !resource || (ctx.permissions[resource] || '').includes(action);
  return { ...ctx, canRead: (r) => has(r, 'r'), canWrite: (r) => has(r, 'w'), canOpen: (page) => has(PAGE_RESOURCE[page], 'r') };
};

// Read-only pages: the server refuses every write anyway; this also hides the controls so nobody is invited to try.
// Filters, tabs and "compare" buttons are left alone: only add-forms, imports, edit/delete buttons and editable cells go.
const WRITE_BUTTON = /^(Delete|Dismiss|Edit|Deactivate|Activate|Save|Convert|Add|Add to forecast|Clear all|Set cell|Import)\b/;
export function lockWrites(root) {
  root.querySelectorAll('form.inline, form[data-write], label.file').forEach((el) => { el.style.display = 'none'; el.dataset.locked = '1'; });
  // editable cells keep showing their value, they just stop accepting input
  root.querySelectorAll('td input, td select, td textarea, li input[type="checkbox"]').forEach((el) => { if (!el.disabled) { el.disabled = true; el.dataset.locked = '1'; } });
  root.querySelectorAll('button').forEach((b) => { if (b.classList.contains('danger') || (b.closest('td, li') && WRITE_BUTTON.test(b.textContent.trim()))) { b.style.display = 'none'; b.dataset.locked = '1'; } });
}
