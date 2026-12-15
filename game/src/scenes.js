// The three scenes, drawn procedurally on canvas — no image assets.
// paintScene(ctx, levelIndex, variant, time, ox, oy) paints one panel.
// `variant` is a Set of difference ids that the RIGHT panel shows; the left
// panel always paints with an empty set, so the two pictures are identical
// except for exactly the differences of the level.
import { PANEL_H, PANEL_W, levelByIndex } from './config.js';
import { createRandom } from './random.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function duskSky(ctx, ox, oy, top, mid, low) {
  const g = ctx.createLinearGradient(0, oy, 0, oy + PANEL_H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(ox, oy, PANEL_W, PANEL_H);
}

function stars(ctx, rng, ox, oy, count, top) {
  ctx.fillStyle = '#fff8d6';
  for (let i = 0; i < count; i += 1) {
    const x = ox + rng.range(8, PANEL_W - 8);
    const y = oy + rng.range(6, top);
    const r = rng.range(0.8, 2.1);
    ctx.globalAlpha = rng.range(0.35, 1);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, ox, oy, x, y, r, crescent) {
  ctx.fillStyle = '#fdf3c0';
  ctx.beginPath();
  ctx.arc(ox + x, oy + y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2df8e';
  ctx.beginPath();
  ctx.arc(ox + x - r * 0.3, oy + y - r * 0.2, r * 0.16, 0, Math.PI * 2);
  ctx.arc(ox + x + r * 0.35, oy + y + r * 0.3, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
  if (crescent) {
    ctx.fillStyle = '#2b2350';
    ctx.beginPath();
    ctx.arc(ox + x + r * 0.55, oy + y - r * 0.15, r * 0.92, 0, Math.PI * 2);
    ctx.fill();
  }
}

function lantern(ctx, ox, oy, x, y, r, color, lit) {
  if (lit) {
    const glow = ctx.createRadialGradient(ox + x, oy + y, r * 0.2, ox + x, oy + y, r * 2.4);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ox + x, oy + y, r * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ox + x, oy + y - r - 14);
  ctx.lineTo(ox + x, oy + y - r);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(ox + x, oy + y, r, r * 1.15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 180, 0.85)';
  ctx.fillRect(ox + x - r * 0.45, oy + y - r * 0.7, r * 0.9, r * 1.4);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(ox + x - r * 0.35, oy + y - r * 1.3, r * 0.7, r * 0.22);
  ctx.fillRect(ox + x - r * 0.35, oy + y + r * 1.08, r * 0.7, r * 0.22);
}

function bird(ctx, ox, oy, x, y, s) {
  ctx.strokeStyle = '#241d33';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ox + x - s, oy + y);
  ctx.quadraticCurveTo(ox + x - s * 0.4, oy + y - s * 0.8, ox + x, oy + y);
  ctx.quadraticCurveTo(ox + x + s * 0.4, oy + y - s * 0.8, ox + x + s, oy + y);
  ctx.stroke();
}

function cat(ctx, ox, oy, x, y, s, tailUp) {
  ctx.fillStyle = '#2e2a33';
  ctx.beginPath();
  ctx.ellipse(ox + x, oy + y, s * 1.15, s * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ox + x + s * 0.85, oy + y - s * 0.75, s * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ox + x + s * 0.5, oy + y - s * 1.15);
  ctx.lineTo(ox + x + s * 0.62, oy + y - s * 1.6);
  ctx.lineTo(ox + x + s * 0.85, oy + y - s * 1.2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ox + x + s * 1.05, oy + y - s * 1.15);
  ctx.lineTo(ox + x + s * 1.2, oy + y - s * 1.55);
  ctx.lineTo(ox + x + s * 1.32, oy + y - s * 1.12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2e2a33';
  ctx.lineWidth = s * 0.28;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ox + x - s * 1.05, oy + y + s * 0.3);
  if (tailUp) ctx.quadraticCurveTo(ox + x - s * 1.7, oy + y + s * 0.1, ox + x - s * 1.5, oy + y - s * 1.1);
  else ctx.quadraticCurveTo(ox + x - s * 1.8, oy + y + s * 0.75, ox + x - s * 2.3, oy + y + s * 0.6);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(ox + x + s * 1.02, oy + y - s * 0.82, s * 0.09, 0, Math.PI * 2);
  ctx.fill();
}

function flower(ctx, ox, oy, x, y, color) {
  ctx.strokeStyle = '#2f6b2f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ox + x, oy + y);
  ctx.lineTo(ox + x, oy + y + 12);
  ctx.stroke();
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(ox + x + Math.cos(a) * 6, oy + y + Math.sin(a) * 6, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffdf5e';
  ctx.beginPath();
  ctx.arc(ox + x, oy + y, 4, 0, Math.PI * 2);
  ctx.fill();
}

function fireflies(ctx, rng, ox, oy, time, count) {
  for (let i = 0; i < count; i += 1) {
    const bx = ox + rng.range(20, PANEL_W - 20);
    const by = oy + rng.range(120, PANEL_H - 40);
    const drift = Math.sin(time * 0.7 + i * 1.7) * 8;
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.3 + i * 2.1));
    ctx.fillStyle = `rgba(255, 230, 120, ${glow.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(bx + drift, by + Math.cos(time * 0.5 + i) * 5, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function cloud(ctx, ox, oy, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(ox + x, oy + y, s, s * 0.42, 0, 0, Math.PI * 2);
  ctx.ellipse(ox + x - s * 0.55, oy + y + s * 0.1, s * 0.6, s * 0.32, 0, 0, Math.PI * 2);
  ctx.ellipse(ox + x + s * 0.55, oy + y + s * 0.08, s * 0.62, s * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---- Level 1: Taman Lentera ----
function paintGarden(ctx, variant, time, ox, oy) {
  const rng = createRandom(101);
  duskSky(ctx, ox, oy, '#1d1840', '#5a3a6e', '#c96f3f');
  stars(ctx, rng, ox, oy, 46, 190);
  moon(ctx, ox, oy, 472, 68, 30, variant.has('moon'));
  // Distant hills
  ctx.fillStyle = '#3c2a55';
  ctx.beginPath();
  ctx.moveTo(ox, oy + 330);
  ctx.quadraticCurveTo(ox + 180, oy + 270, ox + 360, oy + 330);
  ctx.quadraticCurveTo(ox + 470, oy + 300, ox + PANEL_W, oy + 335);
  ctx.lineTo(ox + PANEL_W, oy + PANEL_H);
  ctx.lineTo(ox, oy + PANEL_H);
  ctx.closePath();
  ctx.fill();
  // Big tree, left
  ctx.fillStyle = '#2a1f2e';
  ctx.fillRect(ox + 58, oy + 130, 16, 220);
  ctx.beginPath();
  ctx.arc(ox + 66, oy + 128, 74, 0, Math.PI * 2);
  ctx.arc(ox + 118, oy + 160, 52, 0, Math.PI * 2);
  ctx.arc(ox + 18, oy + 168, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c40';
  ctx.beginPath();
  ctx.arc(ox + 90, oy + 118, 34, 0, Math.PI * 2);
  ctx.arc(ox + 40, oy + 140, 26, 0, Math.PI * 2);
  ctx.fill();
  // Hanging lanterns from the tree
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ox + 66, oy + 128);
  ctx.lineTo(ox + 150, oy + 128);
  ctx.stroke();
  lantern(ctx, ox, oy, 105, 168, 15, '#e2483d', true);
  lantern(ctx, ox, oy, 150, 150, 17, variant.has('lantern-color') ? '#2f8fa8' : '#e2483d', true);
  lantern(ctx, ox, oy, 196, 166, 14, '#e2483d', true);
  // Birds
  bird(ctx, ox, oy, 250, 84, 12);
  bird(ctx, ox, oy, 330, 64, 10);
  if (variant.has('bird-extra')) bird(ctx, ox, oy, 302, 88, 11);
  // Ground
  ctx.fillStyle = '#2c4630';
  ctx.fillRect(ox, oy + 350, PANEL_W, PANEL_H - 350);
  ctx.fillStyle = '#35573a';
  ctx.beginPath();
  ctx.ellipse(ox + 280, oy + 380, 300, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stepping stones
  const stones = [[210, 392], [252, 428], [296, 392], [340, 428]];
  ctx.fillStyle = '#8d8578';
  stones.forEach(([sx, sy], i) => {
    if (i === 1 && !variant.has('stone-extra')) return;
    ctx.beginPath();
    ctx.ellipse(ox + sx, oy + sy, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  // Pond, bottom right
  ctx.fillStyle = '#274b63';
  ctx.beginPath();
  ctx.ellipse(ox + 452, oy + 458, 96, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(190, 225, 255, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(ox + 452, oy + 458, 70, 30, 0, 0.2, Math.PI * 1.1);
  ctx.stroke();
  if (variant.has('fish')) {
    ctx.fillStyle = '#ff8c42';
    ctx.beginPath();
    ctx.ellipse(ox + 468, oy + 458, 16, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ox + 482, oy + 458);
    ctx.lineTo(ox + 494, oy + 450);
    ctx.lineTo(ox + 494, oy + 466);
    ctx.closePath();
    ctx.fill();
  }
  // Cat on a stone
  ctx.fillStyle = '#6f6a72';
  ctx.beginPath();
  ctx.ellipse(ox + 400, oy + 412, 34, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  cat(ctx, ox, oy, 398, 392, 15, !variant.has('cat-tail'));
  // Flowers along the bottom
  const flowerSpots = [[40, 468], [92, 468], [150, 478], [330, 478], [380, 470], [520, 472]];
  flowerSpots.forEach(([fx, fy], i) => {
    if (i === 1 && variant.has('flower-missing')) return;
    flower(ctx, ox, oy, fx, fy, i % 2 ? '#ff8fb0' : '#ff5e7a');
  });
  // Grass tufts
  ctx.strokeStyle = '#4c7a45';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i += 1) {
    const gx = ox + rng.range(10, PANEL_W - 10);
    const gy = oy + rng.range(380, 500);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 4, gy - 10);
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 4, gy - 9);
    ctx.stroke();
  }
  fireflies(ctx, rng, ox, oy, time, 9);
}

// ---- Level 2: Kolam Koi ----
function paintPond(ctx, variant, time, ox, oy) {
  const rng = createRandom(202);
  duskSky(ctx, ox, oy, '#16283f', '#3d5a78', '#e08a4e');
  stars(ctx, rng, ox, oy, 34, 150);
  cloud(ctx, ox, oy, 430, 66, 42, 'rgba(255, 220, 180, 0.75)');
  if (variant.has('cloud')) cloud(ctx, ox, oy, 122, 78, 36, 'rgba(255, 220, 180, 0.75)');
  // Willow tree, left
  ctx.fillStyle = '#2c2417';
  ctx.fillRect(ox + 52, oy + 96, 18, 150);
  ctx.strokeStyle = '#4a7a3a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i += 1) {
    const bx = ox + 30 + i * 14;
    ctx.beginPath();
    ctx.moveTo(bx, oy + 110 + (i % 2) * 8);
    ctx.quadraticCurveTo(bx + 6, oy + 190, bx - 2, oy + 236);
    ctx.stroke();
  }
  ctx.fillStyle = '#557a35';
  ctx.beginPath();
  ctx.arc(ox + 66, oy + 108, 58, 0, Math.PI * 2);
  ctx.arc(ox + 116, oy + 132, 40, 0, Math.PI * 2);
  ctx.fill();
  // Pond fills the lower half
  ctx.fillStyle = '#2a5d74';
  ctx.fillRect(ox, oy + 300, PANEL_W, PANEL_H - 300);
  ctx.fillStyle = '#33708c';
  ctx.beginPath();
  ctx.ellipse(ox + 280, oy + 330, 300, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lily pads and flowers
  function lily(x, y, s, flowerColor) {
    ctx.fillStyle = '#3f8f4f';
    ctx.beginPath();
    ctx.arc(ox + x, oy + y, s, 0.4, Math.PI * 2 - 0.4);
    ctx.lineTo(ox + x, oy + y);
    ctx.closePath();
    ctx.fill();
    if (flowerColor) {
      ctx.fillStyle = flowerColor;
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(ox + x + Math.cos(a) * 7, oy + y + Math.sin(a) * 7, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffe27a';
      ctx.beginPath();
      ctx.arc(ox + x, oy + y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  lily(122, 378, 26, variant.has('lily-color') ? '#f5f0ff' : '#ff8fb0');
  lily(210, 440, 22, null);
  lily(420, 452, 24, null);
  lily(500, 400, 20, '#ff8fb0');
  // Koi
  function koi(x, y, angle, color) {
    ctx.save();
    ctx.translate(ox + x, oy + y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(-32, -8);
    ctx.lineTo(-32, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(8, -3, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  koi(180, 400, 0.25, '#ff7a3d');
  koi(360, 470, -0.4, '#f5f0e6');
  if (variant.has('koi-count')) koi(300, 418, 0.9, '#ff5e5e');
  if (variant.has('ripple')) {
    ctx.strokeStyle = 'rgba(200, 235, 255, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(ox + 182, oy + 458, 26, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(ox + 182, oy + 458, 14, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Wooden bridge across the middle
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(ox + 180, oy + 300);
  ctx.quadraticCurveTo(ox + 280, oy + 210, ox + 380, oy + 300);
  ctx.lineTo(ox + 380, oy + 318);
  ctx.quadraticCurveTo(ox + 280, oy + 232, ox + 180, oy + 318);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6540';
  // Planks follow the bridge arch exactly: the deck is the quadratic from
  // (180, 300) via control (280, 210) to (380, 300), so each plank sits on
  // the curve and turns with its tangent.
  for (let i = 0; i < 7; i += 1) {
    if (i === 3 && variant.has('plank')) continue;
    const t = 0.08 + (i / 6) * 0.84;
    const mt = 1 - t;
    const px = mt * mt * 180 + 2 * mt * t * 280 + t * t * 380;
    const py = mt * mt * 300 + 2 * mt * t * 210 + t * t * 300;
    const dx = 2 * mt * (280 - 180) + 2 * t * (380 - 280);
    const dy = 2 * mt * (210 - 300) + 2 * t * (300 - 210);
    ctx.save();
    ctx.translate(ox + px, oy + py);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.fillStyle = i % 2 ? '#966f45' : '#8a6540';
    ctx.fillRect(-13, -4.5, 26, 9);
    ctx.restore();
  }
  // Lantern light reflected on the pond, under the bridge.
  ctx.fillStyle = 'rgba(255, 200, 110, 0.20)';
  ctx.fillRect(ox + 408, oy + 332, 44, 4);
  ctx.fillRect(ox + 414, oy + 344, 32, 4);
  ctx.fillRect(ox + 420, oy + 356, 20, 3);
  // Lantern on the bridge post
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(ox + 424, oy + 176, 6, 40);
  lantern(ctx, ox, oy, 432, 208, 15, '#e2483d', !variant.has('lantern-lit'));
  // Frog on a rock
  ctx.fillStyle = '#7a7d84';
  ctx.beginPath();
  ctx.ellipse(ox + 498, oy + 336, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  if (variant.has('frog')) {
    ctx.fillStyle = '#58a34c';
    ctx.beginPath();
    ctx.arc(ox + 498, oy + 318, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ox + 490, oy + 306, 6, 0, Math.PI * 2);
    ctx.arc(ox + 506, oy + 306, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d2418';
    ctx.beginPath();
    ctx.arc(ox + 490, oy + 305, 2.4, 0, Math.PI * 2);
    ctx.arc(ox + 506, oy + 305, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Dragonfly
  if (variant.has('dragonfly')) {
    const dx = ox + 422 + Math.sin(time) * 4;
    const dy = oy + 178 + Math.cos(time * 1.4) * 3;
    ctx.strokeStyle = 'rgba(220, 240, 255, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(dx - 8, dy - 5, 10, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(dx + 8, dy - 5, 10, 4, 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#2f6b8f';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(dx, dy - 10);
    ctx.lineTo(dx, dy + 12);
    ctx.stroke();
  }
  fireflies(ctx, rng, ox, oy, time, 6);
}

// ---- Level 3: Pasar Malam ----
function paintMarket(ctx, variant, time, ox, oy) {
  const rng = createRandom(303);
  duskSky(ctx, ox, oy, '#241a3e', '#6e3a5e', '#d97b3f');
  stars(ctx, rng, ox, oy, 30, 130);
  // String lights across the top
  ctx.strokeStyle = '#1c1426';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ox, oy + 30);
  ctx.quadraticCurveTo(ox + 280, oy + 84, ox + PANEL_W, oy + 30);
  ctx.stroke();
  for (let i = 0; i < 9; i += 1) {
    const t = i / 8;
    const lx = t * PANEL_W;
    const ly = 30 + Math.sin(t * Math.PI) * 44;
    const colors = ['#ffd76a', '#ff8fb0', '#7ad0ff', '#9dff8a'];
    const lit = !(i === 4 && variant.has('bulb-out'));
    ctx.fillStyle = lit ? colors[i % 4] : '#4a4450';
    ctx.beginPath();
    ctx.arc(ox + lx, oy + ly + 8, 7, 0, Math.PI * 2);
    ctx.fill();
    if (lit) {
      ctx.fillStyle = 'rgba(255, 220, 120, 0.25)';
      ctx.beginPath();
      ctx.arc(ox + lx, oy + ly + 8, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Back buildings with windows
  ctx.fillStyle = '#3a2a52';
  ctx.fillRect(ox + 20, oy + 150, 90, 190);
  ctx.fillRect(ox + 440, oy + 140, 100, 200);
  ctx.fillStyle = variant.has('window-lit') ? '#3a3048' : '#ffe9a8';
  ctx.fillRect(ox + 92 - 62, oy + 218 - 12, 24, 24);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(ox + 478, oy + 178, 24, 24);
  // Stalls
  function stall(x, y, w, color, sign) {
    ctx.fillStyle = '#5a3a26';
    ctx.fillRect(ox + x - w / 2, oy + y, w, 110);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(ox + x - w / 2 - 12, oy + y);
    ctx.lineTo(ox + x - w / 2, oy + y - 42);
    ctx.lineTo(ox + x + w / 2, oy + y - 42);
    ctx.lineTo(ox + x + w / 2 + 12, oy + y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c1c12';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(sign, ox + x, oy + y - 18);
  }
  stall(140, 330, 150, '#c94f5e', 'SATE');
  stall(310, 330, 160, '#3f8f6b', 'ES TEH');
  stall(470, 330, 140, '#d9a441', 'KUE');
  // Star on the first stall sign
  ctx.fillStyle = variant.has('sign-star') ? '#e2483d' : '#ffd76a';
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 5 : 11;
    const sx = ox + 142 + Math.cos(a) * r;
    const sy = oy + 148 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();
  // Vendor behind the middle stall
  ctx.fillStyle = '#f2c09a';
  ctx.beginPath();
  ctx.arc(ox + 302, oy + 238, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a8f';
  ctx.beginPath();
  ctx.moveTo(ox + 272, oy + 300);
  ctx.quadraticCurveTo(ox + 302, oy + 252, ox + 332, oy + 300);
  ctx.lineTo(ox + 332, oy + 330);
  ctx.lineTo(ox + 272, oy + 330);
  ctx.closePath();
  ctx.fill();
  if (!variant.has('vendor-hat')) {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(ox + 278, oy + 226);
    ctx.quadraticCurveTo(ox + 302, oy + 196, ox + 326, oy + 226);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b9832f';
    ctx.fillRect(ox + 274, oy + 224, 56, 5);
  }
  ctx.fillStyle = '#1d2418';
  ctx.beginPath();
  ctx.arc(ox + 295, oy + 236, 2.4, 0, Math.PI * 2);
  ctx.arc(ox + 309, oy + 236, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Balloons
  function balloon(x, y, color) {
    ctx.strokeStyle = '#2c1c12';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ox + x, oy + y + 16);
    ctx.quadraticCurveTo(ox + x + 8, oy + y + 40, ox + x, oy + y + 56);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(ox + x, oy + y, 13, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(ox + x - 4, oy + y - 6, 4, 6, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  balloon(440, 108, '#ff5e7a');
  balloon(470, 140, '#7ad0ff');
  if (variant.has('balloon')) balloon(482, 118, '#9dff8a');
  // Flag on the right stall
  ctx.strokeStyle = '#2c1c12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ox + 502, oy + 190);
  ctx.lineTo(ox + 502, oy + 250);
  ctx.stroke();
  ctx.fillStyle = variant.has('flag') ? '#8f5fd9' : '#2f8fa8';
  ctx.beginPath();
  ctx.moveTo(ox + 502, oy + 190);
  ctx.lineTo(ox + 528, oy + 198);
  ctx.lineTo(ox + 502, oy + 208);
  ctx.closePath();
  ctx.fill();
  // Fruit basket on the right stall
  ctx.fillStyle = '#8a6540';
  ctx.beginPath();
  ctx.moveTo(ox + 396, oy + 352);
  ctx.lineTo(ox + 448, oy + 352);
  ctx.lineTo(ox + 440, oy + 376);
  ctx.lineTo(ox + 404, oy + 376);
  ctx.closePath();
  ctx.fill();
  const fruitColor = variant.has('fruit') ? '#ff8c42' : '#e2483d';
  ctx.fillStyle = fruitColor;
  [[408, 344], [422, 338], [436, 344]].forEach(([fx, fy]) => {
    ctx.beginPath();
    ctx.arc(ox + fx, oy + fy, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  // Cat on the left stall
  if (variant.has('stall-cat')) cat(ctx, ox, oy, 202, 322, 13, true);
  // Ground and puddle with star reflection
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(ox, oy + 440, PANEL_W, PANEL_H - 440);
  ctx.fillStyle = '#2c4a5e';
  ctx.beginPath();
  ctx.ellipse(ox + 252, oy + 462, 56, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  if (variant.has('puddle-star')) {
    ctx.fillStyle = 'rgba(255, 230, 140, 0.9)';
    ctx.beginPath();
    ctx.arc(ox + 252, oy + 458, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ox + 240, oy + 464, 2.4, 0, Math.PI * 2);
    ctx.arc(ox + 264, oy + 464, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  fireflies(ctx, rng, ox, oy, time, 5);
}

const PAINTERS = [paintGarden, paintPond, paintMarket];

export function paintScene(ctx, levelIndex, variant, time, ox, oy) {
  ctx.save();
  ctx.beginPath();
  roundRect(ctx, ox, oy, PANEL_W, PANEL_H, 14);
  ctx.clip();
  PAINTERS[levelIndex % PAINTERS.length](ctx, variant, time, ox, oy);
  ctx.restore();
}

export function sceneName(levelIndex) {
  return levelByIndex(levelIndex).name;
}
