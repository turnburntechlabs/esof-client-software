import React from 'react';
import { compute, fmtCr, fmtINR } from '../utils/formulas';
import { Avatar, StatusBadge, ClassTag, Progress, Card } from './ui';

export function ClientCards({ clients, onSelect }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
      {clients.map(c => {
        const f = compute(c);
        return (
          <Card key={c.id} onClick={() => onSelect(c)} style={{ padding: 16, cursor: 'pointer', transition: 'box-shadow 0.15s, transform 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = ''; }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar name={c.client_name} size={40} />
                <div>
                  <div style={{ fontWeight: 500, fontSize: 14 }}>{c.client_name}</div>
                  <div style={{ fontSize: 11, color: 'var(--ink4)', fontFamily: 'var(--font-mono)' }}>{c.app_no}</div>
                </div>
              </div>
              <ClassTag cls={c.fund_class} />
            </div>

            {/* Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 10, color: 'var(--ink4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Contribution</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 500 }}>{fmtCr(c.contribution)}</div>
              </div>
              <div>
                <div style={{ fontSize: 10, color: 'var(--ink4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Net Fee / Mo</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--accent)' }}>{f.net_man_fee > 0 ? fmtINR(f.net_man_fee) : '—'}</div>
              </div>
              <div>
                <div style={{ fontSize: 10, color: 'var(--ink4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Units</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>{f.units.toFixed(2)}</div>
              </div>
              <div>
                <div style={{ fontSize: 10, color: 'var(--ink4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>To Invest</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: f.to_invest > 0 ? 'var(--amber)' : 'var(--ink4)' }}>
                  {f.to_invest > 0 ? fmtCr(f.to_invest) : '—'}
                </div>
              </div>
            </div>

            {/* Progress */}
            <Progress value={f.progress_pct} height={5} />

            {/* Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
              <StatusBadge status={c.payment_status} />
              <span style={{ fontSize: 11, color: 'var(--ink4)' }}>{c.channel} · {c.demat}</span>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
