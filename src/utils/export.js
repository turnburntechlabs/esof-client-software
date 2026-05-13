import { compute } from './formulas';

export function exportToCSV(clients) {
  const headers = [
    'Sr','App No','Client Name','Family Name','Fund Class','Channel',
    'Applicant Type','Applicant Status','Holding','Folio Number',
    'App Status','Payment Status','Fresh/Top-up','Follow-up',
    'Total Target (₹)','Commitment (₹)','Contribution (₹)',
    'To Be Invest (₹)','Units','NAV (₹)','AUM (₹)',
    'Man Fee %','Man Fee Annual (₹)','Man Fee Monthly (₹)',
    'Dist %','Dist Amt Monthly (₹)','Net Man Fee Monthly (₹)',
    'Perf Fee %','Perf Fee (₹)',
    'Demat','DP ID','Client ID','Broker',
    'PAN 1','PAN 2','Contact Person','Contact No','Email',
    'Welcome Letter','Fund Conf Email',
    'Manage By','Manage Fee','Series','ISIN',
    'Class (Nuvama)','Date','Month',
  ];

  const rows = clients.map(c => {
    const f = compute(c);
    return [
      c.sr, c.app_no, c.client_name, c.family_name, c.fund_class, c.channel,
      c.applicant_type, c.applicant_status, c.holding, c.folio_number,
      c.app_status, c.payment_status, c.fresh_topup, c.followup,
      c.total_target, c.commitment, c.contribution,
      f.to_invest.toFixed(0), f.units.toFixed(2), f.nav.toFixed(2), f.aum.toFixed(0),
      (c.man_fee_pct * 100).toFixed(2) + '%',
      f.man_fee_y.toFixed(2), f.man_fee_m.toFixed(2),
      (c.dist_pct * 100).toFixed(2) + '%',
      f.dist_amt.toFixed(2), f.net_man_fee.toFixed(2),
      (c.perf_fee_pct * 100).toFixed(2) + '%', f.perf_fee.toFixed(2),
      c.demat, c.dp_id, c.client_id, c.broker,
      c.pan1, c.pan2, c.contact_person, c.contact_no, c.email,
      c.welcome_letter, c.fund_conf_email,
      c.manage_by, c.manage_fee, c.series, c.isin,
      c.class_nuvama, c.date, c.month,
    ].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `esof_client_master_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
