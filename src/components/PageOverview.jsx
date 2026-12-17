import React from 'react';
import { fmt, useApi } from '../lib/hooks.js';
import { jpyShort } from '../lib/format.js';

const period = (a, b) => (a ? (a === b ? a : `${a} → ${b}`) : '—');
const pct = (n, d) => (d ? `${Math.round((100 * n) / d)}%` : '—');

// What each page needs before it can show anything useful, and how to get it there.
const NEEDS = {
  forecast: 'No forecast is loaded yet. Import the customers’ forecast (Excel / CSV) on this page, or add an automatic data source of type Forecast. Offset, versions and material forecast all build on it.',
  pipeline: 'No opportunities yet. Add the deals you are working on with “Add” below; weighted pipeline and Commit / Best case appear as soon as there is one.',
  leadtime: 'No lead times yet. Open the “Lead times” tab below: give each model its production and shipping days (or a whole product line at once), or import the list. Add the BOM too so material lead times are included.',
  offset: 'Offset compares forecast with orders, so it needs a forecast. Import the forecast first.',
  waterfall: 'Versions are snapshots of the forecast. Import a forecast, then save a version here to start comparing.',
  analysis: 'Version analysis needs at least two saved forecast versions.',
  mrp: 'Material forecast needs a forecast and a BOM (stock is optional). Import them first.',
  boms: 'No BOM yet. Import the bill of materials (top part, component, quantity).',
  orders: 'No orders yet. Import orders on this page, or add an automatic data source of type Orders.',
  accounts: 'No customers yet. Import orders (customers are created from them) or add customers on the Customers page.',
};

// kpis + empty check per page, from /api/overview
function build(page, o) {
  const c = o.company || {};
  switch (page) {
    case 'orders': return { empty: !o.orders.lines, kpis: [['Order lines', fmt(o.orders.lines)], ['Quantity', fmt(o.orders.qty)], ['Amount', jpyShort(o.orders.jpy)], ['Customers', fmt(o.orders.customers)], ['Months', period(o.orders.first, o.orders.last)]] };
    case 'forecast': return { empty: !o.forecast.rows, kpis: [['Forecast rows', fmt(o.forecast.rows)], ['Quantity', fmt(o.forecast.qty)], ['Customers', fmt(o.forecast.customers)], ['Parts', fmt(o.forecast.parts)], ['Months', period(o.forecast.first, o.forecast.last)]] };
    case 'offset': return { empty: !o.forecast.rows, kpis: [['Forecast quantity', fmt(o.forecast.qty)], ['Order quantity', fmt(o.orders.qty)], ['Coverage', pct(o.orders.qty, o.forecast.qty)], ['Months', period(o.forecast.first, o.forecast.last)]] };
    case 'pipeline': return { empty: !o.opportunities.total, kpis: [['Opportunities', fmt(o.opportunities.total)], ['Open', fmt(o.opportunities.open)], ['Open quantity', fmt(o.opportunities.openQty)]] };
    case 'accounts': return { empty: !o.customers.n, kpis: [['Customers', fmt(o.customers.n)], ['Customers with orders', fmt(o.orders.customers)], ['Open tasks', fmt(o.activities.open)], ['Overdue tasks', fmt(o.activities.overdue)]] };
    case 'customers': return { empty: false, kpis: [['Customers', fmt(o.customers.n)], ['Active', fmt(o.customers.active)], ['With orders', fmt(o.orders.customers)]] };
    case 'products': return { empty: false, kpis: [['Products', fmt(o.products)]] };
    case 'leadtime': return { empty: !c.leadTimes, kpis: [['Lead times registered', fmt(c.leadTimes)], ['BOM lines', fmt(c.boms?.n)], ['Stock records', fmt(c.inventory)], ['Order lines', fmt(o.orders.lines)]] };
    case 'boms': return { empty: !c.boms?.n, kpis: [['BOM lines', fmt(c.boms?.n)], ['Models with a BOM', fmt(c.boms?.tops)]] };
    case 'mrp': return { empty: !o.forecast.rows || !c.boms?.n, kpis: [['Forecast rows', fmt(o.forecast.rows)], ['BOM lines', fmt(c.boms?.n)], ['Stock records', fmt(c.inventory)]] };
    case 'waterfall': return { empty: !c.versions?.n, kpis: [['Saved versions', fmt(c.versions?.n)], ['Forecast rows', fmt(o.forecast.rows)]] };
    case 'analysis': return { empty: (c.versions?.n || 0) < 2, kpis: [['Saved versions', fmt(c.versions?.n)]] };
    case 'analytics': return { empty: !o.orders.lines, kpis: [['Order lines', fmt(o.orders.lines)], ['Forecast rows', fmt(o.forecast.rows)], ['Customers', fmt(o.orders.customers)]] };
    case 'exceptions': return { empty: false, kpis: [['Open exceptions', fmt(c.exceptions)]] };
    case 'datasources': return { empty: false, kpis: [['Sources', fmt(c.sources?.n)], ['Switched on', fmt(c.sources?.enabled)]] };
    default: return null;
  }
}

export default function PageOverview({ page }) {
  const { data: o } = useApi('/api/overview');
  if (!o) return null;
  const b = build(page, o);
  if (!b) return null;
  const need = b.empty ? NEEDS[page] : null;
  return (
    <section className="overview">
      <div className="overview-kpis">{b.kpis.filter(([, v]) => v != null && v !== 'NaN').map(([label, v]) => <div key={label} className="ov"><small>{label}</small><b data-no-i18n>{v}</b></div>)}</div>
      {need && <p className="overview-need">{need} <a href="#/datasources">Automatic data sources</a></p>}
    </section>
  );
}
