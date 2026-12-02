// Live race drawing: the master photo as the backdrop, the tower, the section strip
// with the numbered markers, the gate countdown and the results. Live riders are
// simple numbered markers on the strip — the paintings stay empty, as designed.
import { FIELD, PALETTE } from './config.js';
import { panel, text, tower } from './hud.js';
import { SCREEN_TITLE, SCREEN_GATE, SCREEN_RACING, SCREEN_FINISHED } from './live-race.js';
import { drawPhoto } from './render-dossier.js';
import { fmtTime } from './format.js';

const SECTION_LABELS = {
  straight: 'STRAIGHT', jump: 'JUMP', berm: 'BERM', whoops: 'WHOOPS', mud: 'MUD', sand: 'SAND',
};

function choicePrompt(kind) {
  if (kind === 'berm') return '← INSIDE −0.33 s · rut risk  ·  → OUTSIDE +0.12 s · safe';
  if (kind === 'jump') return '← SCRUB −0.40 s  ·  → SEND +0.00 s';
  if (kind === 'whoops') return '← SKIM −0.25 s  ·  → DOUBLE-DOUBLE +0.50 s';
  return 'No line choice here — hold on and breathe.';
}

export function createLiveRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function drawTitle(race) {
    const track = race.state.track;
    ctx.fillStyle = 'rgba(8, 10, 14, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'ROOSTLINE', FIELD.width / 2, 300, 84, PALETTE.text, 'center', 800);
    text(ctx, 'gate drops, ruts bite', FIELD.width / 2, 350, 28, PALETTE.accent, 'center', 700);
    text(ctx, `${track.name} — ${track.tagline}`, FIELD.width / 2, 400, 20, PALETTE.muted, 'center', 600);
    text(ctx, '3 tracks · 6 riders · 6 motos · 4 compounds · 5 setup parts', FIELD.width / 2, 434, 18, PALETTE.muted, 'center', 600);
    text(ctx, 'Press SPACE to race.  ← aggressive line · → safe line · P pause', FIELD.width / 2, 500, 20, PALETTE.text, 'center', 700);
    text(ctx, 'Moto 1 of 6 — Redrock Canyon. Marlow holeshots every moto. Beat him.', FIELD.width / 2, 536, 16, PALETTE.dim, 'center', 600);
  }

  function drawGate(race) {
    const t = race.state.gateT;
    const count = t < 0.8 ? '3' : t < 1.6 ? '2' : t < 2.4 ? '1' : 'GO!';
    text(ctx, count, FIELD.width / 2, 420, 140, count === 'GO!' ? PALETTE.good : PALETTE.text, 'center', 800);
    text(ctx, 'Press SPACE exactly as the gate drops.', FIELD.width / 2, 480, 20, PALETTE.text, 'center', 700);
    text(ctx, 'Jump it (under 0.10 s) and it costs +5 s — ask Ball.', FIELD.width / 2, 512, 16, PALETTE.muted, 'center', 600);
  }

  function drawRacing(race) {
    const s = race.state;
    const you = race.playerState();
    panel(ctx, 14, 14, 500, 64);
    text(ctx, `${s.track.name} — ${['R1M1', 'R1M2', 'R2M1', 'R2M2', 'R3M1', 'R3M2'][s.motoIndex]}`, 30, 42, 20, PALETTE.text, 'left', 800);
    text(ctx, `LAP ${Math.min(5, you.lap + 1)}/5 · ${race.playerSpeedKmh()} km/h`, 30, 66, 16, PALETTE.muted, 'left', 600);
    tower(ctx, 14, 94, 206, 'LIVE', race.positions(), 'you');
    // Section strip: the 8 sections of this lap, markers by rider progress.
    const stripY = 690;
    panel(ctx, 14, stripY, 1252, 116);
    text(ctx, `LAP ${Math.min(5, you.lap + 1)} — SECTIONS`, 30, stripY + 26, 15, PALETTE.accent, 'left', 800);
    const kind = race.currentSectionKind();
    if (kind) text(ctx, choicePrompt(kind), 30, stripY + 100, 15, PALETTE.text, 'left', 700);
    const boxW = 140;
    for (let i = 0; i < 8; i += 1) {
      const bx = 30 + i * (boxW + 8);
      const by = stripY + 36;
      ctx.fillStyle = i === you.section ? 'rgba(255, 176, 46, 0.25)' : 'rgba(255,255,255,0.08)';
      ctx.fillRect(bx, by, boxW, 44);
      ctx.strokeStyle = i === you.section ? PALETTE.accent : PALETTE.panelLine;
      ctx.strokeRect(bx, by, boxW, 44);
      text(ctx, SECTION_LABELS[s.track.sections[i]], bx + 8, by + 18, 13, PALETTE.text, 'left', 800);
      text(ctx, i < you.section ? 'done' : i === you.section ? (you.lastChoiceNote || 'riding…') : '—', bx + 8, by + 36, 12, PALETTE.muted, 'left', 600);
    }
    if (s.message) {
      text(ctx, s.message, FIELD.width / 2, 660, 20, PALETTE.bad, 'center', 800);
    }
    if (s.track.surface === 'mud') {
      text(ctx, `MUD ${you.mudKg.toFixed(1)} kg — wash costs 12.0 s, staying out costs ${(you.mudKg * 0.24).toFixed(1)} s a lap`, FIELD.width / 2, 630, 15, PALETTE.muted, 'center', 600);
    }
  }

  function drawFinished(race) {
    ctx.fillStyle = 'rgba(8, 10, 14, 0.78)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const results = race.results();
    const you = results.find((r) => r.id === 'you');
    text(ctx, `MOTO DONE — YOU P${you.position} · +${you.points} pts`, FIELD.width / 2, 180, 34, PALETTE.text, 'center', 800);
    results.forEach((r, i) => {
      const y = 230 + i * 40;
      text(ctx, `P${r.position}`, 440, y, 20, PALETTE.text, 'left', 800);
      text(ctx, `#${r.number}`, 500, y, 20, r.color, 'left', 800);
      text(ctx, r.name, 560, y, 20, PALETTE.text, 'left', 700);
      text(ctx, fmtTime(r.time) + (r.projected ? ' (proj.)' : ''), 700, y, 20, PALETTE.muted, 'left', 600);
      text(ctx, `+${r.points} pts`, 900, y, 20, PALETTE.accent, 'left', 800);
    });
    text(ctx, 'Press SPACE for the next moto — or A / B / C to pick a next run.', FIELD.width / 2, 520, 18, PALETTE.muted, 'center', 600);
  }

  function draw(race, images) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    const img = images[race.state.track.photo];
    if (img) {
      drawPhoto(ctx, img);
      ctx.fillStyle = 'rgba(8, 10, 14, 0.45)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    const screen = race.state.screen;
    if (screen === SCREEN_TITLE) drawTitle(race);
    else if (screen === SCREEN_GATE) drawGate(race);
    else if (screen === SCREEN_RACING) drawRacing(race);
    else if (screen === SCREEN_FINISHED) drawFinished(race);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
