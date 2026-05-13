import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useClients } from './hooks/useClients';
import { Dashboard } from './components/Dashboard';
import { ClientTable } from './components/ClientTable';
import { ClientCards } from './components/ClientCards';
import { ClientDetail } from './components/ClientDetail';
import { ClientForm } from './components/ClientForm';
import { Btn, Avatar, StatusBadge, ClassTag } from './components/ui';
import { DROPDOWN_OPTIONS } from './data/clients';
import { exportToCSV } from './utils/export';
import { fmtCr, aggregatePortfolio } from './utils/formulas';

// ── Main Clients Page ─────────────────────────────────────────
function ClientsPage({ hook }) {
  const { filtered, search, setSearch, filters, setFilter, clearFilters,
          sortKey, sortDir, setSort, addClient, updateClient, deleteClient } = hook;
  const [view, setView] = useState('table');
  const [selected, setSelected] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);

  const handleEdit = (c) => { setSelected(null); setEditTarget(c); };
  const handleSave = (data) => {
    if (editTarget) { updateClient(editTarget.id, data); setEditTarget(null); }
    else { const nc = addClient(data); setSelected(nc); }
  };

  const FilterChip = ({ label, filterKey, value }) => {
    const active = filters[filterKey] === value;
    return (
      <span onClick={() => setFilter(filterKey, active ? 'all' : value)} style={{
        padding: '3px 10px', borderRadius: 20, fontSize: 11.5, cursor: 'pointer',
        background: active ? 'var(--accent)' : 'var(--surface)',
        color: active ? '#fff' : 'var(--ink2)',
        border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
        whiteSpace: 'nowrap', transition: 'all 0.15s',
      }}>{label}</span>
    );
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '248px 1fr', minHeight: 'calc(100vh - 56px)' }}>

      {/* Sidebar */}
      <aside style={{ background: 'var(--surface)', borderRight: '1px solid var(--border)', overflowY: 'auto', position: 'sticky', top: 56, height: 'calc(100vh - 56px)' }}>
        <div style={{ padding: '12px 12px 8px' }}>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="🔍 Search clients…"
            style={{ width: '100%', padding: '7px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: 12.5, fontFamily: 'var(--font-sans)', background: 'var(--surface2)', outline: 'none' }}
          />
        </div>
        <div style={{ padding: '0 12px 10px', display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          <span onClick={clearFilters} style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11.5, cursor: 'pointer', background: !Object.values(filters).some(v=>v&&v!=='all') ? 'var(--accent)' : 'var(--surface)', color: !Object.values(filters).some(v=>v&&v!=='all') ? '#fff' : 'var(--ink2)', border: '1px solid var(--border)' }}>All</span>
          <FilterChip label="Completed" filterKey="app_status" value="Completed" />
          <FilterChip label="Pending" filterKey="payment_status" value="Pending" />
          <FilterChip label="AIF" filterKey="manage_by" value="AIF" />
          <FilterChip label="Direct" filterKey="channel" value="Direct" />
          <FilterChip label="Distributor" filterKey="channel" value="Distributor" />
          <FilterChip label="NSDL" filterKey="demat" value="NSDL" />
          <FilterChip label="CDSL" filterKey="demat" value="CDSL" />
        </div>

        <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink4)', padding: '4px 20px 8px' }}>
          Clients ({filtered.length})
        </div>
        {filtered.map(c => (
          <div key={c.id} onClick={() => setSelected(c)}
            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 12px', cursor: 'pointer', background: selected?.id === c.id ? 'var(--accent-light)' : 'transparent', transition: 'background 0.1s', margin: '1px 4px', borderRadius: 'var(--radius)' }}
            onMouseEnter={e => selected?.id !== c.id && (e.currentTarget.style.background = 'var(--surface2)')}
            onMouseLeave={e => selected?.id !== c.id && (e.currentTarget.style.background = 'transparent')}
          >
            <Avatar name={c.client_name} size={28} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: selected?.id === c.id ? 500 : 400, color: selected?.id === c.id ? 'var(--accent)' : 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.client_name}</div>
              <div style={{ fontSize: 11, color: 'var(--ink4)' }}>{c.app_no} · {fmtCr(c.contribution)}</div>
            </div>
          </div>
        ))}
      </aside>

      {/* Main area */}
      <main style={{ padding: '20px 24px', overflowY: 'auto' }}>
        {/* Toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 24 }}>Client Master</h1>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink4)' }}>{filtered.length} records</span>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {/* View toggle */}
            <div style={{ display: 'flex', gap: 2, background: 'var(--surface3)', borderRadius: 'var(--radius)', padding: 3 }}>
              {[['table','⊞ Table'],['cards','◫ Cards']].map(([v, label]) => (
                <button key={v} onClick={() => setView(v)} style={{
                  padding: '4px 12px', borderRadius: 6, border: 'none', fontSize: 12, cursor: 'pointer', fontWeight: 500,
                  background: view === v ? '#fff' : 'transparent', color: view === v ? 'var(--ink)' : 'var(--ink3)',
                  boxShadow: view === v ? 'var(--shadow-sm)' : 'none',
                }}>{label}</button>
              ))}
            </div>
            <Btn variant="outline" size="sm" onClick={() => exportToCSV(filtered)}>⬇ CSV</Btn>
            <Btn variant="primary" size="sm" onClick={() => { setEditTarget(null); setAddOpen(true); }}>+ Add Client</Btn>
          </div>
        </div>

        {/* Table / Cards */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
          {view === 'table'
            ? <ClientTable clients={filtered} onSelect={setSelected} sortKey={sortKey} sortDir={sortDir} setSort={setSort} />
            : <div style={{ padding: 16 }}><ClientCards clients={filtered} onSelect={setSelected} /></div>
          }
        </div>
      </main>

      {/* Detail panel */}
      {selected && (
        <ClientDetail
          client={selected}
          onClose={() => setSelected(null)}
          onEdit={handleEdit}
          onDelete={(id) => { deleteClient(id); setSelected(null); }}
        />
      )}

      {/* Add / Edit modal */}
      <ClientForm
        open={addOpen || !!editTarget}
        onClose={() => { setAddOpen(false); setEditTarget(null); }}
        onSave={handleSave}
        initial={editTarget}
      />
    </div>
  );
}

// ── Fee Calculator Page ───────────────────────────────────────
function FeeCalcPage() {
  const [contrib, setContrib] = useState(10000000);
  const [manPct, setManPct]   = useState(0.01);
  const [distPct, setDistPct] = useState(0);
  const [perfPct, setPerfPct] = useState(0);
  const units     = contrib / 100000;
  const manY      = contrib * manPct;
  const manM      = manY / 12;
  const distAmt   = manM * distPct;
  const netManFee = manM - distAmt;
  const perfFee   = contrib * perfPct;
  const fmt       = v => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v);

  return (
    <div style={{ padding: '24px', maxWidth: 640 }}>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 24, marginBottom: 20 }}>Fee Calculator</h1>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
          {[
            { label: 'Contribution (₹)', value: contrib, set: setContrib, step: 100000, min: 0 },
            { label: 'Man Fee % (annual)', value: manPct * 100, set: v => setManPct(v / 100), step: 0.1, min: 0 },
            { label: 'Dist % (of monthly fee)', value: distPct * 100, set: v => setDistPct(v / 100), step: 0.1, min: 0 },
            { label: 'Perf Fee %', value: perfPct * 100, set: v => setPerfPct(v / 100), step: 0.1, min: 0 },
          ].map(({ label, value, set, step, min }) => (
            <div key={label}>
              <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--ink2)', display: 'block', marginBottom: 4 }}>{label}</label>
              <input type="number" value={value} onChange={e => set(parseFloat(e.target.value) || 0)} step={step} min={min}
                style={{ width: '100%', padding: '7px 10px', border: '1px solid var(--border2)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: 13 }}
              />
            </div>
          ))}
        </div>
        <div style={{ background: 'var(--surface2)', borderRadius: 'var(--radius-lg)', padding: 16 }}>
          {[
            { label: 'Units allotted',        val: units.toFixed(4),          hint: '= Contribution ÷ ₹1,00,000' },
            { label: 'NAV per unit',           val: fmt(100000),               hint: '= ₹1,00,000 face value' },
            { label: 'Man Fee (annual)',        val: fmt(manY),                 hint: `= Contribution × ${(manPct*100).toFixed(2)}%` },
            { label: 'Man Fee (monthly)',       val: fmt(manM),                 hint: '= Annual ÷ 12' },
            { label: 'Dist Amt (monthly)',      val: fmt(distAmt),              hint: `= Man Fee M × ${(distPct*100).toFixed(2)}%` },
            { label: 'Net Man Fee (monthly)',   val: fmt(netManFee),            hint: '= Man Fee M − Dist Amt', highlight: true },
            { label: 'Net Man Fee (annual)',    val: fmt(netManFee * 12),       hint: '= Monthly × 12', highlight: true },
            { label: 'Performance Fee',         val: fmt(perfFee),              hint: `= Contribution × ${(perfPct*100).toFixed(2)}%` },
          ].map(({ label, val, hint, highlight }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '7px 0', borderBottom: '1px solid var(--border)', fontWeight: highlight ? 600 : 400 }}>
              <span style={{ fontSize: 13, color: highlight ? 'var(--accent)' : 'var(--ink2)' }}>{label}</span>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: highlight ? 'var(--accent)' : 'var(--ink)' }}>{val}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink4)' }}>{hint}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Header ────────────────────────────────────────────────────
function Header({ clients, onAdd, onExport, onReset }) {
  const agg = aggregatePortfolio(clients);
  return (
    <header style={{
      background: 'var(--ink)', color: '#fff', padding: '0 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      height: 56, position: 'sticky', top: 0, zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
        <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 20 }}>ESOF</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Client Master</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#9ca3af', marginLeft: 8 }}>AUM {fmtCr(agg.total_contribution)} · {clients.length} clients</span>
      </div>
      <nav style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {[['/', 'Dashboard'], ['/clients', 'Clients'], ['/calc', 'Fee Calc']].map(([to, label]) => (
          <NavLink key={to} to={to} end={to=='/'}
            style={({ isActive }) => ({
              padding: '5px 12px', borderRadius: 'var(--radius)', fontSize: 13,
              color: isActive ? '#fff' : '#9ca3af',
              background: isActive ? 'rgba(255,255,255,0.12)' : 'transparent',
              textDecoration: 'none', fontWeight: 500, transition: 'all 0.15s',
            })}>
            {label}
          </NavLink>
        ))}
        <div style={{ width: 1, height: 20, background: '#374151', margin: '0 6px' }} />
        <Btn variant="ghost" size="sm" onClick={onExport}>⬇ Export</Btn>
        <Btn variant="primary" size="sm" onClick={onAdd}>+ Add Client</Btn>
      </nav>
    </header>
  );
}

// ── App Root ──────────────────────────────────────────────────
function AppInner() {
  const hook = useClients();
  const [addOpen, setAddOpen] = useState(false);
  const navigate = useNavigate();

  const handleAdd = (data) => { hook.addClient(data); };

  return (
    <>
      <Header
        clients={hook.clients}
        onAdd={() => { navigate('/clients'); setAddOpen(true); }}
        onExport={() => exportToCSV(hook.filtered)}
        onReset={hook.resetToSeed}
      />
      <Routes>
        <Route path="/"        element={<Dashboard clients={hook.clients} />} />
        <Route path="/clients" element={<ClientsPage hook={{ ...hook, addOpen, setAddOpen }} />} />
        <Route path="/calc"    element={<FeeCalcPage />} />
      </Routes>
      {/* Global add modal (from header) */}
      {addOpen && (
        <ClientForm open={addOpen} onClose={() => setAddOpen(false)} onSave={handleAdd} />
      )}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  );
}
