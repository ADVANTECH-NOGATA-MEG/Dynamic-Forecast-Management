// Extra source fields kept with a record (end customer, sales person, amounts, ...): flat key/value pairs only, bounded in size.
export function cleanMeta(m) {
  if (!m || typeof m !== 'object' || Array.isArray(m)) return null;
  const out = {};
  for (const [k, v] of Object.entries(m).slice(0, 40)) if (v !== '' && v != null && (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean')) out[String(k).slice(0, 40)] = typeof v === 'string' ? v.slice(0, 500) : v;
  const json = JSON.stringify(out);
  return json === '{}' || json.length > 6000 ? null : json;
}
export const parseMeta = (s) => { try { return s ? JSON.parse(s) : {}; } catch { return {}; } };
