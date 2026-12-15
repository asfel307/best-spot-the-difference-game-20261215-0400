// main.js - game state, input, scoring and the main loop for Twin Picture Hunt.
// Rules in short: two near-identical pictures, click the differences on either
// one. A find scores 100 points plus a streak bonus; a wrong click costs
// 5 seconds and 50 points; hints (3 per level) ring one unfound difference.
// Three levels with 5, 7 and 9 differences, each against the clock.

import { PANELS, PANEL_HEIGHT, PANEL_WIDTH, panelIndexAtPoint, pointInRect } from './layout.js';
import {
  LEVELS,
  clickedFoundDifference,
  findDifferenceAt,
  remainingDifferenceCount,
  remainingDifferences,
} from './differences.js';
import { getHudButtons } from './hud.js';
import { drawGame, getOverlayButtons } from './render.js';
import { SoundEngine } from './sound.js';

const WRONG_CLICK_TIME_PENALTY_SECONDS = 5;
const WRONG_CLICK_SCORE_PENALTY = 50;
const POINTS_PER_DIFFERENCE = 100;
const STREAK_BONUS_PER_STEP = 25;
const TIME_BONUS_PER_SECOND = 10;
const HINT_HIGHLIGHT_SECONDS = 3.5;

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const sound = new SoundEngine();

const state = {
  screen: 'title', // title | playing | paused | help | levelComplete | gameComplete | gameOver
  helpReturnScreen: 'title',
  levelIndex: 0,
  score: 0,
  levelStartScore: 0,
  levelBonus: 0,
  timeLeft: LEVELS[0].timeLimitSeconds,
  foundIds: new Set(),
  foundOrder: [],
  streak: 0,
  bestStreak: 0,
  hintsLeft: LEVELS[0].hintCount,
  hintsUsed: 0,
  wrongClicks: 0,
  hintDifferenceId: null,
  hintExpiresAt: 0,
  wrongMarks: [],
  message: 'Find every difference between the two pictures!',
  messageKind: 'info',
  cursor: { panelIndex: 0, x: PANEL_WIDTH / 2, y: PANEL_HEIGHT / 2, visible: false },
  muted: false,
  stars: 0,
  animationTime: 0,
  shotMode: false,
  lastWholeSecond: -1,
};

// ---- Level flow ------------------------------------------------------------

/** Reset one level: fresh timer, hints, markers and streak. */
function startLevel(levelIndex) {
  const level = LEVELS[levelIndex];
  state.levelIndex = levelIndex;
  state.levelStartScore = state.score;
  state.levelBonus = 0;
  state.timeLeft = level.timeLimitSeconds;
  state.foundIds = new Set();
  state.foundOrder = [];
  state.streak = 0;
  state.hintsLeft = level.hintCount;
  state.hintDifferenceId = null;
  state.wrongMarks = [];
  state.cursor = { panelIndex: 0, x: PANEL_WIDTH / 2, y: PANEL_HEIGHT / 2, visible: false };
  state.message =
    `${level.name}: find ${level.differences.length} differences in ${level.timeLimitSeconds} seconds!`;
  state.messageKind = 'info';
  state.screen = 'playing';
  state.lastWholeSecond = -1;
}

/** Start a brand new game from level 1 with a zero score. */
function startNewGame() {
  state.score = 0;
  state.bestStreak = 0;
  state.hintsUsed = 0;
  state.wrongClicks = 0;
  state.stars = 0;
  startLevel(0);
}

/** Restart the current level, giving back the score it started with. */
function restartLevel() {
  state.score = state.levelStartScore;
  startLevel(state.levelIndex);
}

/** All differences found: add the time bonus and move on or win the game. */
function completeLevel() {
  state.levelBonus = Math.ceil(state.timeLeft) * TIME_BONUS_PER_SECOND;
  state.score += state.levelBonus;
  state.hintDifferenceId = null;
  if (state.levelIndex === LEVELS.length - 1) {
    state.stars = calculateStarRating();
    state.screen = 'gameComplete';
    state.message = 'Every difference in every picture, found!';
    sound.playGameWon();
  } else {
    state.screen = 'levelComplete';
    state.message = 'Level complete! The next pair is trickier.';
    sound.playLevelComplete();
  }
  state.messageKind = 'good';
}

/** Three stars for a clean run, fewer for many wrong clicks or hints. */
function calculateStarRating() {
  if (state.wrongClicks <= 3 && state.hintsUsed <= 2) return 3;
  if (state.wrongClicks <= 9 && state.hintsUsed <= 5) return 2;
  return 1;
}

/** The countdown reached zero with differences still hiding. */
function endLevelTimeUp() {
  state.timeLeft = 0;
  state.screen = 'gameOver';
  state.hintDifferenceId = null;
  state.message = "Time's up! The unfound differences stay hidden... this time.";
  state.messageKind = 'bad';
  sound.playTimeUp();
}

// ---- Marking differences ---------------------------------------------------

/** Score a found difference, ring it on both pictures, check for the win. */
function markDifferenceFound(difference) {
  const level = LEVELS[state.levelIndex];
  state.foundIds.add(difference.id);
  state.foundOrder.push(difference.id);
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const points = POINTS_PER_DIFFERENCE + (state.streak - 1) * STREAK_BONUS_PER_STEP;
  state.score += points;
  if (state.hintDifferenceId === difference.id) state.hintDifferenceId = null;
  const remaining = remainingDifferenceCount(level, state.foundIds);
  state.message = remaining === 0
    ? `${difference.label}! That was the last one!`
    : `${difference.label}! +${points} points, ${remaining} to go.`;
  state.messageKind = 'good';
  sound.playDifferenceFound(state.streak);
  if (remaining === 0) completeLevel();
}

/** A click that hit no difference: lose time and points, break the streak. */
function applyWrongClickPenalty(panelIndex, localX, localY) {
  state.wrongClicks += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - WRONG_CLICK_SCORE_PENALTY);
  state.timeLeft = Math.max(0, state.timeLeft - WRONG_CLICK_TIME_PENALTY_SECONDS);
  state.wrongMarks.push({
    panelIndex,
    x: localX,
    y: localY,
    createdAt: state.animationTime,
  });
  state.message =
    `No difference there! -${WRONG_CLICK_TIME_PENALTY_SECONDS} seconds, streak lost.`;
  state.messageKind = 'bad';
  sound.playWrongClick();
  if (state.timeLeft <= 0) endLevelTimeUp();
}

/**
 * Try to mark a spot on one of the pictures. Clicking an already-ringed
 * difference is free; clicking anywhere else is a wrong click.
 */
function attemptMarkAt(panelIndex, localX, localY) {
  if (state.screen !== 'playing') return;
  const level = LEVELS[state.levelIndex];
  const difference = findDifferenceAt(level, state.foundIds, localX, localY);
  if (difference) {
    markDifferenceFound(difference);
  } else if (clickedFoundDifference(level, state.foundIds, localX, localY)) {
    state.message = 'Already found that one - keep hunting!';
    state.messageKind = 'info';
  } else {
    applyWrongClickPenalty(panelIndex, localX, localY);
  }
}

/**
 * Spend one hint to ring a random unfound difference for a few seconds.
 * Returns false when no hints remain or nothing is left to find.
 */
function useHint() {
  if (state.screen !== 'playing') return false;
  const level = LEVELS[state.levelIndex];
  const unfound = remainingDifferences(level, state.foundIds);
  if (unfound.length === 0) return false;
  if (state.hintsLeft <= 0) {
    state.message = 'No hints left on this level - trust your eyes!';
    state.messageKind = 'bad';
    sound.playWrongClick();
    return false;
  }
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintDifferenceId = pick.id;
  state.hintExpiresAt = state.animationTime + HINT_HIGHLIGHT_SECONDS;
  state.message = `Hint used: look inside the amber ring! ${state.hintsLeft} hints left.`;
  state.messageKind = 'info';
  sound.playHintChime();
  return true;
}

// ---- Buttons and screens ---------------------------------------------------

function togglePause() {
  if (state.screen === 'playing') {
    state.screen = 'paused';
    sound.playButtonClick();
  } else if (state.screen === 'paused') {
    state.screen = 'playing';
    sound.playButtonClick();
  }
}

function toggleMute() {
  state.muted = !state.muted;
  sound.setMuted(state.muted);
  if (!state.muted) sound.playButtonClick();
}

function openHelp() {
  if (state.screen === 'help') return;
  state.helpReturnScreen = state.screen === 'paused' ? 'paused' : state.screen;
  state.screen = 'help';
  sound.playButtonClick();
}

function closeHelp() {
  state.screen = state.helpReturnScreen === 'help' ? 'title' : state.helpReturnScreen;
  sound.playButtonClick();
}

/** Route a button press (HUD or overlay) to its action. */
function handleButtonPress(buttonId) {
  sound.ensureAudioContext();
  switch (buttonId) {
    case 'hint': useHint(); break;
    case 'pause': togglePause(); break;
    case 'help': state.screen === 'help' ? closeHelp() : openHelp(); break;
    case 'mute': toggleMute(); break;
    case 'start': sound.playButtonClick(); startNewGame(); break;
    case 'close-help': closeHelp(); break;
    case 'resume': togglePause(); break;
    case 'restart-level': sound.playButtonClick(); restartLevel(); break;
    case 'next-level':
      sound.playButtonClick();
      startLevel(Math.min(state.levelIndex + 1, LEVELS.length - 1));
      break;
    case 'play-again': sound.playButtonClick(); startNewGame(); break;
    case 'retry-level': sound.playButtonClick(); restartLevel(); break;
    default: break;
  }
}

// ---- Mouse and touch input -------------------------------------------------

/** Convert a pointer event to logical 1280x800 stage coordinates. */
function pointerToStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  sound.ensureAudioContext();
  const { x, y } = pointerToStage(event);
  for (const button of getOverlayButtons(state)) {
    if (pointInRect(x, y, button)) {
      handleButtonPress(button.id);
      return;
    }
  }
  for (const button of getHudButtons(state)) {
    if (pointInRect(x, y, button)) {
      handleButtonPress(button.id);
      return;
    }
  }
  const panelIndex = panelIndexAtPoint(x, y);
  if (panelIndex >= 0 && state.screen === 'playing') {
    const panel = PANELS[panelIndex];
    state.cursor = {
      panelIndex,
      x: x - panel.x,
      y: y - panel.y,
      visible: false,
    };
    attemptMarkAt(panelIndex, x - panel.x, y - panel.y);
  }
});

// ---- Keyboard input ----------------------------------------------------------

const CURSOR_STEP = 18;
const CURSOR_FAST_STEP = 44;

function moveKeyboardCursor(deltaX, deltaY) {
  state.cursor.visible = true;
  state.cursor.x = Math.min(PANEL_WIDTH - 8, Math.max(8, state.cursor.x + deltaX));
  state.cursor.y = Math.min(PANEL_HEIGHT - 8, Math.max(8, state.cursor.y + deltaY));
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  sound.ensureAudioContext();

  // Overlay screens: Enter or Space presses the main button.
  if (key === 'enter' || key === ' ') {
    if (state.screen === 'title') { handleButtonPress('start'); event.preventDefault(); return; }
    if (state.screen === 'levelComplete') { handleButtonPress('next-level'); event.preventDefault(); return; }
    if (state.screen === 'gameComplete') { handleButtonPress('play-again'); event.preventDefault(); return; }
    if (state.screen === 'gameOver') { handleButtonPress('retry-level'); event.preventDefault(); return; }
    if (state.screen === 'help') { handleButtonPress('close-help'); event.preventDefault(); return; }
    if (state.screen === 'paused') { handleButtonPress('resume'); event.preventDefault(); return; }
    if (state.screen === 'playing') {
      state.cursor.visible = true;
      attemptMarkAt(state.cursor.panelIndex, state.cursor.x, state.cursor.y);
      event.preventDefault();
      return;
    }
  }

  if (key === 'h') { useHint(); return; }
  if (key === 'p' || key === 'escape') {
    if (state.screen === 'help') closeHelp();
    else togglePause();
    return;
  }
  if (key === 'm') { toggleMute(); return; }
  if (key === 'r' && (state.screen === 'playing' || state.screen === 'paused')) {
    restartLevel();
    return;
  }
  if (key === '?' || key === 'i') {
    state.screen === 'help' ? closeHelp() : openHelp();
    return;
  }
  if (['1', '2', '3'].includes(key)) {
    // Jump straight to a level, keeping the current score.
    startLevel(Number(key) - 1);
    return;
  }
  if (state.screen !== 'playing') return;

  const step = event.shiftKey ? CURSOR_FAST_STEP : CURSOR_STEP;
  if (key === 'arrowleft' || key === 'a') { moveKeyboardCursor(-step, 0); event.preventDefault(); }
  else if (key === 'arrowright' || key === 'd') { moveKeyboardCursor(step, 0); event.preventDefault(); }
  else if (key === 'arrowup' || key === 'w') { moveKeyboardCursor(0, -step); event.preventDefault(); }
  else if (key === 'arrowdown' || key === 's') { moveKeyboardCursor(0, step); event.preventDefault(); }
  else if (key === 'tab') {
    state.cursor.panelIndex = state.cursor.panelIndex === 0 ? 1 : 0;
    state.cursor.visible = true;
    event.preventDefault();
  }
});

// ---- Deterministic screenshot staging (?shot=board|hint|level2|win&seed=1) --

/**
 * Stage a fixed mid-game scene for screenshots: exact score, timer, markers
 * and message, with the clock frozen so renders are byte-stable.
 */
function stageScreenshotScene(shotName) {
  state.shotMode = true;
  state.animationTime = 2.0;
  const stageFound = (ids) => {
    state.foundIds = new Set(ids);
    state.foundOrder = [...ids];
  };

  if (shotName === 'board') {
    startLevel(0);
    stageFound(['kite-color', 'tree-apple', 'lamp-lit']);
    state.score = 375;
    state.streak = 3;
    state.bestStreak = 3;
    state.timeLeft = 62;
    state.hintsLeft = 3;
    state.message = 'The park lamp switched on! +150 points, 2 to go.';
    state.messageKind = 'good';
    state.cursor = { panelIndex: 0, x: 268, y: 292, visible: true };
    state.wrongMarks = [{ panelIndex: 0, x: 150, y: 422, createdAt: 1.55 }];
  } else if (shotName === 'hint') {
    startLevel(0);
    stageFound(['kite-color', 'tree-apple']);
    state.score = 225;
    state.streak = 2;
    state.bestStreak = 2;
    state.timeLeft = 74;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.hintDifferenceId = 'duck-missing';
    state.hintExpiresAt = 99;
    state.message = 'Hint used: look inside the amber ring! 2 hints left.';
    state.messageKind = 'info';
  } else if (shotName === 'level2') {
    state.score = 925;
    startLevel(1);
    stageFound(['lighthouse-stripe', 'umbrella-color']);
    state.score = 1150;
    state.streak = 2;
    state.bestStreak = 5;
    state.timeLeft = 84;
    state.hintsLeft = 3;
    state.message = 'The beach umbrella changed color! +125 points, 5 to go.';
    state.messageKind = 'good';
    state.cursor = { panelIndex: 0, x: 250, y: 438, visible: true };
  } else if (shotName === 'win') {
    state.score = 1900;
    startLevel(2);
    stageFound(LEVELS[2].differences.map((difference) => difference.id));
    state.score = 3125;
    state.streak = 9;
    state.bestStreak = 9;
    state.timeLeft = 47;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.wrongClicks = 2;
    state.stars = 3;
    state.levelBonus = 470;
    state.screen = 'gameComplete';
    state.message = 'Every difference in every picture, found!';
    state.messageKind = 'good';
  }
  state.screen = shotName === 'win' ? 'gameComplete' : 'playing';
}

// ---- Main loop ---------------------------------------------------------------

let lastFrameTimestamp = null;

function updateGame(deltaSeconds) {
  state.animationTime += deltaSeconds;
  // Fade out wrong-click marks and expire the hint highlight.
  state.wrongMarks = state.wrongMarks.filter(
    (mark) => state.animationTime - mark.createdAt < 1.6,
  );
  if (state.hintDifferenceId && state.animationTime > state.hintExpiresAt) {
    state.hintDifferenceId = null;
  }
  if (state.screen !== 'playing' || state.shotMode) return;

  state.timeLeft -= deltaSeconds;
  const wholeSecond = Math.ceil(state.timeLeft);
  if (wholeSecond !== state.lastWholeSecond) {
    state.lastWholeSecond = wholeSecond;
    if (wholeSecond <= 5 && wholeSecond > 0) sound.playCountdownTick();
  }
  if (state.timeLeft <= 0) endLevelTimeUp();
}

function gameLoop(timestamp) {
  if (lastFrameTimestamp === null) lastFrameTimestamp = timestamp;
  const deltaSeconds = Math.min(0.05, (timestamp - lastFrameTimestamp) / 1000);
  lastFrameTimestamp = timestamp;
  if (!state.shotMode) updateGame(deltaSeconds);
  drawGame(ctx, state);
  requestAnimationFrame(gameLoop);
}

// Boot: stage a screenshot scene when asked, otherwise show the title screen
// over the first level's picture pair.
const query = new URLSearchParams(window.location.search);
const shotName = query.get('shot');
if (shotName) {
  stageScreenshotScene(shotName);
} else {
  startLevel(0);
  state.screen = 'title';
  state.message = 'Find every difference between the two pictures!';
}
requestAnimationFrame(gameLoop);
