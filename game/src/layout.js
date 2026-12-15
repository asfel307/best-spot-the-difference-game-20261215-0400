// layout.js - shared geometry and palette for Twin Picture Hunt.
// The canvas is a fixed logical 1280x800 stage. Two picture panels sit side by
// side under a HUD bar, with a wide status strip along the bottom so the
// "differences remaining" counter is readable even in a small thumbnail.

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 800;

// Each picture panel is drawn in its own local coordinate space, 592x548.
// Difference positions in differences.js are stored in these local coordinates,
// so the same point can be marked on both the left and the right picture.
export const PANEL_WIDTH = 592;
export const PANEL_HEIGHT = 548;
export const LEFT_PANEL = { x: 26, y: 112, width: PANEL_WIDTH, height: PANEL_HEIGHT };
export const RIGHT_PANEL = { x: 662, y: 112, width: PANEL_WIDTH, height: PANEL_HEIGHT };
export const PANELS = [LEFT_PANEL, RIGHT_PANEL];

export const HUD_HEIGHT = 100;
export const BOTTOM_BAR = { x: 26, y: 676, width: 1228, height: 110 };

export const PALETTE = {
  stageBackground: '#14323b',
  stageBackgroundDeep: '#0d242c',
  panelBorder: '#f4ead2',
  panelShadow: 'rgba(0, 0, 0, 0.35)',
  hudText: '#fdf6e3',
  hudMuted: '#b9d2d6',
  pillBackground: 'rgba(255, 255, 255, 0.10)',
  pillBorder: 'rgba(255, 255, 255, 0.22)',
  accentAmber: '#ffb703',
  accentAmberDeep: '#fb8500',
  foundGreen: '#2fbf71',
  foundGreenDeep: '#177245',
  hintAmber: '#ffcf3f',
  wrongRed: '#ef476f',
  ink: '#21303a',
  cardBackground: '#fffaf0',
  cardBorder: '#e8d9b8',
};

/** Convert a panel-local point to stage coordinates. */
export function panelPointToStage(panel, localX, localY) {
  return { x: panel.x + localX, y: panel.y + localY };
}

/** True when a stage point falls inside the given rectangle. */
export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

/** Which picture panel (0 = left, 1 = right) contains a stage point, or -1. */
export function panelIndexAtPoint(x, y) {
  for (let i = 0; i < PANELS.length; i++) {
    if (pointInRect(x, y, PANELS[i])) return i;
  }
  return -1;
}
