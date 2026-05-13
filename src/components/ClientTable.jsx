import React from 'react';
import { compute, fmtCr, fmtINR, fmtPct, fmtUnits, aggregatePortfolio } from '../utils/formulas';
import { Avatar, StatusBadge, ClassTag } from './ui';

function Th({ label, sortKey, currentKey, currentDir, onSort }) {
  const active = currentKey === sortKey;
  return (
    <th onClick={() => onSort(sortKey)} style={{
      padding: '8px 12px', textAlign: sortKey && ['total_target','contribution','man_fee_m','net_man_fee'].includes(sortKey) ? 'right' : 'left',
      fontSize: 10.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em',
      color: active ? 'var(--accent)' : 'var(--ink3)', borderBottom: '1px solid var(--border)',
      background: 'var(--surface2)', whiteSpace: 'nowrap', cursor: sortKey ? 'pointer' : 'default',
      userSelect: 'none',
    }}>
      {label} {active ? (currentDir === 'asc' ? '↑' : '↓') : ''}
    </th>
  );
}

export function ClientTable({ clients, onSelect, sortKey, sortDir, setSort }) {
  const agg = aggregatePortfolio(clients);

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
        <thead>
          <tr>
            <Th label="#"            sortKey="sr"           currentKey={sortKey} currentDir={sortDir} onSort={setSort} />
            <Th label="App No"       sortKey="app_no"       currentKey={sortKey} currentDir={sortDir} onSort={setSort} />
            <Th label="Client"       sortKey="client_name"  currentKey={sortKey} currentDir={sortDir} onSort={setSort} />
            <Th label="Class"        sortKey="fund_class"   currentKey={sortKey} currentDir={sortDir} onSort={setSort} />
            <Th label="Channel"      sortKey="channel"      currentKey={sortKey} currentDir={sortDir} onSort={setSort} />
            <Th label="App Status"   sortKey="app_status"   currentKey={sortKey} currentDir={sortDir} onSort={setSort} />
            <Th label="Payment"      sortKey="payment_status" currentKey={sortKey} currentDir={sortDir} onSort={setSort} />
            <Th label="Target ₹"     sortKey="total_target" currentKey={sortKey} currentDir={sortDir} onSort={setSort} />
            <Th label="Contribution ₹" sortKey="contribution" currentKey={sortKey} currentDir={sortDir} onSort={setSort} />
            <Th label="To Invest ₹"  />
            <Th label="Units"        />
            <Th label="Man Fee M"    />
            <Th label="Net Fee M"    />
            <Th label="Broker"       sortKey="broker"       currentKey={sortKey} currentDir={sortDir} onSort={setSort} />
            <Th label="Demat"        />
            <Th label="Manage"       />
          </tr>
        </thead>
        <tbody>
          {clients.map(c => {
            const f = compute(c);
            const needsAttn = c.app_status?.toLowerCase().startsWith('to be') || c.payment_status?.toLowerCase() === 'pending';
            return (
              <tr key={c.id} onClick={() => onSelect(c)}
                style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', background: needsAttn ? 'var(--amber-bg)' : undefined, transition: 'background 0.1s' }}
                onMouseEnter={e => !needsAttn && (e.currentTarget.style.background = 'var(--surface2)')}
                onMouseLeave={e => !needsAttn && (e.currentTarget.style.background = '')}
              >
                <td style={{ padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink3)' }}>{c.sr}</td>
                <td style={{ padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>{c.app_no}</td>
                <td style={{ padding: '8px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar name={c.client_name} size={22} />
                    <span>{c.client_name}</span>
                  </div>
                </td>
                <td style={{ padding: '8px 12px' }}><ClassTag cls={c.fund_class} /></td>
                <td style={{ padding: '8px 12px', fontSize: 12, color: 'var(--ink2)' }}>{c.channel}</td>
                <td style={{ padding: '8px 12px' }}><StatusBadge status={c.app_status} /></td>
                <td style={{ padding: '8px 12px' }}><StatusBadge status={c.payment_status} /></td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12 }}>{fmtCr(c.total_target)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 500 }}>{fmtCr(c.contribution)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12, color: f.to_invest > 0 ? 'var(--amber)' : 'var(--ink4)' }}>
                  {f.to_invest > 0 ? fmtCr(f.to_invest) : '—'}
                </td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12 }}>{fmtUnits(f.units)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12 }}>{f.man_fee_m > 0 ? fmtINR(f.man_fee_m) : '—'}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent)' }}>{f.net_man_fee > 0 ? fmtINR(f.net_man_fee) : '—'}</td>
                <td style={{ padding: '8px 12px', fontSize: 11.5, color: 'var(--ink3)', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.broker}</td>
                <td style={{ padding: '8px 12px', fontSize: 12 }}>{c.demat}</td>
                <td style={{ padding: '8px 12px' }}>
                  <span style={{ fontSize: 11, background: 'var(--accent-light)', color: 'var(--accent)', padding: '2px 6px', borderRadius: 4, fontWeight: 500 }}>{c.manage_by}</span>
                </td>
              </tr>
            );
          })}
        </tbody>

        {/* Totals row */}
        <tfoot>
          <tr style={{ borderTop: '2px solid var(--border2)', background: 'var(--surface2)' }}>
            <td colSpan={7} style={{ padding: '8px 12px', fontSize: 11, color: 'var(--ink3)', fontWeight: 600 }}>
              TOTALS — {clients.length} clients
            </td>
            <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600 }}>{fmtCr(agg.total_target)}</td>
            <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600 }}>{fmtCr(agg.total_contribution)}</td>
            <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--amber)', fontWeight: 600 }}>{agg.total_to_invest > 0 ? fmtCr(agg.total_to_invest) : '—'}</td>
            <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600 }}>{fmtUnits(agg.total_units)}</td>
            <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600 }}>{fmtINR(agg.total_man_fee_m)}</td>
            <td style={{ padding: '8px 12px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>{fmtINR(agg.total_net_man_fee)}</td>
            <td colSpan={3} />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
