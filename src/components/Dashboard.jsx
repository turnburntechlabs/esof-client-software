import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { aggregatePortfolio, fmtCr, fmtINR, compute } from '../utils/formulas';
import { Card, Progress } from './ui';

const COLORS = ['#1a56a4','#047857','#b45309','#6d28d9','#be185d','#0e7490','#0369a1','#92400e'];

export function Dashboard({ clients }) {
  const agg = aggregatePortfolio(clients);
  const totalClients = clients.length;
  const completed    = clients.filter(c => c.app_status === 'Completed').length;
  const progressPct  = agg.total_target > 0 ? (agg.total_contribution / agg.total_target) * 100 : 100;

  // Class breakdown
  const classCounts = {};
  clients.forEach(c => { classCounts[c.fund_class] = (classCounts[c.fund_class] || 0) + c.contribution; });
  const classPie = Object.entries(classCounts).map(([name, value]) => ({ name, value }));

  // Channel breakdown
  const channelCounts = {};
  clients.forEach(c => { channelCounts[c.channel] = (channelCounts[c.channel] || 0) + c.contribution; });
  const channelBar = Object.entries(channelCounts).map(([channel, contribution]) => ({ channel, contribution: contribution / 10000000 }));

  // Monthly contribution
  const monthlyCounts = {};
  clients.forEach(c => { monthlyCounts[c.month] = (monthlyCounts[c.month] || 0) + c.contribution; });
  const monthlyBar = Object.entries(monthlyCounts).sort().map(([month, amount]) => ({ month, amount: amount / 10000000 }));

  // Top clients by contribution
  const topClients = [...clients].sort((a, b) => b.contribution - a.contribution).slice(0, 8);

  const KPI = ({ label, value, sub, accent, left }) => (
    <Card style={{ padding: '16px 18px', borderLeft: left ? `3px solid ${left}` : undefined }}>
      <div style={{ fontSize: 10.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink4)', marginBottom: 6 }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 500, color: accent || 'var(--ink)', letterSpacing: '-0.02em' }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--ink4)', marginTop: 3 }}>{sub}</div>}
    </Card>
  );

  return (
    <div style={{ padding: '20px 24px' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 26, letterSpacing: '-0.02em' }}>Portfolio Overview</h1>
        <p style={{ fontSize: 13, color: 'var(--ink3)', marginTop: 4 }}>ESOF AIF — Client Master Summary</p>
      </div>

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        <KPI label="Total AUM" value={fmtCr(agg.total_contribution)} sub={`${totalClients} clients · ${fmtCr(agg.total_target)} target`} left="var(--accent)" />
        <KPI label="Net Man Fee / Month" value={fmtINR(agg.total_net_man_fee)} sub={`Annualised: ${fmtINR(agg.total_net_man_fee * 12)}`} accent="var(--accent)" />
        <KPI label="Completed" value={`${completed} / ${totalClients}`} sub={`${Math.round((completed / Math.max(1, totalClients)) * 100)}% onboarding rate`} />
        <KPI label="Pending to Invest" value={fmtCr(agg.total_to_invest)} sub={`${clients.filter(c => compute(c).to_invest > 0).length} clients pending`} accent="var(--amber)" />
      </div>

      {/* Investment progress bar */}
      <Card style={{ padding: '16px 20px', marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 500 }}>Portfolio Deployment</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--accent)' }}>{progressPct.toFixed(1)}%</span>
        </div>
        <Progress value={progressPct} height={10} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 11, color: 'var(--ink4)' }}>
          <span>Contributed: {fmtCr(agg.total_contribution)}</span>
          <span>Target: {fmtCr(agg.total_target)}</span>
        </div>
      </Card>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 20 }}>

        {/* Class pie */}
        <Card style={{ padding: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink4)', marginBottom: 14 }}>AUM by Fund Class</div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={classPie} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={2} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                {classPie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={v => fmtCr(v)} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Channel bar */}
        <Card style={{ padding: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink4)', marginBottom: 14 }}>AUM by Channel (₹ Cr)</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={channelBar} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="channel" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => `₹${v.toFixed(2)} Cr`} />
              <Bar dataKey="contribution" fill="var(--accent)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Monthly bar */}
        <Card style={{ padding: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink4)', marginBottom: 14 }}>Inflows by Month (₹ Cr)</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={monthlyBar} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={v => `₹${v.toFixed(2)} Cr`} />
              <Bar dataKey="amount" fill="var(--green)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Fee breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
        <Card style={{ padding: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink4)', marginBottom: 14 }}>Fee Summary (Monthly)</div>
          {[
            { label: 'Gross Man Fee', value: fmtINR(agg.total_man_fee_m) },
            { label: 'Distributor Payouts', value: fmtINR(agg.total_dist_amt), neg: true },
            { label: 'Net Man Fee', value: fmtINR(agg.total_net_man_fee), highlight: true },
            { label: 'Annualised Net Fee', value: fmtINR(agg.total_net_man_fee * 12), highlight: true },
          ].map(({ label, value, highlight, neg }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)', fontWeight: highlight ? 600 : 400 }}>
              <span style={{ fontSize: 13, color: neg ? 'var(--red)' : 'var(--ink2)' }}>{label}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: highlight ? 'var(--accent)' : neg ? 'var(--red)' : 'var(--ink)' }}>{neg ? `(${value})` : value}</span>
            </div>
          ))}
        </Card>

        {/* Top clients */}
        <Card style={{ padding: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink4)', marginBottom: 14 }}>Top Clients by AUM</div>
          {topClients.map((c, i) => (
            <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink4)', width: 16 }}>#{i+1}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12.5 }}>{c.client_name}</div>
                <Progress value={agg.total_contribution > 0 ? (c.contribution / agg.total_contribution) * 100 : 0} height={3} />
              </div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent)' }}>{fmtCr(c.contribution)}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
