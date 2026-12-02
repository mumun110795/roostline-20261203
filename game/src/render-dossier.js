// The four dossier frames: one photograph, UI only. No rider or bike is ever drawn by
// code here — the paintings carry the field; code draws the tower, the HUD, the
// computed banners, the labels and the decision panels.
import { FIELD, PALETTE } from './config.js';
import { panel, text, tower, meter } from './hud.js';
import { riderChip, riderTag } from './labels.js';
import { pitPanel, shopPanel, tyreCards, ledgerPanel, forecastStrip } from './panels.js';
import { riderById } from './riders.js';

/** Cover-draw a 1920x1280 photo into the 1280x853 field. */
export function drawPhoto(ctx, img) {
  const scale = Math.max(FIELD.width / img.width, FIELD.height / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, (FIELD.width - w) / 2, (FIELD.height - h) / 2, w, h);
}

function topBanner(ctx, title, meta, bannerLine) {
  panel(ctx, 14, 14, 1252, 96);
  text(ctx, title, 30, 48, 26, PALETTE.text, 'left', 800);
  text(ctx, meta, 1250, 48, 15, PALETTE.accent, 'right', 800);
  text(ctx, bannerLine, 30, 84, 19, PALETTE.text, 'left', 700);
}

function hudStrip(ctx, hud, mudKg) {
  panel(ctx, 14, 806, 1252, 33);
  const parts = [hud.lap, hud.tyre, hud.speed, hud.gap];
  let x = 30;
  for (const part of parts) {
    text(ctx, part, x, 828, 15, PALETTE.text, 'left', 700);
    x += ctx.measureText(part).width + 34;
    if (part !== parts[parts.length - 1]) {
      ctx.fillStyle = PALETTE.panelLine;
      ctx.fillRect(x - 22, 814, 1, 18);
    }
  }
  if (mudKg !== undefined) {
    meter(ctx, 880, 822, 220, 'MUD', mudKg / 8, `${mudKg.toFixed(1)} kg`, '#8a5a2b');
    text(ctx, 'WASH 12.0 s', 1130, 828, 13, PALETTE.muted, 'left', 600);
  } else {
    text(ctx, 'ROOSTLINE · SEED 20261202', 1250, 828, 13, PALETTE.dim, 'right', 600);
  }
}

function dilemmaPanel(ctx, x, y, w, d) {
  const h = 196;
  panel(ctx, x, y, w, h);
  text(ctx, d.title, x + 14, y + 26, 16, PALETTE.accent, 'left', 800);
  text(ctx, d.inside, x + 14, y + 54, 15, PALETTE.good, 'left', 700);
  text(ctx, d.outside, x + 14, y + 78, 15, PALETTE.muted, 'left', 600);
  text(ctx, d.call, x + 14, y + 106, 15, PALETTE.text, 'left', 800);
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 120);
  ctx.lineTo(x + w - 14, y + 120);
  ctx.stroke();
  // Wrap the damage line at the panel width.
  const words = d.damage.split(' ');
  let line = '';
  let ly = y + 146;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > w - 28 && line) {
      text(ctx, line, x + 14, ly, 13.5, PALETTE.bad, 'left', 600);
      line = word;
      ly += 20;
    } else line = trial;
  }
  text(ctx, line, x + 14, ly, 13.5, PALETTE.bad, 'left', 600);
  return h;
}

export function drawCover(ctx, images, scene) {
  drawPhoto(ctx, images[scene.photo]);
  topBanner(ctx, scene.title, scene.meta, scene.banner);
  tower(ctx, 14, 124, 206, 'R1M1 — LAP 3', scene.tower, 'you');
  dilemmaPanel(ctx, 14, 596, 430, scene.dilemma);
  for (const label of scene.labels) {
    const rider = riderById(label.id);
    riderChip(ctx, label.x, label.y, rider ? rider.color : '#9aa0aa', label.lines, label.align ?? 'center');
  }
  hudStrip(ctx, scene.hud);
}

export function drawForest(ctx, images, scene) {
  drawPhoto(ctx, images[scene.photo]);
  topBanner(ctx, scene.title, scene.meta, scene.banner);
  tower(ctx, 14, 124, 206, 'R2M2 — LAP 4', scene.tower, 'you');
  pitPanel(ctx, 906, 124, 360, scene.pit);
  if (scene.rutNote) {
    panel(ctx, 906, 372, 360, 52);
    text(ctx, scene.rutNote, 920, 394, 14, PALETTE.bad, 'left', 700);
    text(ctx, 'Fix: high line next lap — outside, +0.12 s.', 920, 414, 12.5, PALETTE.muted, 'left', 600);
  }
  for (const label of scene.labels) {
    const rider = riderById(label.id);
    riderChip(ctx, label.x, label.y, rider.color, label.lines, label.align ?? 'center');
  }
  hudStrip(ctx, scene.hud, scene.hud.mudKg);
}

export function drawPaddock(ctx, images, scene) {
  drawPhoto(ctx, images[scene.photo]);
  topBanner(ctx, scene.title, scene.meta, scene.banner);
  // Standings after round 2.
  panel(ctx, 14, 124, 320, 262);
  text(ctx, 'STANDINGS AFTER ROUND 2', 28, 150, 16, PALETTE.accent, 'left', 800);
  scene.standings.forEach((row, i) => {
    const ry = 178 + i * 34;
    if (row.id === 'you') {
      ctx.fillStyle = 'rgba(255, 122, 26, 0.20)';
      ctx.fillRect(18, ry - 2, 312, 30);
    }
    text(ctx, `P${row.position}`, 28, ry + 20, 15, PALETTE.text, 'left', 800);
    text(ctx, `#${row.number}`, 66, ry + 20, 15, row.color, 'left', 800);
    text(ctx, row.name, 110, ry + 20, 15, PALETTE.text, 'left', 700);
    text(ctx, `${row.points} pts`, 320, ry + 20, 15, PALETTE.text, 'right', 800);
  });
  shopPanel(ctx, 350, 124, 560, scene.shop.purseBefore, scene.shop.buys, scene.shop.purseAfter, scene.shop.refBefore, scene.shop.refAfter);
  tyreCards(ctx, 926, 124, 340, scene.tyreCards);
  forecastStrip(ctx, 14, 640, 1252, [
    ...scene.forecast,
    `SEASON SO FAR: 4 motos · ${scene.incidentsSoFar} incidents · ${scene.spentSoFar} cr spent, 230 cr in hand after the shop`,
  ]);
}

export function drawVolcano(ctx, images, scene) {
  drawPhoto(ctx, images[scene.photo]);
  topBanner(ctx, scene.title, scene.meta, scene.banner);
  ledgerPanel(ctx, 14, 124, 640, scene.ledgerRows, scene.receipt);
  // Damage ledger, left under the table — the riders stay visible on the right.
  panel(ctx, 14, 430, 640, 170);
  text(ctx, 'DAMAGE LEDGER — WHAT WENT WRONG, PRICED', 28, 456, 16, PALETTE.bad, 'left', 800);
  scene.damage.forEach((line, i) => {
    text(ctx, `· ${line}`, 28, 482 + i * 24, 14, PALETTE.text, 'left', 600);
  });
  // The season, counted — top right, clear of the riders below it.
  panel(ctx, 670, 124, 596, 150);
  text(ctx, 'THE SEASON, COUNTED', 684, 150, 16, PALETTE.accent, 'left', 800);
  text(ctx, '3 tracks — Redrock Canyon · Pinewood Mud · Ashfall', 684, 178, 15, PALETTE.text, 'left', 600);
  text(ctx, '6 riders — YOU #7 · Marlow #5 · Petrov #22 · Vale #21 · Ball #19 · Reyes #34', 684, 202, 15, PALETTE.text, 'left', 600);
  text(ctx, '6 motos · 30 laps · 4 tyre compounds · 5 setup parts · 3 events', 684, 226, 15, PALETTE.text, 'left', 600);
  text(ctx, 'Every number above was simulated, not typed. Seed 20261202.', 684, 250, 13, PALETTE.dim, 'left', 600);
  // Next run — bottom right, below the riders.
  panel(ctx, 670, 620, 596, 150);
  text(ctx, scene.nextRun[0], 684, 646, 16, PALETTE.accent, 'left', 800);
  scene.nextRun.slice(1).forEach((line, i) => {
    text(ctx, line, 684, 674 + i * 26, 15, PALETTE.text, 'left', 600);
  });
  text(ctx, 'Press A / B / C in the live game to run it.', 684, 752, 13, PALETTE.dim, 'left', 600);
  for (const tag of scene.tags) {
    const rider = riderById(tag.id);
    riderTag(ctx, tag.x, tag.y, rider.color, tag.label);
  }
  hudStrip(ctx, scene.hud);
}

export const FRAME_DRAWERS = { cover: drawCover, forest: drawForest, paddock: drawPaddock, volcano: drawVolcano };
