// The game state: levels, found differences, timer, score, hints, screens.
// Pure logic, no drawing and no DOM: the renderer paints this state, and the
// input module feeds it clicks and keys.
import {
  COMBO_STEP,
  HINTS_PER_LEVEL,
  LEVELS,
  POINTS_FIND,
  POINTS_HINT_COST,
  POINTS_WRONG,
  POPUP_AGE,
  TIME_BONUS_PER_SECOND,
  levelByIndex,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_LEVEL_CLEAR = 'level-clear';
export const SCREEN_WIN = 'win';
export const SCREEN_TIME_UP = 'time-up';
export const SCREEN_PAUSED = 'paused';

export const EVENT_NONE = 0;
export const EVENT_FIND = 1;
export const EVENT_WRONG = 2;
export const EVENT_LEVEL_CLEAR = 4;
export const EVENT_WIN = 8;
export const EVENT_TIME_UP = 16;
export const EVENT_HINT = 32;

export function createWorld() {
  const state = freshState();
  return { state, reset, startGame, nextLevel, retryLevel, step, clickAt, useHint, setCursor, setMouse };

  function freshState() {
    return {
      screen: SCREEN_TITLE,
      levelIndex: 0,
      found: new Set(),
      foundOrder: [],
      score: 0,
      totalScore: 0,
      combo: 0,
      bestCombo: 0,
      timeLeft: levelByIndex(0).timeLimit,
      hintsLeft: HINTS_PER_LEVEL,
      hintPulse: null,
      wrongFlash: null,
      cursor: { x: 280, y: 260, panel: 'left' },
      mouse: null,
      popups: [],
      message: 'Klik perbedaan di gambar kiri atau kanan.',
      levelBonus: 0,
      time: 0,
      elapsed: 0,
      wrongCount: 0,
    };
  }

  function reset() {
    Object.assign(state, freshState());
  }

  function startGame() {
    reset();
    state.screen = SCREEN_PLAY;
    state.message = `Level 1: ${LEVELS[0].name} — cari ${LEVELS[0].diffs.length} perbedaan.`;
  }

  function level() {
    return levelByIndex(state.levelIndex);
  }

  function nextLevel() {
    state.totalScore += state.score + state.levelBonus;
    if (state.levelIndex + 1 >= LEVELS.length) {
      state.screen = SCREEN_WIN;
      state.message = 'Semua level selesai!';
      return;
    }
    state.levelIndex += 1;
    state.found = new Set();
    state.foundOrder = [];
    state.score = 0;
    state.combo = 0;
    state.timeLeft = level().timeLimit;
    state.hintsLeft = HINTS_PER_LEVEL;
    state.hintPulse = null;
    state.wrongFlash = null;
    state.levelBonus = 0;
    state.screen = SCREEN_PLAY;
    state.message = `Level ${state.levelIndex + 1}: ${level().name} — cari ${level().diffs.length} perbedaan.`;
  }

  function retryLevel() {
    const keepTotal = state.totalScore;
    const keepLevel = state.levelIndex;
    Object.assign(state, freshState());
    state.totalScore = keepTotal;
    state.levelIndex = keepLevel;
    state.timeLeft = level().timeLimit;
    state.screen = SCREEN_PLAY;
    state.message = `Coba lagi Level ${keepLevel + 1}: ${level().name}.`;
  }

  // Advance the clock by dt seconds. Returns an event mask.
  function step(dt) {
    state.time += dt;
    if (state.hintPulse && state.time > state.hintPulse.until) state.hintPulse = null;
    if (state.wrongFlash && state.time > state.wrongFlash.until) state.wrongFlash = null;
    if (state.popups.length > 0) state.popups = state.popups.filter((p) => state.time < p.until);
    if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
    state.elapsed += dt;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = SCREEN_TIME_UP;
      state.message = 'Waktu habis! Coba lagi level ini.';
      return EVENT_TIME_UP;
    }
    return EVENT_NONE;
  }

  function setCursor(x, y, panel) {
    state.cursor = { x, y, panel };
  }

  function setMouse(hit) {
    state.mouse = hit;
  }

  // A click at panel-local coordinates (x, y) on either panel.
  // Returns an event mask.
  function clickAt(x, y) {
    if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
    const diffs = level().diffs;
    for (const diff of diffs) {
      if (state.found.has(diff.id)) continue;
      const dx = x - diff.x;
      const dy = y - diff.y;
      if (dx * dx + dy * dy <= diff.r * diff.r) {
        state.found.add(diff.id);
        state.foundOrder.push(diff.id);
        state.combo += 1;
        state.bestCombo = Math.max(state.bestCombo, state.combo);
        const gained = POINTS_FIND + (state.combo - 1) * COMBO_STEP;
        state.score += gained;
        state.popups.push({ x: diff.x, y: diff.y, text: `+${gained}`, until: state.time + POPUP_AGE });
        const remaining = diffs.length - state.found.size;
        state.message =
          remaining === 0
            ? `Ketemu semua! Bonus waktu +${Math.round(state.timeLeft) * TIME_BONUS_PER_SECOND}.`
            : `Ketemu: ${diff.label}! Sisa ${remaining} perbedaan.`;
        if (remaining === 0) {
          state.levelBonus = Math.round(state.timeLeft) * TIME_BONUS_PER_SECOND;
          state.score += state.levelBonus;
          state.screen = SCREEN_LEVEL_CLEAR;
          return EVENT_FIND | EVENT_LEVEL_CLEAR;
        }
        return EVENT_FIND;
      }
    }
    state.combo = 0;
    state.wrongCount += 1;
    state.score = Math.max(0, state.score - POINTS_WRONG);
    state.wrongFlash = { x, y, until: state.time + 0.6 };
    state.message = 'Bukan itu. Coba perhatikan lagi — kombo reset.';
    return EVENT_WRONG;
  }

  function useHint() {
    if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
    if (state.hintsLeft <= 0) {
      state.message = 'Petunjuk habis untuk level ini.';
      return EVENT_NONE;
    }
    const remaining = level().diffs.filter((d) => !state.found.has(d.id));
    if (remaining.length === 0) return EVENT_NONE;
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    state.hintsLeft -= 1;
    state.score = Math.max(0, state.score - POINTS_HINT_COST);
    state.hintPulse = { id: pick.id, x: pick.x, y: pick.y, until: state.time + 2.5 };
    state.message = `Petunjuk: perhatikan sekitar (${pick.x}, ${pick.y})… (-${POINTS_HINT_COST} poin)`;
    return EVENT_HINT;
  }
}
