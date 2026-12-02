// Every tuning number and colour in one place. The dossier frames are a fixed 1280x853
// logical area; the renderer scales the photo to cover it, so no rule below depends on the
// screen size. The sim never reads the screen size either.
export const FIELD = { width: 1280, height: 853 };
export const SEED = 20261202;
export const STEP = 1 / 60;
export const LAPS = 5;
export const SECTIONS_PER_LAP = 8;
export const MOTOS = 6;

export const PALETTE = {
  backdrop: '#0d0f13',
  panel: 'rgba(10, 12, 16, 0.88)',
  panelSolid: '#10131a',
  panelLine: 'rgba(255, 255, 255, 0.16)',
  text: '#f2f4f7',
  muted: '#aab2bf',
  dim: '#7d8592',
  accent: '#ffb02e',
  good: '#3ddc84',
  bad: '#ff5a4e',
  you: '#ff7a1a',
  marlow: '#e5322d',
  petrov: '#2f6df6',
  vale: '#37c978',
  ball: '#e8d21a',
  reyes: '#f2f2f2',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export const BEST_KEY = 'roostline.best';
