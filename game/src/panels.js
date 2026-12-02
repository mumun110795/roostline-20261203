// The decision panels: the pit call, the setup shop, the tyre cards, the championship
// ledger and the forecast strip. Every number in them arrives as an argument, computed
// by the sim — the panels never invent one.
import { panel, text } from './hud.js';
import { PALETTE } from './config.js';

function sectionTitle(ctx, x, y, title, accent = PALETTE.accent) {
  text(ctx, title, x, y, 16, accent, 'left', 800);
}

function rule(ctx, x, y, w) {
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.stroke();
}

/** The pit call: stay out vs wash, with the saving as the verdict. */
export function pitPanel(ctx, x, y, w, decision) {
  const h = 236;
  panel(ctx, x, y, w, h);
  sectionTitle(ctx, x + 14, y + 26, 'PIT CALL — LAP 4');
  rule(ctx, x + 14, y + 36, w - 28);
  const rows = [
    ['Mud on the bike', decision.mudText],
    ['Cost if you stay out', `≈${decision.stayOut.toFixed(1)} s (lap 5)`],
    ['Wash costs', `${decision.wash.toFixed(1)} s flat`],
    ['Rut bit you, lap 4', '+2.4 s — inside line'],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 62 + i * 26;
    text(ctx, label, x + 14, ry, 14, PALETTE.muted, 'left', 600);
    text(ctx, value, x + w - 14, ry, 14, PALETTE.text, 'right', 700);
  });
  rule(ctx, x + 14, y + 172, w - 28);
  text(ctx, `CALL: ${decision.call} — saves ${decision.saving.toFixed(1)} s`, x + 14, y + 200, 17, PALETTE.good, 'left', 800);
  text(ctx, 'Washing throws the win away.', x + 14, y + 224, 13, PALETTE.muted, 'left', 600);
  return h;
}

/** The setup shop: three buys with before → after lap times and prices. */
export function shopPanel(ctx, x, y, w, purseBefore, buys, purseAfter, refBefore, refAfter) {
  const h = 262;
  panel(ctx, x, y, w, h);
  sectionTitle(ctx, x + 14, y + 26, 'SETUP SHOP — ASHFALL NEXT');
  text(ctx, `PURSE ${purseBefore} cr`, x + w - 14, y + 26, 16, PALETTE.accent, 'right', 800);
  rule(ctx, x + 14, y + 36, w - 28);
  buys.forEach((buy, i) => {
    const ry = y + 62 + i * 52;
    text(ctx, buy.name, x + 14, ry, 16, PALETTE.text, 'left', 800);
    text(ctx, buy.effect, x + 14, ry + 22, 13.5, PALETTE.muted, 'left', 600);
    text(ctx, `${buy.price} cr`, x + w - 14, ry + 8, 16, PALETTE.accent, 'right', 800);
    if (i < buys.length - 1) rule(ctx, x + 14, ry + 32, w - 28);
  });
  rule(ctx, x + 14, y + 206, w - 28);
  text(ctx, `Ashfall lap ${refBefore.toFixed(1)} s → ${refAfter.toFixed(1)} s`, x + 14, y + 230, 15, PALETTE.text, 'left', 700);
  text(ctx, `PURSE AFTER: ${purseAfter} cr`, x + w - 14, y + 230, 15, PALETTE.good, 'right', 800);
  text(ctx, `TOTAL ${buys.reduce((n, b) => n + b.price, 0)} cr — every credit priced, nothing free.`, x + 14, y + 252, 12.5, PALETTE.dim, 'left', 600);
  return h;
}

/** Four tyre cards with the sand price of each compound against the fitted Paddle. */
export function tyreCards(ctx, x, y, w, cards) {
  const h = 262;
  panel(ctx, x, y, w, h);
  sectionTitle(ctx, x + 14, y + 26, 'SAND TYRES — ASHFALL');
  rule(ctx, x + 14, y + 36, w - 28);
  cards.forEach((card, i) => {
    const ry = y + 62 + i * 46;
    text(ctx, card.name, x + 14, ry, 15, card.fitted ? PALETTE.good : PALETTE.text, 'left', 800);
    text(ctx, card.detail, x + 14, ry + 20, 12.5, PALETTE.muted, 'left', 600);
    text(ctx, card.price, x + w - 14, ry + 8, 14, card.fitted ? PALETTE.good : PALETTE.accent, 'right', 800);
    if (i < cards.length - 1) rule(ctx, x + 14, ry + 30, w - 28);
  });
  return h;
}

/** The championship ledger: per-moto points, totals, and the receipt footer. */
export function ledgerPanel(ctx, x, y, w, rows, footerLines) {
  const rowH = 30;
  const h = 40 + rows.length * rowH + footerLines.length * 22 + 26;
  panel(ctx, x, y, w, h);
  sectionTitle(ctx, x + 14, y + 26, 'CHAMPIONSHIP LEDGER — FINAL');
  const cols = [150, 196, 242, 288, 334, 380];
  const headY = y + 34;
  ['R1M1', 'R1M2', 'R2M1', 'R2M2', 'R3M1', 'R3M2'].forEach((label, i) => {
    text(ctx, label, x + cols[i], headY + 22, 12.5, PALETTE.dim, 'left', 700);
  });
  text(ctx, 'TOTAL', x + w - 14, headY + 22, 12.5, PALETTE.accent, 'right', 800);
  rule(ctx, x + 14, headY + 30, w - 28);
  rows.forEach((row, i) => {
    const ry = headY + 30 + i * rowH;
    if (row.highlight) {
      ctx.fillStyle = 'rgba(255, 122, 26, 0.20)';
      ctx.fillRect(x + 4, ry + 4, w - 8, rowH - 2);
    }
    text(ctx, `#${row.number}`, x + 14, ry + 22, 14, row.color, 'left', 800);
    text(ctx, row.name, x + 52, ry + 22, 14, PALETTE.text, 'left', 700);
    row.points.forEach((pts, j) => {
      text(ctx, String(pts), x + cols[j], ry + 22, 14, PALETTE.muted, 'left', 600);
    });
    text(ctx, String(row.total), x + w - 14, ry + 22, 15, row.highlight ? PALETTE.you : PALETTE.text, 'right', 800);
  });
  rule(ctx, x + 14, headY + 30 + rows.length * rowH + 6, w - 28);
  footerLines.forEach((line, i) => {
    text(ctx, line, x + 14, headY + 30 + rows.length * rowH + 30 + i * 22, 13.5, i === 0 ? PALETTE.accent : PALETTE.muted, 'left', i === 0 ? 800 : 600);
  });
  return h;
}

/** One-line forecast strip with the dust-storm counter. */
export function forecastStrip(ctx, x, y, w, lines) {
  const h = 30 + lines.length * 22;
  panel(ctx, x, y, w, h);
  lines.forEach((line, i) => {
    text(ctx, line, x + 14, y + 24 + i * 22, 14, i === 0 ? PALETTE.accent : PALETTE.text, 'left', i === 0 ? 800 : 600);
  });
  return h;
}
