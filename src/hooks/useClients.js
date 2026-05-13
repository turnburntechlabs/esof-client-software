import { useState, useMemo, useCallback } from 'react';
import { SEED_CLIENTS } from '../data/clients';

const LS_KEY = 'esof_clients';

function load() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : SEED_CLIENTS;
  } catch { return SEED_CLIENTS; }
}

export function useClients() {
  const [clients, setClients] = useState(load);
  const [search, setSearch]   = useState('');
  const [filters, setFilters] = useState({});
  const [sortKey, setSortKey] = useState('sr');
  const [sortDir, setSortDir] = useState('asc');

  const persist = useCallback((next) => {
    setClients(next);
    try { localStorage.setItem(LS_KEY, JSON.stringify(next)); } catch {}
  }, []);

  const addClient = useCallback((data) => {
    const maxId = clients.reduce((m, c) => Math.max(m, c.id), 0);
    const newClient = { ...data, id: maxId + 1, sr: maxId + 1 };
    persist([...clients, newClient]);
    return newClient;
  }, [clients, persist]);

  const updateClient = useCallback((id, patch) => {
    persist(clients.map(c => c.id === id ? { ...c, ...patch } : c));
  }, [clients, persist]);

  const deleteClient = useCallback((id) => {
    persist(clients.filter(c => c.id !== id));
  }, [clients, persist]);

  const resetToSeed = useCallback(() => {
    persist(SEED_CLIENTS);
  }, [persist]);

  const setSort = useCallback((key) => {
    setSortKey(prev => {
      if (prev === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
      else { setSortDir('asc'); }
      return key;
    });
  }, []);

  const filtered = useMemo(() => {
    let list = [...clients];

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(c =>
        c.client_name.toLowerCase().includes(q) ||
        c.app_no.toLowerCase().includes(q) ||
        c.folio_number.toLowerCase().includes(q) ||
        c.broker.toLowerCase().includes(q) ||
        c.fund_class.toLowerCase().includes(q) ||
        c.series?.toLowerCase().includes(q)
      );
    }

    // Filters
    Object.entries(filters).forEach(([key, val]) => {
      if (!val || val === 'all') return;
      list = list.filter(c => {
        const cv = (c[key] ?? '').toString().trim();
        return cv === val.trim();
      });
    });

    // Sort
    list.sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey];
      if (typeof av === 'number') return sortDir === 'asc' ? av - bv : bv - av;
      return sortDir === 'asc'
        ? String(av ?? '').localeCompare(String(bv ?? ''))
        : String(bv ?? '').localeCompare(String(av ?? ''));
    });

    return list;
  }, [clients, search, filters, sortKey, sortDir]);

  const setFilter = useCallback((key, val) => {
    setFilters(prev => ({ ...prev, [key]: val }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
    setSearch('');
  }, []);

  return {
    clients, filtered,
    search, setSearch,
    filters, setFilter, clearFilters,
    sortKey, sortDir, setSort,
    addClient, updateClient, deleteClient, resetToSeed,
  };
}
