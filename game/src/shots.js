// Deterministic screenshot scenes behind ?shot=start|play|hunt|win.
// Each one sets the world to an exact, hand-picked state and returns the
// screen to draw, so the same query always paints the same frame: the
// screenshots are real renders of the game's own code, staged, not edited.
import { LEVELS } from './config.js';
import {
  SCREEN_LEVEL_CLEAR,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_WIN,
} from './world.js';

function setFound(world, ids) {
  world.state.found = new Set(ids);
  world.state.foundOrder = [...ids];
}

function setClock(world, timeLeft, elapsed) {
  world.state.timeLeft = timeLeft;
  world.state.elapsed = elapsed;
  world.state.time = 6.4;
}

// stageShot(name, world) -> { screen, best }
export function stageShot(name, world) {
  const s = world.state;
  if (name === 'play') {
    world.reset();
    world.startGame();
    setFound(world, ['lantern-color', 'moon', 'cat-tail']);
    s.score = 340;
    s.combo = 3;
    s.bestCombo = 3;
    s.hintsLeft = 2;
    s.popups = [{ x: 398, y: 398, text: '+120', until: 7.0 }];
    s.message = 'Ketemu: Ekor kucing! Sisa 4 perbedaan.';
    setClock(world, 137, 43);
    return { screen: SCREEN_PLAY, best: 1250 };
  }
  if (name === 'hunt') {
    world.reset();
    world.startGame();
    s.levelIndex = 1;
    s.totalScore = 940;
    s.timeLeft = LEVELS[1].timeLimit;
    setFound(world, ['koi-count', 'lily-color', 'plank', 'dragonfly', 'ripple']);
    s.score = 560;
    s.combo = 2;
    s.bestCombo = 4;
    s.hintsLeft = 1;
    s.hintPulse = { id: 'frog', x: 498, y: 328, until: 8.4 };
    s.message = 'Petunjuk: perhatikan sekitar (498, 328)… (-25 poin)';
    setClock(world, 102, 48);
    return { screen: SCREEN_PLAY, best: 1250 };
  }
  if (name === 'win') {
    world.reset();
    world.startGame();
    s.levelIndex = 2;
    s.totalScore = 2140;
    setFound(world, LEVELS[2].diffs.map((d) => d.id));
    s.score = 980;
    s.combo = 4;
    s.bestCombo = 6;
    s.wrongCount = 1;
    s.levelBonus = 240;
    s.timeLeft = 48;
    s.message = 'Semua level selesai!';
    s.screen = SCREEN_WIN;
    setClock(world, 48, 72);
    return { screen: SCREEN_WIN, best: 1250 };
  }
  if (name === 'clear') {
    world.reset();
    world.startGame();
    setFound(world, LEVELS[0].diffs.map((d) => d.id));
    s.score = 940;
    s.levelBonus = 240;
    s.combo = 7;
    s.bestCombo = 7;
    s.timeLeft = 48;
    s.message = 'Ketemu semua! Bonus waktu +240.';
    s.screen = SCREEN_LEVEL_CLEAR;
    setClock(world, 48, 132);
    return { screen: SCREEN_LEVEL_CLEAR, best: 1250 };
  }
  // Default: start — the title screen over level 1, nothing found yet.
  world.reset();
  setClock(world, LEVELS[0].timeLimit, 0);
  return { screen: SCREEN_TITLE, best: 1250 };
}
