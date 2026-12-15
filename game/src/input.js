// Mouse and keyboard input. Mouse clicks map to panel-local coordinates on
// either panel; the arrow keys move a shared crosshair (drawn on both
// panels) and Enter/Space confirms at the crosshair. H hint, M mute,
// P pause, R restart level.
import {
  CANVAS_H,
  CANVAS_W,
  PANEL_H,
  PANEL_LEFT_X,
  PANEL_RIGHT_X,
  PANEL_W,
  PANEL_Y,
} from './config.js';
import { buttonAt } from './render.js';

export const ACTION_CONFIRM = 1;
export const ACTION_HINT = 2;
export const ACTION_MUTE = 4;
export const ACTION_PAUSE = 8;
export const ACTION_RESTART = 16;

const CURSOR_SPEED = 420;

export function createInput(canvas) {
  let actions = 0;
  let click = null;
  let button = null;
  let pointer = { x: 0, y: 0 };
  const keys = new Set();

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  }

  function panelAt(x, y) {
    if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
    if (x >= PANEL_LEFT_X && x <= PANEL_LEFT_X + PANEL_W) {
      return { x: x - PANEL_LEFT_X, y: y - PANEL_Y, panel: 'left' };
    }
    if (x >= PANEL_RIGHT_X && x <= PANEL_RIGHT_X + PANEL_W) {
      return { x: x - PANEL_RIGHT_X, y: y - PANEL_Y, panel: 'right' };
    }
    return null;
  }

  canvas.addEventListener('pointerdown', (event) => {
    const p = toCanvas(event);
    pointer = p;
    const b = buttonAt(p.x, p.y);
    if (b) {
      button = b;
      return;
    }
    const hit = panelAt(p.x, p.y);
    if (hit) click = hit;
    else actions |= ACTION_CONFIRM;
  });

  canvas.addEventListener('pointermove', (event) => {
    pointer = toCanvas(event);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'Space' || event.code === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'KeyH') actions |= ACTION_HINT;
    else if (event.code === 'KeyM') actions |= ACTION_MUTE;
    else if (event.code === 'KeyP') actions |= ACTION_PAUSE;
    else if (event.code === 'KeyR') actions |= ACTION_RESTART;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
    takeButton() {
      const taken = button;
      button = null;
      return taken;
    },
    pointer() {
      return pointer;
    },
    // The pointer as panel-local coordinates, or null when it is not over a
    // panel: the renderer draws a hover ring from this.
    pointerPanel() {
      return panelAt(pointer.x, pointer.y);
    },
    // Arrow-key movement for the crosshair, in panel-local pixels per second.
    cursorDelta(dt) {
      let dx = 0;
      let dy = 0;
      if (keys.has('ArrowLeft')) dx -= CURSOR_SPEED * dt;
      if (keys.has('ArrowRight')) dx += CURSOR_SPEED * dt;
      if (keys.has('ArrowUp')) dy -= CURSOR_SPEED * dt;
      if (keys.has('ArrowDown')) dy += CURSOR_SPEED * dt;
      return { dx, dy };
    },
  };
}
