// Canvas UI helpers shared by the dossier frames and the live race: panels, text,
// chips, towers, meters. Everything is drawn in the 1280x853 logical field; chips are
// measured at the font weight they are drawn with, so nothing overflows.
import { PALETTE } from './config.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill = PALETTE.panel, line = PALETTE.panelLine) {
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function text(ctx, value, x, y, size, color, align = 'left', weight = 600) {
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

export function measure(ctx, value, size, weight = 600) {
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  return ctx.measureText(value).width;
}

/** A small filled chip with one bold line; returns its width. */
export function chip(ctx, x, y, value, size, fg, bg) {
  const w = measure(ctx, value, size, 800) + 18;
  const h = size + 12;
  rr(ctx, x, y, w, h, 6);
  ctx.fillStyle = bg;
  ctx.fill();
  text(ctx, value, x + 9, y + size + 3, size, fg, 'left', 800);
  return w;
}

/** The position tower: rows of [position, number, name, gap]. */
export function tower(ctx, x, y, w, title, rows, highlightId) {
  const rowH = 30;
  const h = 34 + rows.length * rowH + 10;
  panel(ctx, x, y, w, h);
  text(ctx, title, x + 12, y + 24, 15, PALETTE.accent, 'left', 800);
  rows.forEach((row, i) => {
    const ry = y + 34 + i * rowH;
    if (row.id === highlightId) {
      ctx.fillStyle = 'rgba(255, 122, 26, 0.22)';
      ctx.fillRect(x + 4, ry + 2, w - 8, rowH - 2);
    }
    text(ctx, `P${row.position}`, x + 12, ry + 21, 15, row.id === highlightId ? PALETTE.you : PALETTE.text, 'left', 800);
    text(ctx, `#${row.number}`, x + 48, ry + 21, 14, row.color, 'left', 800);
    text(ctx, row.name, x + 88, ry + 21, 14, PALETTE.text, 'left', 700);
    text(ctx, row.gap, x + w - 12, ry + 21, 13, PALETTE.muted, 'right', 600);
  });
  return h;
}

/** A horizontal meter with a label, a fill and a value. */
export function meter(ctx, x, y, w, label, fraction, valueText, fillColor) {
  text(ctx, label, x, y, 13, PALETTE.muted, 'left', 700);
  text(ctx, valueText, x + w, y, 13, PALETTE.text, 'right', 800);
  const barY = y + 6;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(x, barY, w, 8);
  ctx.fillStyle = fillColor;
  ctx.fillRect(x, barY, Math.max(2, w * Math.min(1, fraction)), 8);
}
