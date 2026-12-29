// The postcard painter. paintScene draws one 610x610 panel of a level;
// `changed` is the set of difference ids to apply to this panel (empty for
// the left postcard, every difference for the right one). All randomness is
// consumed while painting the background, before any changeable element, so
// the two panels can only ever differ where a difference says so.

import { createRandom, scatter } from './random.js';

const SIZE = 610;

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function bird(ctx, x, y, scale, color) {
  ctx.beginPath();
  ctx.arc(x - 9 * scale, y, 9 * scale, Math.PI * 1.15, Math.PI * 1.85);
  ctx.arc(x + 9 * scale, y, 9 * scale, Math.PI * 1.15, Math.PI * 1.85);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * scale;
  ctx.stroke();
}

function cloud(ctx, x, y, scale, fill) {
  ellipse(ctx, x, y, 34 * scale, 15 * scale, fill);
  ellipse(ctx, x - 22 * scale, y + 4 * scale, 22 * scale, 11 * scale, fill);
  ellipse(ctx, x + 24 * scale, y + 4 * scale, 24 * scale, 12 * scale, fill);
  ellipse(ctx, x + 2 * scale, y - 9 * scale, 20 * scale, 12 * scale, fill);
}

function star4(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = fill;
  ctx.fill();
}

/* ---------------- Harbor at Dusk ---------------- */

function paintHarbor(ctx, changed) {
  const sky = ctx.createLinearGradient(0, 0, 0, 390);
  sky.addColorStop(0, '#2e4a7a');
  sky.addColorStop(0.55, '#c65f7d');
  sky.addColorStop(1, '#f2a65a');
  rect(ctx, 0, 0, SIZE, 390, sky);
  rect(ctx, 0, 380, SIZE, 230, '#20506e');
  const random = createRandom(41);
  const glints = scatter(random, 46, 8, 400, 594, 190);
  ctx.strokeStyle = 'rgba(255,214,150,0.5)';
  ctx.lineWidth = 2;
  for (const g of glints) {
    ctx.beginPath();
    ctx.moveTo(g.x, g.y);
    ctx.lineTo(g.x + 8 + g.r * 5, g.y);
    ctx.stroke();
  }

  // Sun, low over the water. Difference: two rays go missing on the right.
  const rays = changed.has('sun-rays') ? 6 : 8;
  ctx.strokeStyle = '#ffd97a';
  ctx.lineWidth = 5;
  for (let i = 0; i < rays; i += 1) {
    const a = (i / rays) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(512 + Math.cos(a) * 48, 108 + Math.sin(a) * 48);
    ctx.lineTo(512 + Math.cos(a) * 62, 108 + Math.sin(a) * 62);
    ctx.stroke();
  }
  circle(ctx, 512, 108, 40, '#ffdf8e');
  circle(ctx, 512, 108, 32, '#ffeeb0');

  cloud(ctx, 130, 66, 1.15, 'rgba(255,205,190,0.9)');
  if (!changed.has('small-cloud')) cloud(ctx, 218, 84, 0.62, 'rgba(255,190,180,0.85)');
  cloud(ctx, 330, 52, 0.9, 'rgba(255,205,190,0.75)');

  bird(ctx, 372, 148, 1, '#26324e');
  bird(ctx, 404, 128, 0.8, '#26324e');
  if (changed.has('extra-bird')) bird(ctx, 428, 168, 0.9, '#26324e');

  // Lighthouse on its rock, left.
  ellipse(ctx, 92, 388, 74, 18, '#3d4b57');
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(66, 384);
  ctx.lineTo(76, 208);
  ctx.lineTo(108, 208);
  ctx.lineTo(118, 384);
  ctx.closePath();
  ctx.fill();
  rect(ctx, 74, 244, 36, 18, changed.has('lighthouse-stripe') ? '#3f6fb5' : '#c0392b');
  rect(ctx, 79, 296, 26, 15, '#c0392b');
  if (changed.has('lighthouse-stripe')) rect(ctx, 79, 296, 26, 15, '#3f6fb5');
  rect(ctx, 70, 188, 44, 20, '#37414d');
  circle(ctx, 92, 178, 13, '#ffe98a');
  tri(ctx, 92, 152, 74, 188, 110, 188, '#37414d');
  ctx.fillStyle = 'rgba(255,233,138,0.20)';
  ctx.beginPath();
  ctx.moveTo(105, 172);
  ctx.lineTo(240, 140);
  ctx.lineTo(240, 205);
  ctx.lineTo(105, 186);
  ctx.closePath();
  ctx.fill();

  // The big fishing boat and its sail. Difference: the sail's colour.
  line(ctx, 330, 268, 330, 404, '#5b4232', 6);
  tri(ctx, 336, 276, 336, 392, 402, 392, changed.has('sail-color') ? '#e67e22' : '#f5efe0');
  tri(ctx, 324, 288, 324, 392, 272, 392, '#e8dcc2');
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath();
  ctx.moveTo(252, 404);
  ctx.lineTo(416, 404);
  ctx.lineTo(392, 442);
  ctx.lineTo(276, 442);
  ctx.closePath();
  ctx.fill();
  rect(ctx, 252, 396, 164, 9, '#96603a');
  circle(ctx, 300, 422, 6, '#ffd97a');
  circle(ctx, 336, 422, 6, '#ffd97a');
  circle(ctx, 372, 422, 6, '#ffd97a');

  // Shore houses on the right. Difference: one cabin window goes dark.
  rect(ctx, 486, 452, 88, 66, '#8a5a44');
  tri(ctx, 478, 452, 582, 452, 530, 414, '#5d3a2a');
  rect(ctx, 516, 478, 15, 17, changed.has('cabin-window') ? '#3a3230' : '#ffd968');
  rect(ctx, 544, 478, 15, 17, '#ffd968');
  rect(ctx, 492, 486, 14, 32, '#4a3226');

  // A smaller boat bobbing in front of the houses, nearer the viewer.
  line(ctx, 486, 330, 486, 420, '#5b4232', 4);
  tri(ctx, 490, 338, 490, 408, 532, 408, '#bcd8ea');
  ctx.fillStyle = '#31556e';
  ctx.beginPath();
  ctx.moveTo(448, 420);
  ctx.lineTo(540, 420);
  ctx.lineTo(524, 446);
  ctx.lineTo(464, 446);
  ctx.closePath();
  ctx.fill();

  // The pier along the bottom and its lamp. Difference: the lamp is out.
  rect(ctx, 0, 512, SIZE, 14, '#6b4a30');
  for (let x = 16; x < SIZE; x += 52) rect(ctx, x, 526, 10, 58, '#54382a');
  line(ctx, 574, 500, 574, 436, '#2f2a26', 5);
  if (!changed.has('pier-lamp')) {
    circle(ctx, 574, 428, 17, 'rgba(255,220,120,0.35)');
    circle(ctx, 574, 428, 7, '#ffe27a');
  } else {
    circle(ctx, 574, 428, 7, '#4a4640');
  }

  // Difference: a fish leaps on the left postcard only.
  if (!changed.has('jumping-fish')) {
    ctx.beginPath();
    ctx.arc(238, 532, 17, Math.PI * 1.05, Math.PI * 1.75);
    ctx.strokeStyle = '#a8d4ea';
    ctx.lineWidth = 3;
    ctx.stroke();
    ellipse(ctx, 238, 516, 16, 8, '#e8875b', -0.5);
    tri(ctx, 222, 512, 208, 502, 216, 522, '#e8875b');
    circle(ctx, 246, 513, 2.4, '#26324e');
  }
  ctx.strokeStyle = 'rgba(220,240,250,0.55)';
  ctx.lineWidth = 2;
  for (const y of [548, 572, 596]) {
    ctx.beginPath();
    ctx.moveTo(30, y);
    ctx.bezierCurveTo(180, y - 8, 300, y + 8, 470, y);
    ctx.bezierCurveTo(520, y - 4, 560, y + 3, 596, y);
    ctx.stroke();
  }
}

/* ---------------- Wizard's Library ---------------- */

const BOOK_COLORS = ['#b5524a', '#4a7ab5', '#58a05c', '#d9a441', '#7a5fb0', '#c97b9a', '#4aa3a2', '#a05c3f'];

function bookRow(ctx, random, x, y, count, gapIndex) {
  let bx = x;
  for (let i = 0; i < count; i += 1) {
    const w = 17 + random() * 9;
    const h = 52 + random() * 16;
    if (i !== gapIndex) {
      rect(ctx, bx, y - h, w, h, BOOK_COLORS[Math.floor(random() * BOOK_COLORS.length)]);
      rect(ctx, bx + 3, y - h + 7, w - 6, 3, 'rgba(255,255,255,0.35)');
    } else {
      // A gap consumes exactly the colour call a drawn book would, so the
      // books after it keep the same widths and colours on both panels.
      random();
    }
    bx += w + 4;
  }
}

function paintLibrary(ctx, changed) {
  rect(ctx, 0, 0, SIZE, SIZE, '#2c2438');
  const random = createRandom(97);
  const motes = scatter(random, 34, 10, 10, 590, 470);
  for (const m of motes) circle(ctx, m.x, m.y, 1.4, 'rgba(255,230,170,0.35)');
  rect(ctx, 0, 500, SIZE, 110, '#4a3428');
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 40; x < SIZE; x += 84) line(ctx, x, 500, x - 26, 610, 'rgba(0,0,0,0.25)', 2);

  // Window with the moon. Difference: full moon becomes a crescent.
  rect(ctx, 38, 44, 118, 138, '#171f38');
  rect(ctx, 38, 44, 118, 138, 'rgba(0,0,0,0)');
  ctx.strokeStyle = '#6e5136';
  ctx.lineWidth = 7;
  ctx.strokeRect(38, 44, 118, 138);
  line(ctx, 97, 46, 97, 180, '#6e5136', 5);
  line(ctx, 40, 112, 154, 112, '#6e5136', 5);
  circle(ctx, 96, 110, 25, '#e9e4cf');
  if (changed.has('moon-shape')) circle(ctx, 108, 102, 21, '#171f38');
  star4(ctx, 62, 74, 6, '#cfd8ff');
  star4(ctx, 132, 150, 5, '#cfd8ff');

  // The great bookshelf.
  rect(ctx, 182, 96, 258, 348, '#5d4128');
  rect(ctx, 192, 106, 238, 328, '#3d2b1a');
  const shelfRandom = createRandom(7);
  bookRow(ctx, shelfRandom, 200, 218, 10, changed.has('missing-book') ? 2 : -1);
  rect(ctx, 192, 218, 238, 10, '#6e5136');
  bookRow(ctx, shelfRandom, 200, 316, 10, -1);
  rect(ctx, 192, 316, 238, 10, '#6e5136');
  bookRow(ctx, shelfRandom, 200, 414, 10, -1);
  rect(ctx, 192, 414, 238, 10, '#6e5136');
  // The missing-book target sits in the top row, third book (gapIndex 2 above).

  // The owl on its perch above the shelf. Difference: its eyes close.
  line(ctx, 452, 108, 580, 108, '#6e5136', 7);
  ellipse(ctx, 516, 142, 27, 32, '#8a6a48');
  circle(ctx, 516, 112, 21, '#9a7a54');
  ellipse(ctx, 516, 148, 15, 19, '#d9c39a');
  if (changed.has('owl-eyes')) {
    line(ctx, 507, 110, 515, 110, '#2c2118', 2.6);
    line(ctx, 518, 110, 526, 110, '#2c2118', 2.6);
  } else {
    circle(ctx, 509, 110, 4.6, '#241a10');
    circle(ctx, 524, 110, 4.6, '#241a10');
  }
  tri(ctx, 511, 118, 522, 118, 516, 126, '#e0a83c');

  // Candle on the reading desk. Difference: the flame is out.
  rect(ctx, 268, 356, 132, 12, '#6e5136');
  rect(ctx, 282, 368, 10, 66, '#54382a');
  rect(ctx, 376, 368, 10, 66, '#54382a');
  rect(ctx, 322, 330, 16, 28, '#e8e0cc');
  if (!changed.has('candle-flame')) {
    ellipse(ctx, 330, 316, 6, 11, '#ffb347');
    ellipse(ctx, 330, 320, 3, 6, '#ffe98a');
    circle(ctx, 330, 314, 20, 'rgba(255,190,90,0.18)');
  } else {
    ctx.beginPath();
    ctx.arc(330, 318, 5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.strokeStyle = '#9a958c';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // An open book beside the candle.
  ctx.fillStyle = '#efe6cf';
  ctx.beginPath();
  ctx.moveTo(356, 344);
  ctx.quadraticCurveTo(374, 336, 392, 344);
  ctx.lineTo(392, 358);
  ctx.quadraticCurveTo(374, 350, 356, 358);
  ctx.closePath();
  ctx.fill();

  // Potion bottles on the side table. Difference: the big brew changes colour.
  rect(ctx, 52, 436, 156, 12, '#6e5136');
  rect(ctx, 66, 448, 10, 52, '#54382a');
  rect(ctx, 184, 448, 10, 52, '#54382a');
  circle(ctx, 128, 408, 27, changed.has('potion-color') ? '#9a5fb5' : '#58b368');
  rect(ctx, 121, 356, 14, 30, changed.has('potion-color') ? '#9a5fb5' : '#58b368');
  rect(ctx, 118, 346, 20, 10, '#c9a86a');
  circle(ctx, 118, 404, 5, 'rgba(255,255,255,0.5)');
  circle(ctx, 84, 414, 16, '#4aa3c9');
  rect(ctx, 79, 382, 10, 20, '#4aa3c9');
  circle(ctx, 172, 418, 13, '#d96a4a');
  rect(ctx, 168, 396, 8, 12, '#d96a4a');

  // The globe. Difference: a continent changes colour.
  line(ctx, 540, 398, 540, 424, '#6e5136', 6);
  ellipse(ctx, 540, 430, 30, 7, '#54382a');
  circle(ctx, 540, 360, 35, '#4a7ab5');
  ellipse(ctx, 528, 348, 13, 9, changed.has('globe-patch') ? '#e08a3c' : '#58a05c', 0.5);
  ellipse(ctx, 556, 376, 10, 7, '#58a05c', -0.4);
  ellipse(ctx, 540, 332, 8, 5, '#58a05c', 0.2);
  ctx.beginPath();
  ctx.arc(540, 360, 35, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.stroke();

  // The cat, asleep by the rug. Difference: its collar bell is gone.
  ellipse(ctx, 470, 548, 44, 24, '#3a3444');
  circle(ctx, 436, 522, 19, '#3a3444');
  tri(ctx, 424, 512, 420, 494, 436, 504, '#3a3444');
  tri(ctx, 448, 512, 452, 494, 438, 504, '#3a3444');
  line(ctx, 428, 522, 434, 522, '#cfc4d8', 2.4);
  line(ctx, 444, 522, 450, 522, '#cfc4d8', 2.4);
  ctx.beginPath();
  ctx.arc(508, 556, 17, Math.PI * 1.2, Math.PI * 2.05);
  ctx.strokeStyle = '#3a3444';
  ctx.lineWidth = 7;
  ctx.stroke();
  if (!changed.has('cat-bell')) circle(ctx, 452, 538, 6, '#f2c14e');

  // The plant by the door. Difference: its flower is gone.
  rect(ctx, 48, 528, 38, 34, '#a05c3f');
  line(ctx, 66, 528, 66, 492, '#3f7a44', 4);
  ellipse(ctx, 52, 500, 13, 6, '#4c9953', -0.6);
  ellipse(ctx, 82, 502, 13, 6, '#4c9953', 0.6);
  ellipse(ctx, 66, 488, 12, 6, '#58a05c', 0);
  if (!changed.has('plant-flower')) {
    circle(ctx, 66, 478, 7, '#e87aa0');
    circle(ctx, 66, 478, 2.6, '#ffd968');
  }

  // The rug and its star. Difference: the star is missing on the right.
  ellipse(ctx, 306, 546, 128, 36, '#7a3b4f');
  ellipse(ctx, 306, 546, 104, 27, '#93506a');
  if (!changed.has('rug-star')) star4(ctx, 306, 546, 15, '#f2c14e');
  ellipse(ctx, 240, 546, 9, 5, '#f2c14e');
  ellipse(ctx, 372, 546, 9, 5, '#f2c14e');
}

/* ---------------- Rocket Park Picnic ---------------- */

function paintRocket(ctx, changed) {
  rect(ctx, 0, 0, SIZE, 360, '#131c3a');
  const random = createRandom(1234);
  const stars = scatter(random, 70, 6, 6, 598, 300);
  for (const s of stars) circle(ctx, s.x, s.y, s.r * 0.62, 'rgba(230,238,255,0.8)');
  if (!changed.has('bright-star')) star4(ctx, 238, 150, 13, '#ffe98a');
  star4(ctx, 452, 66, 8, '#cfd8ff');
  star4(ctx, 60, 236, 7, '#cfd8ff');

  // The ringed planet. Difference: the ring changes colour.
  circle(ctx, 106, 104, 34, '#c97b9a');
  ellipse(ctx, 92, 92, 12, 8, '#b5527d', 0.4);
  ellipse(ctx, 122, 118, 9, 6, '#b5527d', -0.3);
  ctx.beginPath();
  ctx.ellipse(106, 104, 56, 15, -0.35, 0, Math.PI * 2);
  ctx.strokeStyle = changed.has('planet-ring') ? '#e87ab0' : '#f2c14e';
  ctx.lineWidth = 6;
  ctx.stroke();

  // A passing UFO. Difference: it has left on the right postcard.
  if (!changed.has('ufo-gone')) {
    ellipse(ctx, 356, 92, 34, 11, '#9fb4c9');
    ellipse(ctx, 356, 80, 17, 10, '#bfe3ea');
    circle(ctx, 340, 92, 3.4, '#ffe98a');
    circle(ctx, 356, 94, 3.4, '#ffe98a');
    circle(ctx, 372, 92, 3.4, '#ffe98a');
    ctx.fillStyle = 'rgba(190,227,234,0.16)';
    ctx.beginPath();
    ctx.moveTo(338, 100);
    ctx.lineTo(374, 100);
    ctx.lineTo(388, 138);
    ctx.lineTo(324, 138);
    ctx.closePath();
    ctx.fill();
  }

  // Hills and mountains behind the park.
  ctx.fillStyle = '#274a38';
  ctx.beginPath();
  ctx.moveTo(0, 360);
  ctx.quadraticCurveTo(160, 300, 330, 352);
  ctx.quadraticCurveTo(470, 392, 610, 344);
  ctx.lineTo(610, 420);
  ctx.lineTo(0, 420);
  ctx.closePath();
  ctx.fill();
  tri(ctx, 402, 344, 474, 238, 548, 344, '#5a6a86');
  if (!changed.has('snowcap')) {
    ctx.beginPath();
    ctx.moveTo(474, 238);
    ctx.lineTo(494, 268);
    ctx.lineTo(484, 262);
    ctx.lineTo(474, 274);
    ctx.lineTo(462, 260);
    ctx.lineTo(452, 268);
    ctx.closePath();
    ctx.fillStyle = '#eef3f8';
    ctx.fill();
  }
  rect(ctx, 0, 392, SIZE, 218, '#2f5d3f');
  const grassRandom = createRandom(55);
  const tufts = scatter(grassRandom, 40, 6, 420, 598, 176);
  ctx.strokeStyle = 'rgba(120,200,130,0.5)';
  ctx.lineWidth = 2;
  for (const t of tufts) {
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x + 3, t.y - 8);
    ctx.stroke();
  }

  // The rocket, parked on the grass. Difference: an extra porthole.
  ellipse(ctx, 176, 428, 62, 12, 'rgba(0,0,0,0.3)');
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(140, 420);
  ctx.lineTo(140, 268);
  ctx.quadraticCurveTo(140, 196, 176, 168);
  ctx.quadraticCurveTo(212, 196, 212, 268);
  ctx.lineTo(212, 420);
  ctx.closePath();
  ctx.fill();
  tri(ctx, 140, 356, 104, 428, 140, 428, '#c0392b');
  tri(ctx, 212, 356, 248, 428, 212, 428, '#c0392b');
  rect(ctx, 140, 396, 72, 10, '#c0392b');
  circle(ctx, 176, 238, 15, '#7fc4de');
  ctx.beginPath();
  ctx.arc(176, 238, 15, 0, Math.PI * 2);
  ctx.strokeStyle = '#8a97a5';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (changed.has('rocket-porthole')) {
    circle(ctx, 176, 300, 11, '#7fc4de');
    ctx.beginPath();
    ctx.arc(176, 300, 11, 0, Math.PI * 2);
    ctx.strokeStyle = '#8a97a5';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  circle(ctx, 176, 352, 9, '#f2c14e');

  // The flag on the hill. Difference: it flies a different colour.
  line(ctx, 520, 248, 520, 168, '#c9ccd4', 4);
  ctx.fillStyle = changed.has('flag-color') ? '#3f6fb5' : '#c0392b';
  ctx.beginPath();
  ctx.moveTo(520, 170);
  ctx.lineTo(562, 180);
  ctx.lineTo(520, 194);
  ctx.closePath();
  ctx.fill();
  circle(ctx, 520, 166, 4, '#f2c14e');

  // The astronaut. Difference: the visor is tinted differently.
  ellipse(ctx, 428, 452, 30, 8, 'rgba(0,0,0,0.3)');
  rect(ctx, 408, 392, 15, 44, '#e8edf2');
  rect(ctx, 434, 392, 15, 44, '#e8edf2');
  rect(ctx, 402, 342, 52, 58, '#f2f5f8');
  rect(ctx, 402, 366, 52, 8, '#c0392b');
  circle(ctx, 428, 360 - 24, 27, '#f2f5f8');
  ellipse(ctx, 428, 338, 17, 13, changed.has('visor-color') ? '#e8875b' : '#4a7ab5');
  line(ctx, 404, 352, 380, 380, '#e8edf2', 11);
  line(ctx, 452, 352, 474, 330, '#e8edf2', 11);
  circle(ctx, 476, 328, 6, '#e8edf2');

  // The little green guest. Difference: its antenna ball changes colour.
  ellipse(ctx, 120, 470, 26, 7, 'rgba(0,0,0,0.3)');
  ellipse(ctx, 120, 442, 21, 24, '#69b96a');
  circle(ctx, 120, 414, 17, '#7cc97f');
  line(ctx, 120, 398, 120, 384, '#69b96a', 3);
  circle(ctx, 120, 380, 6, changed.has('alien-antenna') ? '#ffe98a' : '#e84a6f');
  circle(ctx, 113, 412, 3.6, '#17301a');
  circle(ctx, 127, 412, 3.6, '#17301a');
  ctx.beginPath();
  ctx.arc(120, 422, 6, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = '#17301a';
  ctx.lineWidth = 2;
  ctx.stroke();
  line(ctx, 100, 438, 82, 452, '#69b96a', 7);
  line(ctx, 140, 438, 156, 424, '#69b96a', 7);

  // The apple tree. Difference: one apple has been picked.
  rect(ctx, 548, 420, 13, 74, '#5d4128');
  circle(ctx, 556, 396, 40, '#3f7a44');
  circle(ctx, 522, 416, 28, '#4c9953');
  circle(ctx, 588, 416, 27, '#478a4e');
  circle(ctx, 540, 382, 6, '#d94f4f');
  circle(ctx, 578, 402, 6, '#d94f4f');
  if (!changed.has('tree-apple')) circle(ctx, 556, 452 - 24, 6, '#d94f4f');

  // The picnic blanket and basket. Difference: the basket changes colour.
  ctx.fillStyle = '#c95f6e';
  ctx.beginPath();
  ctx.moveTo(238, 520);
  ctx.lineTo(398, 520);
  ctx.lineTo(414, 578);
  ctx.lineTo(222, 578);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i += 1) line(ctx, 240 + i * 6, 528 + i * 16, 396 + i * 6, 528 + i * 16, 'rgba(255,255,255,0.55)', 5);
  for (let i = 0; i < 4; i += 1) line(ctx, 262 + i * 38, 520, 252 + i * 38, 578, 'rgba(255,255,255,0.55)', 5);
  const basket = changed.has('basket-color') ? '#3f8f8a' : '#b07a3f';
  rect(ctx, 262, 528, 48, 26, basket);
  ctx.beginPath();
  ctx.arc(286, 528, 24, Math.PI, Math.PI * 2);
  ctx.strokeStyle = basket;
  ctx.lineWidth = 6;
  ctx.stroke();
  circle(ctx, 344, 540, 11, '#f2e3c9');
  circle(ctx, 366, 552, 9, '#e8875b');
  rect(ctx, 330, 556, 20, 8, '#7a4a2b');
}

const PAINTERS = { harbor: paintHarbor, library: paintLibrary, rocket: paintRocket };

/** Paint one panel of `level`; `changed` holds the difference ids to apply. */
export function paintScene(ctx, level, changed) {
  const painter = PAINTERS[level.id];
  if (painter) painter(ctx, changed);
}
