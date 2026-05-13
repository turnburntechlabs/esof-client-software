import React from 'react';
import { avatarColor, initials } from '../utils/formulas';

// ── Button ────────────────────────────────────────────────────
export function Btn({ variant = 'ghost', size = 'md', onClick, children, style, disabled, type = 'button' }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    border: 'none', borderRadius: 'var(--radius)', cursor: disabled ? 'not-allowed' : 'pointer',
    fontFamily: 'var(--font-sans)', fontWeight: 500, transition: 'all 0.15s',
    opacity: disabled ? 0.5 : 1,
  };
  const sizes = { sm: { padding: '4px 10px', fontSize: 12 }, md: { padding: '6px 14px', fontSize: 13 }, lg: { padding: '9px 20px', fontSize: 14 } };
  const variants = {
    primary: { background: 'var(--accent)', color: '#fff' },
    danger:  { background: 'var(--red)', color: '#fff' },
    ghost:   { background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.18)' },
    outline: { background: 'var(--surface)', color: 'var(--ink2)', border: '1px solid var(--border2)' },
    subtle:  { background: 'var(--surface2)', color: 'var(--ink2)' },
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick}
      style={{ ...base, ...sizes[size], ...variants[variant], ...style }}>
      {children}
    </button>
  );
}

// ── Badge ─────────────────────────────────────────────────────
export function Badge({ color = 'gray', children }) {
  const colors = {
    green:  { background: 'var(--green-bg)',  color: 'var(--green)' },
    amber:  { background: 'var(--amber-bg)',  color: 'var(--amber)' },
    red:    { background: 'var(--red-bg)',    color: 'var(--red)'   },
    blue:   { background: 'var(--accent-light)', color: 'var(--accent)' },
    purple: { background: 'var(--purple-bg)', color: 'var(--purple)' },
    sky:    { background: 'var(--sky-bg)',    color: 'var(--sky)'   },
    gray:   { background: 'var(--surface3)',  color: 'var(--ink3)',  border: '1px solid var(--border)' },
  };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 500,
      whiteSpace: 'nowrap', ...colors[color],
    }}>
      {children}
    </span>
  );
}

// ── StatusBadge ───────────────────────────────────────────────
export function StatusBadge({ status }) {
  if (!status) return <Badge color="gray">—</Badge>;
  const s = status.toLowerCase();
  if (s.includes('complet') || s === 'received') return <Badge color="green">● {status}</Badge>;
  if (s.includes('pending') || s.startsWith('to be') || s.includes('require')) return <Badge color="amber">⚠ {status}</Badge>;
  if (s.includes('clear') || s.includes('processing')) return <Badge color="purple">◎ {status}</Badge>;
  if (s.includes('draft')) return <Badge color="gray">● {status}</Badge>;
  if (s.includes('sent')) return <Badge color="green">● {status}</Badge>;
  return <Badge color="blue">{status}</Badge>;
}

// ── ClassTag ──────────────────────────────────────────────────
const CLASS_COLORS = {
  'B':   'amber','C':   'amber',
  'DF1': 'blue', 'AF1': 'purple','AF2': 'purple',
  'DV1': 'green','AV1': 'sky',   'AV2': 'sky',
};
export function ClassTag({ cls }) {
  return <Badge color={CLASS_COLORS[cls] || 'gray'}>{cls}</Badge>;
}

// ── Avatar ────────────────────────────────────────────────────
export function Avatar({ name, size = 28, style: extra }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: avatarColor(name), color: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.38, fontWeight: 600, flexShrink: 0,
      ...extra,
    }}>
      {initials(name)}
    </div>
  );
}

// ── FormField ─────────────────────────────────────────────────
export function FormField({ label, required, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <label style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--ink2)' }}>
        {label}{required && <span style={{ color: 'var(--red)', marginLeft: 2 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

const inputStyle = {
  padding: '7px 10px', border: '1px solid var(--border2)', borderRadius: 'var(--radius)',
  fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--ink)', outline: 'none',
  background: '#fff', width: '100%',
};

export function Input({ value, onChange, placeholder, type = 'text', step, min, style }) {
  return (
    <input
      type={type} step={step} min={min}
      value={value ?? ''} onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{ ...inputStyle, ...style }}
      onFocus={e => e.target.style.borderColor = 'var(--accent)'}
      onBlur={e => e.target.style.borderColor = 'var(--border2)'}
    />
  );
}

export function Select({ value, onChange, options, style }) {
  return (
    <select
      value={value ?? ''}
      onChange={e => onChange(e.target.value)}
      style={{
        ...inputStyle,
        appearance: 'none',
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center',
        paddingRight: 28, ...style,
      }}
    >
      {options.map(o => (
        <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
      ))}
    </select>
  );
}

// ── Card ──────────────────────────────────────────────────────
export function Card({ children, style, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', ...style,
    }}>
      {children}
    </div>
  );
}

// ── Progress ──────────────────────────────────────────────────
export function Progress({ value, color = 'var(--accent)', height = 6 }) {
  return (
    <div style={{ height, background: 'var(--surface3)', borderRadius: height/2, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${Math.min(100, Math.max(0, value))}%`, background: color, borderRadius: height/2, transition: 'width 0.5s ease' }} />
    </div>
  );
}

// ── SectionDivider ────────────────────────────────────────────
export function SectionLabel({ children }) {
  return (
    <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--ink4)', padding: '10px 0 6px', borderBottom: '1px solid var(--border)', marginBottom: 4 }}>
      {children}
    </div>
  );
}

// ── Detail row ────────────────────────────────────────────────
export function DetailRow({ label, value, mono, computed: isComputed }) {
  return (
    <div style={{ padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
      <div style={{ fontSize: 10.5, color: 'var(--ink4)', marginBottom: 2, fontWeight: 500 }}>{label}</div>
      <div style={{
        fontSize: 13, color: isComputed ? 'var(--accent)' : 'var(--ink)',
        fontFamily: (mono || isComputed) ? 'var(--font-mono)' : 'var(--font-sans)',
      }}>
        {value ?? '—'}
      </div>
    </div>
  );
}

// ── FeeRow ────────────────────────────────────────────────────
export function FeeRow({ label, value, hint, highlight }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
      padding: '6px 0', borderBottom: '1px solid var(--border)',
      fontWeight: highlight ? 600 : 400,
    }}>
      <span style={{ color: highlight ? 'var(--accent)' : 'var(--ink2)', fontSize: 13 }}>{label}</span>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, color: highlight ? 'var(--accent)' : 'var(--ink)' }}>{value}</div>
        {hint && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink4)' }}>{hint}</div>}
      </div>
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, width = 640, footer }) {
  if (!open) return null;
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 300,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      animation: 'fadeIn 0.15s',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--surface)', borderRadius: 'var(--radius-lg)',
        width, maxWidth: '95vw', maxHeight: '90vh',
        display: 'flex', flexDirection: 'column',
        boxShadow: 'var(--shadow-lg)',
        animation: 'slideUp 0.2s cubic-bezier(0.16,1,0.3,1)',
      }}>
        <div style={{ padding: '18px 24px 14px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 20 }}>{title}</span>
          <button onClick={onClose} style={{ width: 32, height: 32, border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--surface)', cursor: 'pointer', fontSize: 16, color: 'var(--ink3)' }}>✕</button>
        </div>
        <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1 }}>{children}</div>
        {footer && <div style={{ padding: '12px 24px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>{footer}</div>}
      </div>
    </div>
  );
}
