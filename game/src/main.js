// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between title, play, level-clear, win, time-up and paused screens.
//
// ?shot=start|play|hunt|win|clear (with &seed=N) stages that scene instead
// of running the loop, paints it twice and sets window.__shotReady.
import { BEST_KEY, PANEL_H, PANEL_W, STEP, levelByIndex } from './config.js';
import {
  EVENT_FIND,
  EVENT_HINT,
  EVENT_TIME_UP,
  EVENT_WRONG,
  SCREEN_LEVEL_CLEAR,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TIME_UP,
  SCREEN_TITLE,
  SCREEN_WIN,
  createWorld,
} from './world.js';
import {
  ACTION_CONFIRM,
  ACTION_HINT,
  ACTION_MUTE,
  ACTION_PAUSE,
  ACTION_RESTART,
  createInput,
} from './input.js';
import { createRenderer } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const sound = createSound();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.best, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let lastTickSecond = -1;

  function announce(message) {
    status.textContent = message;
  }

  function totalScore() {
    return world.state.totalScore + world.state.score;
  }

  function bankBest() {
    if (totalScore() > best) {
      best = totalScore();
      saveBest(best);
    }
  }

  function startGame() {
    sound.unlock();
    world.startGame();
    screen = SCREEN_PLAY;
    announce(`Level 1: ${levelByIndex(0).name}. Cari ${levelByIndex(0).diffs.length} perbedaan.`);
  }

  function endLevel() {
    sound.levelClear();
    screen = SCREEN_LEVEL_CLEAR;
    announce(`Level selesai. Skor level ${world.state.score}.`);
  }

  function finishGame() {
    sound.win();
    bankBest();
    screen = SCREEN_WIN;
    announce(`Menang! Skor total ${totalScore()}. Terbaik ${best}.`);
  }

  function handleButtons() {
    const button = input.takeButton();
    if (!button) return;
    sound.unlock();
    sound.click();
    if (button === 'hint') {
      const events = world.useHint();
      if (events & EVENT_HINT) sound.hint();
      announce(world.state.message);
    } else if (button === 'mute') {
      const muted = sound.toggleMute();
      world.state.message = muted ? 'Suara dimatikan.' : 'Suara dinyalakan.';
    } else if (button === 'pause') {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Jeda.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Lanjut.');
      }
    } else if (button === 'restart') {
      world.retryLevel();
      screen = SCREEN_PLAY;
      announce(`Mengulang Level ${world.state.levelIndex + 1}.`);
    }
  }

  // Actions are taken once per frame and handed to both handlers: the
  // screen handler owns confirm on menus, the cursor handler on play.
  function handleActions(actions) {
    handleButtons();
    if (actions & ACTION_MUTE) {
      const muted = sound.toggleMute();
      world.state.message = muted ? 'Suara dimatikan.' : 'Suara dinyalakan.';
    }
    if (actions & ACTION_HINT && screen === SCREEN_PLAY) {
      const events = world.useHint();
      if (events & EVENT_HINT) sound.hint();
      announce(world.state.message);
    }
    if (actions & ACTION_RESTART && screen === SCREEN_PLAY) {
      world.retryLevel();
      announce(`Mengulang Level ${world.state.levelIndex + 1}.`);
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Jeda.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Lanjut.');
      }
    }
    if (actions & ACTION_CONFIRM) {
      sound.unlock();
      if (screen === SCREEN_TITLE) startGame();
      else if (screen === SCREEN_LEVEL_CLEAR) {
        if (world.state.levelIndex + 1 >= 3) finishGame();
        else {
          world.nextLevel();
          screen = SCREEN_PLAY;
          announce(world.state.message);
        }
      } else if (screen === SCREEN_WIN) startGame();
      else if (screen === SCREEN_TIME_UP) {
        world.retryLevel();
        screen = SCREEN_PLAY;
        announce(world.state.message);
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Lanjut.');
      }
    }
  }

  function handleClicks() {
    const click = input.takeClick();
    if (!click || screen !== SCREEN_PLAY) return;
    sound.unlock();
    const events = world.clickAt(click.x, click.y);
    if (events & EVENT_FIND) sound.find(world.state.combo);
    else if (events & EVENT_WRONG) sound.wrong();
    if (events & EVENT_LEVEL_CLEAR) endLevel();
    announce(world.state.message);
  }

  // Keyboard confirm on the play screen: pick the difference under the
  // crosshair. `confirm` arrives with the frame's actions, once.
  function handleCursor(dt, confirm) {
    if (screen !== SCREEN_PLAY) return;
    const delta = input.cursorDelta(dt);
    const c = world.state.cursor;
    c.x = Math.min(PANEL_W - 8, Math.max(8, c.x + delta.dx));
    c.y = Math.min(PANEL_H - 8, Math.max(8, c.y + delta.dy));
    if (confirm) {
      const events = world.clickAt(c.x, c.y);
      if (events & EVENT_FIND) sound.find(world.state.combo);
      else if (events & EVENT_WRONG) sound.wrong();
      if (events & EVENT_LEVEL_CLEAR) endLevel();
      announce(world.state.message);
    }
  }

  function step(dt) {
    if (screen === SCREEN_TITLE) {
      world.step(dt);
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    const events = world.step(dt);
    if (events & EVENT_TIME_UP) {
      sound.timeUp();
      screen = SCREEN_TIME_UP;
      announce(world.state.message);
    }
    const second = Math.ceil(world.state.timeLeft);
    if (world.state.timeLeft <= 10.5 && world.state.timeLeft > 0 && second !== lastTickSecond) {
      lastTickSecond = second;
      sound.tick();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const actions = input.takeActions();
    handleActions(actions);
    handleClicks();
    world.setMouse(input.pointerPanel());
    const confirm = (actions & ACTION_CONFIRM) !== 0 && screen === SCREEN_PLAY;
    handleCursor(dt, confirm);
    accumulator += dt;
    while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
      step(STEP);
      accumulator -= STEP;
    }
    if (screen !== SCREEN_TITLE && screen !== SCREEN_PLAY) accumulator = 0;
    renderer.draw(world.state, best, sound.isMuted());
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Jeda.');
    }
  });

  announce('Lentera Senja, cari perbedaan. Tekan Spasi atau klik untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
