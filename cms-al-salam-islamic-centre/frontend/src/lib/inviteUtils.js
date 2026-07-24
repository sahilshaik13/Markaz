export function generateInviteToken() {
  const part = () => Math.random().toString(36).slice(2, 8);
  return `${part()}${part()}`.slice(0, 12);
}

export function generateAccessCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const seg = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${seg()}-${seg()}`;
}

export function inviteLink(token) {
  const base = typeof window !== 'undefined' ? window.location.origin : 'https://academy.markazalsalam.com';
  return `${base}/join/${token}`;
}

export function formatExpiryDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function daysUntil(dateStr) {
  const target = new Date(dateStr);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - now) / (1000 * 60 * 60 * 24));
}

export function inviteStatus(daysLeft, uses, maxUses) {
  if (daysLeft < 0 || uses >= maxUses) return 'Expired';
  if (daysLeft <= 7) return 'Expiring Soon';
  return 'Active';
}

export async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const el = document.createElement('textarea');
  el.value = text;
  el.style.position = 'fixed';
  el.style.opacity = '0';
  document.body.appendChild(el);
  el.select();
  document.execCommand('copy');
  document.body.removeChild(el);
}
