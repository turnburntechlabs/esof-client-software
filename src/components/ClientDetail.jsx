import React, { useState } from 'react';
import { compute, fmtCr, fmtINR, fmtPct, fmtUnits } from '../utils/formulas';
import { Avatar, StatusBadge, ClassTag, Progress, FeeRow, SectionLabel, DetailRow, Btn } from './ui';

export function ClientDetail({ client, onClose, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!client) return null;
  const f = compute(client);

  return (
    <>
      {/* Overlay */}
      <div onClick={onClose} style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)',
        zIndex: 200, animation: 'fadeIn 0.15s',
      }} />

      {/* Panel */}
      <div style={{
        position: 'fixed', right: 0, top: 0, bottom: 0, width: 700,
        background: 'var(--surface)', zIndex: 201, display: 'flex', flexDirection: 'column',
        overflowY: 'auto', animation: 'slideLeft 0.25s cubic-bezier(0.16,1,0.3,1)',
        boxShadow: 'var(--shadow-lg)',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px 16px', borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
          position: 'sticky', top: 0, background: 'var(--surface)', zIndex: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Avatar name={client.client_name} size={46} />
            <div>
              <div style={{ fontSize: 18, fontWeight: 500 }}>{client.client_name}</div>
              <div style={{ fontSize: 11.5, color: 'var(--ink4)', fontFamily: 'var(--font-mono)' }}>
                {client.app_no} · Folio {client.folio_number}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Btn variant="outline" size="sm" onClick={() => onEdit(client)}>✏ Edit</Btn>
            <Btn variant="outline" size="sm" onClick={() => setConfirmDelete(true)} style={{ color: 'var(--red)', borderColor: 'var(--red)' }}>🗑</Btn>
            <button onClick={onClose} style={{
              width: 32, height: 32, border: '1px solid var(--border)', borderRadius: 'var(--radius)',
              background: 'var(--surface)', cursor: 'pointer', fontSize: 16, color: 'var(--ink3)',
            }}>✕</button>
          </div>
        </div>

        {/* Delete confirm */}
        {confirmDelete && (
          <div style={{ margin: '12px 24px', padding: '12px 16px', background: 'var(--red-bg)', borderRadius: 'var(--radius)', border: '1px solid var(--red)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--red)' }}>Remove {client.client_name} permanently?</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <Btn size="sm" variant="outline" onClick={() => setConfirmDelete(false)}>Cancel</Btn>
              <Btn size="sm" variant="danger" onClick={() => { onDelete(client.id); onClose(); }}>Delete</Btn>
            </div>
          </div>
        )}

        {/* Body */}
        <div style={{ padding: '20px 24px', flex: 1 }}>

          {/* Status chips */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
            <StatusBadge status={client.app_status} />
            <StatusBadge status={client.payment_status} />
            <ClassTag cls={client.fund_class} />
            <StatusBadge status={`Welcome: ${client.welcome_letter}`} />
            <StatusBadge status={`Conf Email: ${client.fund_conf_email}`} />
          </div>

          {/* Investment progress */}
          <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 16, marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 500 }}>Investment Progress</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent)' }}>{f.progress_pct.toFixed(0)}%</span>
            </div>
            <Progress value={f.progress_pct} height={8} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 12 }}>
              {[
                { label: 'Total Target', val: fmtCr(client.total_target) },
                { label: 'Contributed', val: fmtCr(client.contribution), color: 'var(--green)' },
                { label: 'Remaining', val: f.to_invest > 0 ? fmtCr(f.to_invest) : '—', color: f.to_invest > 0 ? 'var(--amber)' : 'var(--ink4)' },
              ].map(({ label, val, color }) => (
                <div key={label}>
                  <div style={{ fontSize: 10, color: 'var(--ink4)' }}>{label}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, color: color || 'var(--ink)' }}>{val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Fee engine */}
          <div style={{ marginBottom: 24 }}>
            <SectionLabel>Fee Engine — Live Computation</SectionLabel>
            <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 16 }}>
              <FeeRow label="Units allotted" value={fmtUnits(f.units)} hint="= Contribution ÷ ₹1,00,000" />
              <FeeRow label="NAV per unit" value={fmtINR(f.nav)} hint="= Contribution ÷ Units" />
              <FeeRow label="AUM (verification)" value={fmtCr(f.aum)} hint="= Units × NAV" />
              <FeeRow label={`Man Fee % — ${fmtPct(client.man_fee_pct)} p.a.`} value={fmtINR(f.man_fee_y)} hint="= Contribution × Man Fee %" />
              <FeeRow label="Man Fee (monthly)" value={fmtINR(f.man_fee_m)} hint="= Annual ÷ 12" />
              <FeeRow label={`Dist ${fmtPct(client.dist_pct)} — Dist Amt`} value={fmtINR(f.dist_amt)} hint="= Man Fee M × Dist %" />
              <FeeRow label="Net Man Fee (monthly)" value={fmtINR(f.net_man_fee)} hint="= Man Fee M − Dist Amt" highlight />
              {client.perf_fee_pct > 0 && (
                <FeeRow label={`Perf Fee (${fmtPct(client.perf_fee_pct)})`} value={fmtINR(f.perf_fee)} hint="= Contribution × Perf Fee %" />
              )}
            </div>
          </div>

          {/* Identity */}
          <div style={{ marginBottom: 24 }}>
            <SectionLabel>Client Identity</SectionLabel>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              <DetailRow label="Client Name" value={client.client_name} />
              <DetailRow label="Family Name" value={client.family_name} />
              <DetailRow label="Application No" value={client.app_no} mono />
              <DetailRow label="Folio Number" value={client.folio_number} mono />
              <DetailRow label="Applicant Type" value={client.applicant_type} />
              <DetailRow label="Applicant Status" value={client.applicant_status} />
              <DetailRow label="Holding" value={client.holding} />
              <DetailRow label="Second Holder" value={client.second_holder} />
              <DetailRow label="1st PAN" value={client.pan1} mono />
              <DetailRow label="2nd PAN" value={client.pan2} mono />
            </div>
          </div>

          {/* Demat & Fund */}
          <div style={{ marginBottom: 24 }}>
            <SectionLabel>Demat &amp; Fund Details</SectionLabel>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              <DetailRow label="Demat" value={client.demat} />
              <DetailRow label="Channel" value={client.channel} />
              <DetailRow label="DP ID" value={client.dp_id} mono />
              <DetailRow label="Client ID" value={client.client_id} mono />
              <DetailRow label="Broker" value={client.broker} />
              <DetailRow label="Class (Nuvama)" value={client.class_nuvama} />
              <DetailRow label="Series" value={client.series} mono />
              <DetailRow label="ISIN" value={client.isin} mono />
              <DetailRow label="ISIN Comment" value={client.isin_comment} />
              <DetailRow label="Manage By" value={client.manage_by} />
              <DetailRow label="Manage Fee" value={client.manage_fee} />
              <DetailRow label="Fees" value={client.fees} />
            </div>
          </div>

          {/* Onboarding */}
          <div style={{ marginBottom: 24 }}>
            <SectionLabel>Onboarding &amp; Workflow</SectionLabel>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              <DetailRow label="Fresh / Top-up" value={client.fresh_topup} />
              <DetailRow label="Follow-up Stage" value={client.followup} />
              <DetailRow label="CO Remarks" value={client.co_remarks} />
              <DetailRow label="Month" value={client.month} mono />
              <DetailRow label="Date" value={client.date} mono />
              <DetailRow label="Ref Name" value={client.ref_name} />
            </div>
          </div>

          {/* Contact */}
          <div style={{ marginBottom: 24 }}>
            <SectionLabel>Contact</SectionLabel>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              <DetailRow label="Contact Person" value={client.contact_person} />
              <DetailRow label="Contact No" value={client.contact_no} mono />
              <DetailRow label="Email" value={client.email} />
              <DetailRow label="App Contact No" value={client.app_contact} mono />
            </div>
          </div>

        </div>
      </div>

      <style>{`
        @keyframes slideLeft { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes fadeIn    { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </>
  );
}
