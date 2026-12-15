// render.js - painting the whole stage every frame.
// Order: background, the two picture panels (original left, changed right),
// found markers on BOTH pictures, the hint highlight, wrong-click X marks,
// the keyboard aiming cursor, then HUD, bottom bar and any overlay screen
// (title, help, pause, level complete, game won, time up).

import {
  LEFT_PANEL,
  PALETTE,
  PANELS,
  RIGHT_PANEL,
  STAGE_HEIGHT,
  STAGE_WIDTH,
} from './layout.js';
import { LEVELS, changedDifferenceIds, remainingDifferenceCount } from './differences.js';
import {
  drawLine,
  drawSparkle,
  drawText,
  fillCircle,
  fillEllipse,
  fillPolygon,
  fillRoundedRect,
  roundedRectPath,
} from './primitives.js';
import { drawBottomBar, drawButton, drawHud } from './hud.js';

/** Paint one complete frame from the current game state. */
export function drawGame(ctx, state) {
  drawStageBackground(ctx);
  drawPicturePanels(ctx, state);
  drawFoundMarkers(ctx, state);
  drawHintHighlight(ctx, state);
  drawWrongClickMarks(ctx, state);
  drawKeyboardCursor(ctx, state);
  drawHud(ctx, state);
  drawBottomBar(ctx, state);
  drawOverlayScreen(ctx, state);
}

function drawStageBackground(ctx) {
  // Flat stage color: calm behind the pictures and keeps screenshots crisp.
  ctx.fillStyle = PALETTE.stageBackground;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  // Faint magnifying-glass rings as wallpaper texture.
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 10;
  [[1180, 90, 90], [60, 730, 70], [640, 60, 46]].forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  });
}

/**
 * The two near-identical pictures side by side. The left panel is painted
 * with no changes; the right panel passes every difference id, so each
 * scene painter draws its changed objects there.
 */
function drawPicturePanels(ctx, state) {
  const level = LEVELS[state.levelIndex];
  const changedIds = changedDifferenceIds(level);
  const panelLabels = ['ORIGINAL', 'SPOT THE CHANGES'];
  PANELS.forEach((panel, index) => {
    ctx.save();
    ctx.shadowColor = PALETTE.panelShadow;
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    fillRoundedRect(ctx, panel.x, panel.y, panel.width, panel.height, 18, '#ffffff');
    ctx.restore();

    ctx.save();
    roundedRectPath(ctx, panel.x, panel.y, panel.width, panel.height, 18);
    ctx.clip();
    ctx.translate(panel.x, panel.y);
    level.drawScene(ctx, index === 0 ? new Set() : changedIds);
    ctx.restore();

    ctx.strokeStyle = PALETTE.panelBorder;
    ctx.lineWidth = 4;
    roundedRectPath(ctx, panel.x, panel.y, panel.width, panel.height, 18);
    ctx.stroke();

    // Small tag centered on the top border of each picture.
    const tagWidth = index === 0 ? 132 : 196;
    const tagX = panel.x + panel.width / 2 - tagWidth / 2;
    fillRoundedRect(ctx, tagX, panel.y - 15, tagWidth, 30, 15,
      index === 0 ? '#33566b' : PALETTE.accentAmberDeep);
    drawText(ctx, panelLabels[index], panel.x + panel.width / 2, panel.y + 1, {
      size: 16, color: '#ffffff',
    });
  });
}

/** Marker ring radius for a difference, clamped so rings stay tidy. */
function markerRadiusFor(difference) {
  return Math.max(34, Math.min(52, difference.radius));
}

/** Every point a difference should be ringed at (curtains have two). */
function differencePoints(difference) {
  const points = [{ x: difference.x, y: difference.y }];
  if (difference.alternateX !== undefined) {
    points.push({ x: difference.alternateX, y: difference.alternateY });
  }
  return points;
}

/**
 * Green numbered rings on every difference found so far, drawn on BOTH
 * pictures so the pair is easy to compare. The number is the order found.
 */
export function drawFoundMarkers(ctx, state) {
  const level = LEVELS[state.levelIndex];
  state.foundOrder.forEach((differenceId, orderIndex) => {
    const difference = level.differences.find((entry) => entry.id === differenceId);
    if (!difference) return;
    for (const panel of PANELS) {
      for (const point of differencePoints(difference)) {
        const centerX = panel.x + point.x;
        const centerY = panel.y + point.y;
        const radius = markerRadiusFor(difference);
        ctx.strokeStyle = 'rgba(255,255,255,0.92)';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = PALETTE.foundGreen;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.stroke();
        // Number badge on the upper right of the ring.
        const badgeX = centerX + radius * 0.72;
        const badgeY = centerY - radius * 0.72;
        fillCircle(ctx, badgeX, badgeY, 14, PALETTE.foundGreen);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(badgeX, badgeY, 14, 0, Math.PI * 2);
        ctx.stroke();
        drawText(ctx, String(orderIndex + 1), badgeX, badgeY + 1, {
          size: 16, color: '#ffffff',
        });
      }
    }
  });
}

/**
 * The active hint: a pulsing dashed amber ring around one unfound difference
 * on both pictures, with sparkles and a HINT tag so it cannot be missed.
 */
export function drawHintHighlight(ctx, state) {
  if (!state.hintDifferenceId) return;
  const level = LEVELS[state.levelIndex];
  const difference = level.differences.find((entry) => entry.id === state.hintDifferenceId);
  if (!difference) return;
  const pulse = 0.5 + 0.5 * Math.sin(state.animationTime * 5);
  PANELS.forEach((panel, panelIndex) => {
    for (const point of differencePoints(difference)) {
      const centerX = panel.x + point.x;
      const centerY = panel.y + point.y;
      const radius = markerRadiusFor(difference) + 4 + pulse * 3;
      ctx.strokeStyle = 'rgba(90, 58, 0, 0.55)';
      ctx.lineWidth = 10;
      ctx.setLineDash([14, 9]);
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = PALETTE.hintAmber;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      drawSparkle(ctx, centerX - radius - 6, centerY - radius * 0.4, 12, PALETTE.hintAmber);
      drawSparkle(ctx, centerX + radius + 8, centerY + radius * 0.5, 9, PALETTE.hintAmber);
      if (panelIndex === 1) {
        fillRoundedRect(ctx, centerX - 38, centerY - radius - 38, 76, 30, 15,
          PALETTE.accentAmber);
        drawText(ctx, 'HINT', centerX, centerY - radius - 22, {
          size: 17, color: '#5b3a00',
        });
      }
    }
  });
}

/** Red X marks where wrong clicks landed, with the time penalty labelled. */
export function drawWrongClickMarks(ctx, state) {
  for (const mark of state.wrongMarks) {
    const panel = PANELS[mark.panelIndex];
    const centerX = panel.x + mark.x;
    const centerY = panel.y + mark.y;
    const age = state.animationTime - mark.createdAt;
    const alpha = Math.max(0, 1 - age / 1.6);
    ctx.save();
    ctx.globalAlpha = alpha;
    fillCircle(ctx, centerX, centerY, 21, 'rgba(255,255,255,0.92)');
    drawLine(ctx, centerX - 11, centerY - 11, centerX + 11, centerY + 11,
      PALETTE.wrongRed, 7);
    drawLine(ctx, centerX + 11, centerY - 11, centerX - 11, centerY + 11,
      PALETTE.wrongRed, 7);
    fillRoundedRect(ctx, centerX - 27, centerY + 24, 54, 26, 13, PALETTE.wrongRed);
    drawText(ctx, '-5s', centerX, centerY + 38, { size: 16, color: '#ffffff' });
    ctx.restore();
  }
}

/** Crosshair ring moved with the arrow keys / WASD; Enter marks a spot. */
export function drawKeyboardCursor(ctx, state) {
  if (!state.cursor.visible || state.screen !== 'playing') return;
  const panel = PANELS[state.cursor.panelIndex];
  const centerX = panel.x + state.cursor.x;
  const centerY = panel.y + state.cursor.y;
  ctx.strokeStyle = 'rgba(33,48,58,0.65)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 26, 0, Math.PI * 2);
  ctx.stroke();
  drawLine(ctx, centerX - 38, centerY, centerX - 14, centerY, '#ffffff', 4);
  drawLine(ctx, centerX + 14, centerY, centerX + 38, centerY, '#ffffff', 4);
  drawLine(ctx, centerX, centerY - 38, centerX, centerY - 14, '#ffffff', 4);
  drawLine(ctx, centerX, centerY + 14, centerX, centerY + 38, '#ffffff', 4);
  fillCircle(ctx, centerX, centerY, 4, PALETTE.accentAmberDeep);
}

// ---- Overlay screens -------------------------------------------------------

/** Buttons shown on the current overlay screen; main.js hit-tests these. */
export function getOverlayButtons(state) {
  const centerX = STAGE_WIDTH / 2;
  switch (state.screen) {
    case 'title':
      return [{ id: 'start', label: 'START HUNTING', x: centerX - 150, y: 566, width: 300, height: 62 }];
    case 'help':
      return [{ id: 'close-help', label: 'GOT IT', x: centerX - 110, y: 612, width: 220, height: 56 }];
    case 'paused':
      return [
        { id: 'resume', label: 'RESUME', x: centerX - 230, y: 452, width: 220, height: 58 },
        { id: 'restart-level', label: 'RESTART LEVEL', x: centerX + 10, y: 452, width: 220, height: 58 },
      ];
    case 'levelComplete':
      return [{ id: 'next-level', label: 'NEXT LEVEL', x: centerX - 130, y: 734, width: 260, height: 46 }];
    case 'gameComplete':
      return [{ id: 'play-again', label: 'PLAY AGAIN', x: centerX - 130, y: 734, width: 260, height: 46 }];
    case 'gameOver':
      return [{ id: 'retry-level', label: 'TRY AGAIN', x: centerX - 130, y: 734, width: 260, height: 46 }];
    default:
      return [];
  }
}

function drawOverlayCard(ctx, x, y, width, height) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.40)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  fillRoundedRect(ctx, x, y, width, height, 24, PALETTE.cardBackground);
  ctx.restore();
  ctx.strokeStyle = PALETTE.cardBorder;
  ctx.lineWidth = 3;
  roundedRectPath(ctx, x, y, width, height, 24);
  ctx.stroke();
}

function drawOverlayScreen(ctx, state) {
  if (state.screen === 'playing') return;
  if (state.screen === 'title') drawTitleScreen(ctx, state);
  else if (state.screen === 'help') drawHelpScreen(ctx, state);
  else if (state.screen === 'paused') drawPausedScreen(ctx, state);
  else if (state.screen === 'levelComplete') drawLevelCompleteScreen(ctx, state);
  else if (state.screen === 'gameComplete') drawGameCompleteScreen(ctx, state);
  else if (state.screen === 'gameOver') drawGameOverScreen(ctx, state);
  for (const button of getOverlayButtons(state)) {
    drawButton(ctx, button, { primary: true, fontSize: 21 });
  }
}

function dimStage(ctx, alpha) {
  ctx.fillStyle = `rgba(9, 30, 38, ${alpha})`;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
}

function drawTitleScreen(ctx, state) {
  dimStage(ctx, 0.42);
  const cardX = STAGE_WIDTH / 2 - 360;
  drawOverlayCard(ctx, cardX, 128, 720, 520);
  drawMagnifyingGlass(ctx, STAGE_WIDTH / 2, 206, 40);
  drawText(ctx, 'Twin Picture Hunt', STAGE_WIDTH / 2, 286, { size: 52, color: PALETTE.ink });
  drawText(ctx, 'Two pictures look the same... but they are not!', STAGE_WIDTH / 2, 330, {
    size: 22, weight: 'normal', color: '#5d6d7e',
  });
  const lines = [
    'Click every difference you can spot, on either picture.',
    'Find them all before the timer runs out.',
    'Wrong clicks cost 5 seconds. Hints are precious: 3 per level.',
  ];
  lines.forEach((line, index) => {
    drawText(ctx, line, STAGE_WIDTH / 2, 380 + index * 34, {
      size: 21, weight: 'normal', color: PALETTE.ink,
    });
  });
  LEVELS.forEach((level, index) => {
    drawText(
      ctx,
      `Level ${index + 1}: ${level.name} - ${level.differences.length} differences`,
      STAGE_WIDTH / 2, 496 + index * 30,
      { size: 19, color: '#0e7a79' },
    );
  });
  void state;
}

function drawMagnifyingGlass(ctx, x, y, radius) {
  ctx.strokeStyle = PALETTE.accentAmberDeep;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  drawLine(ctx, x + radius * 0.72, y + radius * 0.72, x + radius * 1.5, y + radius * 1.5,
    PALETTE.accentAmberDeep, 13);
  fillCircle(ctx, x - 12, y - 12, 10, 'rgba(174,227,249,0.85)');
  drawSparkle(ctx, x + 14, y + 8, 13, PALETTE.accentAmber);
}

function drawHelpScreen(ctx, state) {
  dimStage(ctx, 0.5);
  const cardX = STAGE_WIDTH / 2 - 380;
  drawOverlayCard(ctx, cardX, 104, 760, 580);
  drawText(ctx, 'How to Play', STAGE_WIDTH / 2, 158, { size: 42, color: PALETTE.ink });
  const rows = [
    ['Goal', 'Find every difference between the two pictures'],
    ['Mouse', 'Click a difference on either picture to mark it'],
    ['Keyboard', 'Arrows or WASD move the ring, Enter marks, Tab switches picture'],
    ['Hint (H)', 'Rings one unfound difference. Only 3 hints per level'],
    ['Wrong click', 'Costs 5 seconds and 50 points, and breaks your streak'],
    ['Scoring', '100 points per find, +25 per streak step, time bonus at the end'],
    ['Keys', 'P pause - M mute - R restart level - 1/2/3 jump to a level'],
  ];
  rows.forEach(([label, text], index) => {
    const y = 222 + index * 52;
    drawText(ctx, label, cardX + 48, y, { size: 21, color: '#0e7a79', align: 'left' });
    drawText(ctx, text, cardX + 216, y, {
      size: 20, weight: 'normal', color: PALETTE.ink, align: 'left',
    });
  });
  void state;
}

function drawPausedScreen(ctx, state) {
  dimStage(ctx, 0.5);
  drawOverlayCard(ctx, STAGE_WIDTH / 2 - 300, 252, 600, 290);
  drawText(ctx, 'Paused', STAGE_WIDTH / 2, 330, { size: 48, color: PALETTE.ink });
  drawText(ctx, 'The pictures are waiting for you.', STAGE_WIDTH / 2, 384, {
    size: 21, weight: 'normal', color: '#5d6d7e',
  });
  void state;
}

/**
 * End-of-level sheets sit along the bottom so the finished picture and all
 * of its green markers stay visible above the card.
 */
function drawBottomSheet(ctx, accentColor) {
  const x = STAGE_WIDTH / 2 - 320;
  const y = 592;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.40)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 8;
  fillRoundedRect(ctx, x, y, 640, 196, 24, PALETTE.cardBackground);
  ctx.restore();
  fillRoundedRect(ctx, x, y, 640, 14, 7, accentColor);
  ctx.strokeStyle = PALETTE.cardBorder;
  ctx.lineWidth = 3;
  roundedRectPath(ctx, x, y, 640, 196, 24);
  ctx.stroke();
  return { x, y, width: 640, height: 196 };
}

function drawLevelCompleteScreen(ctx, state) {
  const level = LEVELS[state.levelIndex];
  const sheet = drawBottomSheet(ctx, PALETTE.foundGreen);
  drawText(ctx, `Level ${state.levelIndex + 1} Complete!`, STAGE_WIDTH / 2, sheet.y + 44, {
    size: 40, color: PALETTE.ink,
  });
  drawText(
    ctx,
    `All ${level.differences.length} differences found in ${level.name}`,
    STAGE_WIDTH / 2, sheet.y + 84,
    { size: 21, weight: 'normal', color: '#5d6d7e' },
  );
  drawText(
    ctx,
    `Time bonus +${state.levelBonus}   Score ${state.score}   Best streak x${Math.max(1, state.bestStreak)}`,
    STAGE_WIDTH / 2, sheet.y + 118,
    { size: 22, color: '#0e7a79' },
  );
}

function drawGameCompleteScreen(ctx, state) {
  const sheet = drawBottomSheet(ctx, PALETTE.accentAmber);
  // Trophy cups flanking the headline.
  drawTrophy(ctx, STAGE_WIDTH / 2 - 262, sheet.y + 62);
  drawTrophy(ctx, STAGE_WIDTH / 2 + 262, sheet.y + 62);
  drawText(ctx, 'You Found Them All!', STAGE_WIDTH / 2, sheet.y + 40, {
    size: 40, color: PALETTE.ink,
  });
  // Star rating, filled stars earned.
  for (let i = 0; i < 3; i++) {
    drawStar(ctx, STAGE_WIDTH / 2 - 46 + i * 46, sheet.y + 76, 19,
      i < state.stars ? PALETTE.accentAmber : '#ddd3ba');
  }
  drawText(ctx, `Final score ${state.score}`, STAGE_WIDTH / 2, sheet.y + 108, {
    size: 26, color: '#0e7a79',
  });
  drawText(
    ctx,
    `21 differences - best streak x${Math.max(1, state.bestStreak)} - ` +
      `${state.wrongClicks} wrong clicks - ${state.hintsUsed} hints used`,
    STAGE_WIDTH / 2, sheet.y + 132,
    { size: 17, weight: 'normal', color: '#5d6d7e' },
  );
}

function drawGameOverScreen(ctx, state) {
  const level = LEVELS[state.levelIndex];
  const remaining = remainingDifferenceCount(level, state.foundIds);
  const sheet = drawBottomSheet(ctx, PALETTE.wrongRed);
  drawText(ctx, "Time's Up!", STAGE_WIDTH / 2, sheet.y + 44, {
    size: 42, color: PALETTE.ink,
  });
  drawText(
    ctx,
    `${remaining} difference${remaining === 1 ? '' : 's'} still hiding in ${level.name}`,
    STAGE_WIDTH / 2, sheet.y + 86,
    { size: 22, weight: 'normal', color: '#5d6d7e' },
  );
  drawText(ctx, `Score ${state.score} - the rings above show what you found`,
    STAGE_WIDTH / 2, sheet.y + 120, { size: 21, color: '#0e7a79' });
}

function drawTrophy(ctx, x, y) {
  fillPolygon(ctx, [[x - 26, y - 34], [x + 26, y - 34], [x + 18, y + 8], [x - 18, y + 8]],
    PALETTE.accentAmber);
  ctx.strokeStyle = PALETTE.accentAmberDeep;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x - 30, y - 20, 13, Math.PI * 0.5, Math.PI * 1.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 30, y - 20, 13, Math.PI * 1.4, Math.PI * 0.5);
  ctx.stroke();
  drawLine(ctx, x, y + 8, x, y + 24, PALETTE.accentAmberDeep, 9);
  fillRoundedRect(ctx, x - 22, y + 24, 44, 10, 4, PALETTE.accentAmberDeep);
  drawStar(ctx, x, y - 14, 12, '#fff3d6');
}

function drawStar(ctx, x, y, radius, color) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? radius : radius * 0.48;
    points.push([x + Math.cos(angle) * r, y + Math.sin(angle) * r]);
  }
  fillPolygon(ctx, points, color);
}

export { LEFT_PANEL, RIGHT_PANEL };
