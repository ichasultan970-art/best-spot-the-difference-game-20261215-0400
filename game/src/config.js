// Lentera Senja — Cari Perbedaan. Constants and level definitions.
// Canvas 1280x800. Two panels 560x520 side by side; every difference has a
// hotspot in panel-local coordinates, shared by both panels.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;
export const PANEL_W = 560;
export const PANEL_H = 520;
export const PANEL_Y = 100;
export const PANEL_LEFT_X = 40;
export const PANEL_RIGHT_X = 680;
export const HEADER_H = 88;
export const FOOTER_Y = 640;
export const STEP = 1 / 60;
export const BEST_KEY = 'lentera-senja-best';

// A hotspot: id, panel-local x/y, click radius. The scene painter uses the
// same ids to decide which visual change the right panel shows.
export const LEVELS = [
  {
    name: 'Taman Lentera',
    subtitle: 'Taman senja diterangi lampion',
    timeLimit: 180,
    seed: 101,
    diffs: [
      { id: 'lantern-color', x: 150, y: 150, r: 30, label: 'Warna lampion tengah' },
      { id: 'moon', x: 472, y: 68, r: 32, label: 'Bentuk bulan' },
      { id: 'cat-tail', x: 398, y: 398, r: 30, label: 'Ekor kucing' },
      { id: 'flower-missing', x: 92, y: 468, r: 24, label: 'Bunga merah muda' },
      { id: 'bird-extra', x: 302, y: 88, r: 22, label: 'Burung di langit' },
      { id: 'fish', x: 468, y: 458, r: 26, label: 'Ikan di kolam' },
      { id: 'stone-extra', x: 252, y: 428, r: 24, label: 'Batu pijakan' },
    ],
  },
  {
    name: 'Kolam Koi',
    subtitle: 'Jembatan kayu di atas kolam koi',
    timeLimit: 150,
    seed: 202,
    diffs: [
      { id: 'koi-count', x: 300, y: 418, r: 28, label: 'Ikan koi ketiga' },
      { id: 'lily-color', x: 122, y: 378, r: 26, label: 'Warna bunga teratai' },
      { id: 'plank', x: 282, y: 248, r: 26, label: 'Papan jembatan' },
      { id: 'dragonfly', x: 422, y: 178, r: 22, label: 'Capung' },
      { id: 'ripple', x: 182, y: 458, r: 24, label: 'Riak air' },
      { id: 'lantern-lit', x: 432, y: 208, r: 26, label: 'Lampion menyala' },
      { id: 'frog', x: 498, y: 328, r: 24, label: 'Katak di batu' },
      { id: 'cloud', x: 122, y: 78, r: 28, label: 'Awan tambahan' },
    ],
  },
  {
    name: 'Pasar Malam',
    subtitle: 'Kios-kios ramai di bawah lampu gantung',
    timeLimit: 120,
    seed: 303,
    diffs: [
      { id: 'sign-star', x: 142, y: 148, r: 26, label: 'Bintang papan nama' },
      { id: 'balloon', x: 482, y: 118, r: 26, label: 'Balon tambahan' },
      { id: 'vendor-hat', x: 302, y: 208, r: 28, label: 'Topi penjual' },
      { id: 'bulb-out', x: 362, y: 58, r: 20, label: 'Lampu gantung padam' },
      { id: 'stall-cat', x: 202, y: 328, r: 26, label: 'Kucing di kios' },
      { id: 'fruit', x: 422, y: 358, r: 24, label: 'Buah di keranjang' },
      { id: 'window-lit', x: 92, y: 218, r: 26, label: 'Jendela menyala' },
      { id: 'flag', x: 502, y: 228, r: 22, label: 'Warna bendera' },
      { id: 'puddle-star', x: 252, y: 458, r: 22, label: 'Pantulan bintang' },
    ],
  },
];

export const POINTS_FIND = 100;
export const POINTS_HINT_COST = 25;
export const POINTS_WRONG = 5;
export const HINTS_PER_LEVEL = 3;
export const COMBO_STEP = 10;
export const TIME_BONUS_PER_SECOND = 5;
// How long a "+100" popup floats above a fresh find, in seconds.
export const POPUP_AGE = 1.0;

export function levelByIndex(index) {
  return LEVELS[index % LEVELS.length];
}

export function totalDiffs() {
  return LEVELS.reduce((sum, level) => sum + level.diffs.length, 0);
}
