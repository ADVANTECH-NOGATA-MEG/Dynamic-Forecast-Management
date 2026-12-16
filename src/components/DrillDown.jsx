import React, { useState } from 'react';
import Drawer from './Drawer.jsx';
import { OrderDetail } from './Details.jsx';
import { fmt, qs, useApi } from '../lib/hooks.js';
import { downloadCsv } from '../lib/csv.js';
import { rowOpen } from '../lib/rowOpen.js';
import { jpy } from '../lib/format.js';

// Everything behind a chart click: all matching order lines (and the forecast cells) with a CSV export.
export default function DrillDown({ title, filters, urgentDays, onClose }) {
  const { data, error } = useApi(`/api/dashboard/lines${qs({ ...filters, urgentDays, limit: 20000 })}`);
  const [sel, setSel] = useState(null);
  const s = data?.summary;
  const exportCsv = () => downloadCsv('dashboard-orders.csv', ['Order', 'Customer', 'Part', 'Month', 'Qty', 'Amount (JPY)', 'Plant', 'Product line', 'Process', 'District', 'Order date', 'Due date', 'Days ahead', 'Urgent'],
    data.orders.map((o) => [o.orderNo, o.customerName, o.partNo, o.monthKey, o.qty, Math.round(o.amountJpy), o.plant, o.prodLine, o.process, o.district, o.orderDate, o.requestedDate, o.leadDays, o.urgent ? 'urgent' : 'stable']));
  return (
    <Drawer title={title} subtitle={s ? `${fmt(s.lines)} order lines` : ''} onClose={onClose} wide>
      {error && <div className="error">{error}</div>}
      {!data && !error && <p className="hint">Loading…</p>}
      {data && <>
        <div className="grid kpis small">
          <section className="metric"><small>Order quantity</small><strong>{fmt(s.orderQty)}</strong></section>
          <section className="metric"><small>Order amount</small><strong>{jpy(s.orderJpy)}</strong></section>
          <section className="metric"><small>Urgent quantity</small><strong className={s.urgentQty ? 'neg' : ''}>{fmt(s.urgentQty)}</strong></section>
          <section className="metric"><small>Forecast quantity</small><strong>{fmt(s.forecastQty)}</strong></section>
        </div>
        <div className="actions"><button className="ghost" disabled={!data.orders.length} onClick={exportCsv}>Export CSV</button></div>
        <h3>Orders</h3>
        <div className="scroll"><table>
          <thead><tr><th>Order</th><th>Customer</th><th>Part</th><th>Month</th><th className="num">Qty</th><th className="num">Amount</th><th>Plant</th><th>Process</th><th>District</th><th>Ordered</th><th>Due</th><th className="num">Days</th><th /></tr></thead>
          <tbody>{data.orders.slice(0, 1000).map((o) => (
            <tr key={o.id} className="clickable" onClick={rowOpen(() => setSel(o))} title="Click for details">
              <td data-no-i18n>{o.orderNo}</td><td data-no-i18n>{o.customerName}</td><td data-no-i18n>{o.partNo}</td><td data-no-i18n>{o.monthKey}</td><td className="num">{fmt(o.qty)}</td><td className="num">{jpy(o.amountJpy)}</td>
              <td data-no-i18n>{o.plant || '—'}</td><td>{o.process}</td><td data-no-i18n>{o.district || '—'}</td><td data-no-i18n>{o.orderDate || '—'}</td><td data-no-i18n>{o.requestedDate || '—'}</td><td className="num" data-no-i18n>{o.leadDays ?? '—'}</td>
              <td>{o.urgent ? <span className="badge b-over">Urgent</span> : <span className="badge b-covered">Stable</span>}</td>
            </tr>))}</tbody>
        </table>{!data.orders.length && <p className="hint">No order lines.</p>}{data.orders.length > 1000 && <p className="hint">{`Showing the first 1,000 of ${fmt(data.orders.length)} lines — Export CSV has all of them.`}</p>}</div>
        {data.forecast.length > 0 && <>
          <h3>Forecast</h3>
          <div className="scroll"><table><thead><tr><th>Customer</th><th>Part</th><th>Month</th><th className="num">Qty</th></tr></thead>
            <tbody>{data.forecast.slice(0, 500).map((r, i) => <tr key={i}><td data-no-i18n>{r.customerName}</td><td data-no-i18n>{r.partNo}</td><td data-no-i18n>{r.monthKey}</td><td className="num">{fmt(r.qty)}</td></tr>)}</tbody></table></div>
        </>}
      </>}
      {sel && <OrderDetail order={sel} customerName={sel.customerName} onClose={() => setSel(null)} onChanged={() => {}} />}
    </Drawer>
  );
}
