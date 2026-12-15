export const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const money = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });

export const formatDate = (s) => {
  if (!s) return '—';
  return new Date(s + 'T00:00:00').toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const PRODUCTION_STAGES = [
  'Order Confirmed',
  'Karigar Work',
  'Stone Setting',
  'Final QC',
  'Packing',
];

export function stageProgress(stage, status) {
  if (status === 'Ready for Delivery') return 100;
  const idx = PRODUCTION_STAGES.findIndex(
    (s) => s.toLowerCase() === (stage || '').toLowerCase()
  );
  if (idx === -1) return 45;
  return Math.round(((idx + 1) / PRODUCTION_STAGES.length) * 100);
}

export async function apiCall(path, token, opts = {}) {
  const res = await fetch(API + path, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(opts.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || 'Request failed');
  }
  return data;
}
