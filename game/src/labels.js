// Rider label chips pinned to the painted riders in the state photos. A chip names the
// rider, states the intent, and gives the gap plus the counter that answers it —
// an unlabelled threat does not exist. Anchors are canvas coordinates (1280x853) read
// off the paintings; the chip is drawn above its anchor and clamped inside the frame.
import { measure, panel, text } from './hud.js';
import { PALETTE } from './config.js';

/** Draw one rider chip. `lines` is [headline, subline]; returns the chip rect. */
export function riderChip(ctx, anchorX, anchorBottomY, color, lines, align = 'center') {
  const size1 = 15;
  const size2 = 12.5;
  const w1 = measure(ctx, lines[0], size1, 800);
  const w2 = lines[1] ? measure(ctx, lines[1], size2, 600) : 0;
  const w = Math.max(w1, w2) + 20;
  const h = lines[1] ? 46 : 28;
  let x = align === 'center' ? anchorX - w / 2 : align === 'left' ? anchorX : anchorX - w;
  x = Math.max(8, Math.min(1280 - w - 8, x));
  const y = Math.max(8, anchorBottomY - h);
  panel(ctx, x, y, w, h, 'rgba(8, 10, 14, 0.88)');
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 5, h);
  text(ctx, lines[0], x + 13, y + 19, size1, PALETTE.text, 'left', 800);
  if (lines[1]) text(ctx, lines[1], x + 13, y + 38, size2, PALETTE.muted, 'left', 600);
  return { x, y, w, h };
}

/** A tiny number tag for a crowded cluster (frame 4): just #N NAME above the rider. */
export function riderTag(ctx, anchorX, anchorBottomY, color, label) {
  const size = 13;
  const w = measure(ctx, label, size, 800) + 14;
  const h = 22;
  const x = Math.max(8, Math.min(1280 - w - 8, anchorX - w / 2));
  const y = Math.max(8, anchorBottomY - h);
  ctx.fillStyle = 'rgba(8, 10, 14, 0.85)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 4, h);
  text(ctx, label, x + 10, y + 16, size, PALETTE.text, 'left', 800);
  return { x, y, w, h };
}
