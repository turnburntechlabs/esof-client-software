import React, { useState, useEffect } from 'react';
import { Modal, FormField, Input, Select, Btn, SectionLabel } from './ui';
import { DROPDOWN_OPTIONS } from '../data/clients';

const BLANK = {
  client_name: '', family_name: '', app_no: '', folio_number: '',
  channel: 'Direct', applicant_type: 'Individual',
  applicant_status: 'Domestic - Resident Individuals',
  holding: 'Single', second_holder: '',
  fresh_topup: 'New', followup: '1 KYC In Progress',
  app_status: 'Draft', co_remarks: '',
  payment_status: 'Pending', fees: 'Fixed',
  fund_class: 'DF1', demat: 'NSDL',
  dp_id: '', client_id: '', broker: '',
  total_target: '', commitment: '0', contribution: '',
  pan1: '', pan2: '',
  contact_person: '', contact_no: '', email: '', app_contact: '',
  welcome_letter: 'Pending', fund_conf_email: 'Pending',
  manage_by: 'AIF', manage_fee: 'Charges',
  series: '', isin: '', isin_comment: '',
  man_fee_pct: '0.01', dist_pct: '0', perf_fee_pct: '0',
  date: new Date().toISOString().slice(0,10),
  month: new Date().toISOString().slice(0,7),
};

export function ClientForm({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState(BLANK);

  useEffect(() => {
    if (open) setForm(initial ? { ...BLANK, ...initial } : BLANK);
  }, [open, initial]);

  const set = (key) => (val) => setForm(f => ({ ...f, [key]: val }));

  const handleSave = () => {
    if (!form.client_name.trim()) { alert('Client name is required'); return; }
    onSave({
      ...form,
      total_target:  parseFloat(form.total_target  || 0),
      commitment:    parseFloat(form.commitment    || 0),
      contribution:  parseFloat(form.contribution  || 0),
      man_fee_pct:   parseFloat(form.man_fee_pct   || 0),
      dist_pct:      parseFloat(form.dist_pct      || 0),
      perf_fee_pct:  parseFloat(form.perf_fee_pct  || 0),
    });
    onClose();
  };

  const G = ({ span, children }) => (
    <div style={{ gridColumn: span === 2 ? '1/-1' : undefined }}>{children}</div>
  );

  return (
    <Modal open={open} onClose={onClose} width={700}
      title={initial ? `Edit — ${initial.client_name}` : 'New Client'}
      footer={<>
        <Btn variant="outline" onClick={onClose}>Cancel</Btn>
        <Btn variant="primary" onClick={handleSave}>{initial ? 'Save Changes' : 'Add Client'}</Btn>
      </>}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 16px' }}>

        <G span={2}><SectionLabel>Client Identity</SectionLabel></G>

        <G span={2}><FormField label="Client Name" required>
          <Input value={form.client_name} onChange={set('client_name')} placeholder="Full legal name" />
        </FormField></G>

        <FormField label="Family Name">
          <Input value={form.family_name} onChange={set('family_name')} placeholder="Family / group" />
        </FormField>
        <FormField label="Application No">
          <Input value={form.app_no} onChange={set('app_no')} placeholder="ENIG100xxx" />
        </FormField>
        <FormField label="Folio Number">
          <Input value={form.folio_number} onChange={set('folio_number')} placeholder="903933xxxx" />
        </FormField>
        <FormField label="Channel">
          <Select value={form.channel} onChange={set('channel')} options={DROPDOWN_OPTIONS.channel} />
        </FormField>
        <FormField label="Applicant Type">
          <Select value={form.applicant_type} onChange={set('applicant_type')} options={DROPDOWN_OPTIONS.applicant_type} />
        </FormField>
        <FormField label="Applicant Status">
          <Select value={form.applicant_status} onChange={set('applicant_status')} options={DROPDOWN_OPTIONS.applicant_status} />
        </FormField>
        <FormField label="Holding">
          <Select value={form.holding} onChange={set('holding')} options={DROPDOWN_OPTIONS.holding} />
        </FormField>
        <FormField label="Second Holder">
          <Input value={form.second_holder} onChange={set('second_holder')} placeholder="Name if joint" />
        </FormField>

        <G span={2}><SectionLabel>Investment Details</SectionLabel></G>

        <FormField label="Fund Class">
          <Select value={form.fund_class} onChange={set('fund_class')} options={DROPDOWN_OPTIONS.fund_class} />
        </FormField>
        <FormField label="Demat">
          <Select value={form.demat} onChange={set('demat')} options={DROPDOWN_OPTIONS.demat} />
        </FormField>
        <FormField label="Total Target (₹)">
          <Input value={form.total_target} onChange={set('total_target')} type="number" placeholder="10000000" />
        </FormField>
        <FormField label="Contribution (₹)">
          <Input value={form.contribution} onChange={set('contribution')} type="number" placeholder="10000000" />
        </FormField>
        <FormField label="Commitment (₹)">
          <Input value={form.commitment} onChange={set('commitment')} type="number" placeholder="0" />
        </FormField>
        <FormField label="Fees">
          <Select value={form.fees} onChange={set('fees')} options={DROPDOWN_OPTIONS.fees} />
        </FormField>
        <FormField label="Man Fee %">
          <Input value={form.man_fee_pct} onChange={set('man_fee_pct')} type="number" step="0.001" placeholder="0.01" />
        </FormField>
        <FormField label="Dist %">
          <Input value={form.dist_pct} onChange={set('dist_pct')} type="number" step="0.001" placeholder="0" />
        </FormField>
        <FormField label="Perf Fee %">
          <Input value={form.perf_fee_pct} onChange={set('perf_fee_pct')} type="number" step="0.001" placeholder="0" />
        </FormField>
        <FormField label="Broker">
          <Input value={form.broker} onChange={set('broker')} placeholder="Broker name" />
        </FormField>

        <G span={2}><SectionLabel>Onboarding Status</SectionLabel></G>

        <FormField label="App Status">
          <Select value={form.app_status} onChange={set('app_status')} options={DROPDOWN_OPTIONS.app_status} />
        </FormField>
        <FormField label="Payment Status">
          <Select value={form.payment_status} onChange={set('payment_status')} options={DROPDOWN_OPTIONS.payment_status} />
        </FormField>
        <FormField label="Fresh / Top-up">
          <Select value={form.fresh_topup} onChange={set('fresh_topup')} options={DROPDOWN_OPTIONS.fresh_topup} />
        </FormField>
        <FormField label="Follow-up Stage">
          <Select value={form.followup} onChange={set('followup')} options={DROPDOWN_OPTIONS.followup} />
        </FormField>
        <FormField label="Manage By">
          <Select value={form.manage_by} onChange={set('manage_by')} options={DROPDOWN_OPTIONS.manage_by} />
        </FormField>
        <FormField label="Manage Fee">
          <Select value={form.manage_fee} onChange={set('manage_fee')} options={DROPDOWN_OPTIONS.manage_fee} />
        </FormField>
        <FormField label="Welcome Letter">
          <Select value={form.welcome_letter} onChange={set('welcome_letter')} options={DROPDOWN_OPTIONS.welcome_letter} />
        </FormField>
        <FormField label="Fund Conf Email">
          <Select value={form.fund_conf_email} onChange={set('fund_conf_email')} options={DROPDOWN_OPTIONS.fund_conf_email} />
        </FormField>

        <G span={2}><SectionLabel>Fund / Nuvama Details</SectionLabel></G>

        <FormField label="Series">
          <Input value={form.series} onChange={set('series')} placeholder="13DEC24" />
        </FormField>
        <FormField label="ISIN">
          <Input value={form.isin} onChange={set('isin')} />
        </FormField>
        <FormField label="Date">
          <Input value={form.date} onChange={set('date')} type="date" />
        </FormField>
        <FormField label="Month">
          <Input value={form.month} onChange={set('month')} type="month" />
        </FormField>

        <G span={2}><SectionLabel>KYC / Contact</SectionLabel></G>
        <FormField label="PAN Card 1"><Input value={form.pan1} onChange={set('pan1')} /></FormField>
        <FormField label="PAN Card 2"><Input value={form.pan2} onChange={set('pan2')} /></FormField>
        <FormField label="Contact Person"><Input value={form.contact_person} onChange={set('contact_person')} /></FormField>
        <FormField label="Contact No"><Input value={form.contact_no} onChange={set('contact_no')} /></FormField>
        <G span={2}><FormField label="Email"><Input value={form.email} onChange={set('email')} type="email" /></FormField></G>

        <G span={2}><SectionLabel>Demat IDs</SectionLabel></G>
        <FormField label="DP ID"><Input value={form.dp_id} onChange={set('dp_id')} /></FormField>
        <FormField label="Client ID"><Input value={form.client_id} onChange={set('client_id')} /></FormField>
        <FormField label="CO Remarks"><Input value={form.co_remarks} onChange={set('co_remarks')} /></FormField>
        <FormField label="ISIN Comment"><Input value={form.isin_comment} onChange={set('isin_comment')} /></FormField>
      </div>
    </Modal>
  );
}
