// Boot and the one loop. ?shot=cover|forest|paddock|volcano (with &seed=N) stages that
// dossier scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot. Otherwise the live race runs: title, gate,
// racing, finished. ?fast=1 auto-plays a moto with the autopilot for headless tests
// and sets window.__motoDone when it ends.
import { SEED } from './config.js';
import { runChampionship } from './championship.js';
import { stageScenes } from './shots.js';
import { FRAME_DRAWERS } from './render-dossier.js';
import { createLiveRace, SCREEN_TITLE, SCREEN_GATE, SCREEN_RACING, SCREEN_FINISHED } from './live-race.js';
import { createLiveRenderer } from './render-live.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const fast = params.get('fast') === '1';
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : SEED;

const canvas = document.getElementById('game');
const status = document.getElementById('status');

const ASSETS = ['track-canyon.jpg', 'track-forest.jpg', 'track-volcano.jpg', 'paddock.jpg', 'canyon-state.jpg', 'forest-state.jpg', 'volcano-state.jpg'];

function loadImages() {
  return Promise.all(ASSETS.map((name) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve([name, img]);
    img.onerror = () => reject(new Error(`cannot load assets/${name}`));
    img.src = `./assets/${name}`;
  }))).then((pairs) => Object.fromEntries(pairs));
}

function runShot(name, images) {
  const champ = runChampionship(seed);
  const scenes = stageScenes(champ);
  const scene = scenes[name] ?? scenes.cover;
  const draw = FRAME_DRAWERS[name] ?? FRAME_DRAWERS.cover;
  const ctx = canvas.getContext('2d');
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  const scale = Math.min(canvas.width / 1280, canvas.height / 853);
  let painted = 0;
  function paint() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0d0f13';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, (canvas.width - 1280 * scale) / 2, (canvas.height - 853 * scale) / 2);
    draw(ctx, images, scene);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame(images) {
  const input = createInput(canvas);
  const renderer = createLiveRenderer(canvas);
  let race = createLiveRace({ motoIndex: 0, seed, fast });
  let last = performance.now();
  let gatePressed = false;

  function announce(message) {
    status.textContent = message;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    const actions = input.takeActions();
    const dir = input.direction();

    if (race.state.screen === SCREEN_TITLE && (actions & ACTION_CONFIRM)) {
      race.startRace();
      gatePressed = false;
      announce('Gate. Press Space exactly as it drops.');
    } else if (race.state.screen === SCREEN_GATE) {
      if (fast && !gatePressed && race.state.gateT >= 2.58) {
        race.launch(0.18, false);
        gatePressed = true;
      } else if (!gatePressed && (actions & ACTION_CONFIRM)) {
        const reaction = race.state.gateT - 2.4;
        race.launch(reaction, reaction < 0.1);
        gatePressed = true;
        announce(reaction < 0.1 ? 'Jumped the gate — plus 5 seconds.' : `Away in ${reaction.toFixed(2)} seconds.`);
      }
      race.step(dt);
    } else if (race.state.screen === SCREEN_RACING) {
      race.state.autoChoice = dir === -1 ? 'aggressive' : dir === 1 ? 'safe' : null;
      // The live stepper reads autoChoice as a line call, not a direction.
      if (race.state.autoChoice === 'aggressive') race.state.autoChoice = race.currentSectionKind() === 'berm' ? 'inside' : race.currentSectionKind() === 'jump' ? 'scrub' : 'skim';
      if (race.state.autoChoice === 'safe') race.state.autoChoice = race.currentSectionKind() === 'berm' ? 'outside' : race.currentSectionKind() === 'jump' ? 'send' : 'double-double';
      if (actions & ACTION_PAUSE) announce('Paused — the gate will wait.');
      race.step(dt);
      if (fast && race.state.screen === SCREEN_FINISHED) window.__motoDone = true;
    } else if (race.state.screen === SCREEN_FINISHED) {
      if (actions & ACTION_CONFIRM) {
        const next = (race.state.motoIndex + 1) % 6;
        race = createLiveRace({ motoIndex: next, seed, fast });
        announce(`Moto ${next + 1} of 6. Press Space to race.`);
      }
    }
    renderer.draw(race, images);
  }

  if (fast) {
    // Headless smoke: start the race immediately, autopilot rides the line.
    race.startRace();
    gatePressed = false;
    announce('Fast moto running.');
  }
  announce('ROOSTLINE. Press Space or click to race.');
  requestAnimationFrame(frame);
}

loadImages()
  .then((images) => {
    if (shot) runShot(shot, images);
    else runGame(images);
  })
  .catch((err) => {
    status.textContent = `Could not load the track photos: ${err.message}`;
    throw err;
  });
