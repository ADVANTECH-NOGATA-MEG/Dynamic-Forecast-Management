// Row click opens details, but not when the click was on a control inside the row.
export const rowOpen = (fn) => (e) => { if (!e.target.closest('input, select, button, textarea, a, label')) fn(); };
