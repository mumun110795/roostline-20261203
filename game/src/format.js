// Number and time formatting, one place, so a seconds value is always printed the same
// way in the HUD, the banners and the ledger.
export function fmtGap(seconds) {
  if (seconds === 0) return '—';
  const sign = seconds > 0 ? '+' : '−';
  return `${sign}${Math.abs(seconds).toFixed(1)}`;
}

export function fmtTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds - minutes * 60;
  return `${minutes}:${rest.toFixed(1).padStart(4, '0')}`;
}

export function fmtLap(seconds) {
  return `${seconds.toFixed(2)} s`;
}

export function fmtSigned(seconds) {
  const sign = seconds > 0 ? '+' : seconds < 0 ? '−' : '';
  return `${sign}${Math.abs(seconds).toFixed(2)}`;
}

export function fmtKg(kg) {
  return `${kg.toFixed(1)} kg`;
}

export function fmtCredits(cr) {
  return `${cr} cr`;
}

export function ordinal(n) {
  return n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`;
}
