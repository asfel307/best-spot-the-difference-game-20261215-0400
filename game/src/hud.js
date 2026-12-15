// hud.js - the always-visible heads-up display.
// Top bar: game title, level name, and stat pills for level, countdown timer,
// score, differences found and current streak, plus Hint / Pause / Help /
// Sound buttons. Bottom bar: the big "how many are left" counter, progress
// dots for every difference in the level, the latest message, and the keys.

import { BOTTOM_BAR, PALETTE, STAGE_WIDTH } from './layout.js';
import { LEVELS, remainingDifferenceCount } from './differences.js';
import {
  drawText,
  fillCircle,
  fillRoundedRect,
  roundedRectPath,
} from './primitives.js';

/** Format seconds as m:ss for the countdown timer. */
export function formatTime(totalSeconds) {
  const seconds = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

/** Clickable HUD buttons along the top right; main.js hit-tests these. */
export function getHudButtons(state) {
  const buttons = [];
  const labels = [
    { id: 'hint', label: `HINT x${state.hintsLeft}` },
    { id: 'pause', label: state.screen === 'paused' ? 'RESUME' : 'PAUSE' },
    { id: 'help', label: 'HELP' },
    { id: 'mute', label: state.muted ? 'MUTED' : 'SOUND' },
  ];
  labels.forEach((button, index) => {
    buttons.push({ ...button, x: 942 + index * 80, y: 22, width: 72, height: 56 });
  });
  return buttons;
}

/** Draw one rounded button with a centered label. */
export function drawButton(ctx, button, options = {}) {
  const { primary = false, fontSize = 17 } = options;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.30)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  fillRoundedRect(
    ctx, button.x, button.y, button.width, button.height, 14,
    primary ? PALETTE.accentAmber : 'rgba(255,255,255,0.12)',
  );
  ctx.restore();
  ctx.strokeStyle = primary ? PALETTE.accentAmberDeep : PALETTE.pillBorder;
  ctx.lineWidth = 2;
  roundedRectPath(ctx, button.x, button.y, button.width, button.height, 14);
  ctx.stroke();
  drawText(ctx, button.label, button.x + button.width / 2, button.y + button.height / 2 + 1, {
    size: fontSize,
    color: primary ? '#5b3a00' : PALETTE.hudText,
  });
}

function drawStatPill(ctx, x, label, value, valueColor = PALETTE.hudText) {
  fillRoundedRect(ctx, x, 22, 118, 56, 14, PALETTE.pillBackground);
  ctx.strokeStyle = PALETTE.pillBorder;
  ctx.lineWidth = 1.6;
  roundedRectPath(ctx, x, 22, 118, 56, 14);
  ctx.stroke();
  drawText(ctx, label, x + 59, 38, { size: 13, color: PALETTE.hudMuted });
  drawText(ctx, value, x + 59, 62, { size: 26, color: valueColor });
}

/** Top HUD bar: title, level name, stat pills and buttons. Always visible. */
export function drawHud(ctx, state) {
  const level = LEVELS[state.levelIndex];
  drawText(ctx, 'Twin Picture Hunt', 28, 40, {
    size: 30, color: PALETTE.hudText, align: 'left',
  });
  drawText(ctx, level.name, 30, 70, {
    size: 17, weight: 'normal', color: PALETTE.accentAmber, align: 'left',
  });

  const timeColor = state.timeLeft <= 10 && state.screen === 'playing'
    ? '#ff8fa3'
    : PALETTE.hudText;
  drawStatPill(ctx, 312, 'LEVEL', `${state.levelIndex + 1} / ${LEVELS.length}`);
  drawStatPill(ctx, 436, 'TIME LEFT', formatTime(state.timeLeft), timeColor);
  drawStatPill(ctx, 560, 'SCORE', String(state.score));
  drawStatPill(
    ctx, 684, 'FOUND',
    `${state.foundIds.size} / ${level.differences.length}`,
    PALETTE.foundGreen,
  );
  drawStatPill(
    ctx, 808, 'STREAK',
    state.streak > 1 ? `x${state.streak}` : '-',
    state.streak > 1 ? PALETTE.accentAmber : PALETTE.hudMuted,
  );

  for (const button of getHudButtons(state)) {
    drawButton(ctx, button, {
      primary: button.id === 'hint' && state.hintsLeft > 0 && state.screen === 'playing',
      fontSize: button.label.length > 7 ? 14 : 16,
    });
  }
}

/**
 * Bottom status bar: the remaining-differences counter is deliberately huge
 * so it reads at thumbnail size, next to progress dots and the message line.
 */
export function drawBottomBar(ctx, state) {
  const level = LEVELS[state.levelIndex];
  const remaining = remainingDifferenceCount(level, state.foundIds);

  fillRoundedRect(ctx, BOTTOM_BAR.x, BOTTOM_BAR.y, BOTTOM_BAR.width, BOTTOM_BAR.height, 18,
    'rgba(255,255,255,0.08)');
  ctx.strokeStyle = PALETTE.pillBorder;
  ctx.lineWidth = 1.6;
  roundedRectPath(ctx, BOTTOM_BAR.x, BOTTOM_BAR.y, BOTTOM_BAR.width, BOTTOM_BAR.height, 18);
  ctx.stroke();

  // Big remaining counter, left block.
  const counterText = remaining === 0 ? 'ALL FOUND!' : `${remaining} LEFT`;
  drawText(ctx, counterText, 58, BOTTOM_BAR.y + 42, {
    size: remaining === 0 ? 36 : 52,
    color: remaining === 0 ? PALETTE.foundGreen : PALETTE.accentAmber,
    align: 'left',
  });
  drawText(
    ctx,
    remaining === 0 ? 'every difference spotted' : 'differences still hiding',
    60, BOTTOM_BAR.y + 82,
    { size: 18, weight: 'normal', color: PALETTE.hudMuted, align: 'left' },
  );

  // Progress dots: one per difference, green once found.
  const total = level.differences.length;
  const dotSpacing = 34;
  const dotsStartX = STAGE_WIDTH / 2 - ((total - 1) * dotSpacing) / 2;
  level.differences.forEach((difference, index) => {
    const found = state.foundIds.has(difference.id);
    const x = dotsStartX + index * dotSpacing;
    const y = BOTTOM_BAR.y + 34;
    fillCircle(ctx, x, y, 12, found ? PALETTE.foundGreen : 'rgba(255,255,255,0.16)');
    ctx.strokeStyle = found ? PALETTE.foundGreenDeep : PALETTE.pillBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.stroke();
    if (found) {
      drawText(ctx, '✓', x, y + 1, { size: 15, color: '#ffffff' });
    } else {
      drawText(ctx, '?', x, y + 1, { size: 14, color: PALETTE.hudMuted });
    }
  });

  // Latest message (found label, penalty warning, hint notice...), shrunk
  // to fit its lane so it never collides with the controls reminder.
  let messageSize = 21;
  ctx.font = `bold ${messageSize}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  while (ctx.measureText(state.message).width > 540 && messageSize > 14) {
    messageSize -= 1;
    ctx.font = `bold ${messageSize}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  }
  drawText(ctx, state.message, STAGE_WIDTH / 2, BOTTOM_BAR.y + 76, {
    size: messageSize,
    color: state.messageKind === 'bad' ? '#ff8fa3' : PALETTE.hudText,
  });

  // Controls reminder, right block.
  drawText(ctx, 'Click a picture - H hint - P pause', 1226, BOTTOM_BAR.y + 38, {
    size: 15, weight: 'normal', color: PALETTE.hudMuted, align: 'right',
  });
  drawText(ctx, 'Arrows + Enter - M mute - R restart', 1226, BOTTOM_BAR.y + 66, {
    size: 15, weight: 'normal', color: PALETTE.hudMuted, align: 'right',
  });
  drawText(
    ctx,
    `Hints left: ${'●'.repeat(state.hintsLeft)}${'○'.repeat(Math.max(0, level.hintCount - state.hintsLeft))}`,
    1226, BOTTOM_BAR.y + 92,
    { size: 16, color: PALETTE.accentAmber, align: 'right' },
  );
}
