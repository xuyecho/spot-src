// Boot: wire the canvas, the game and the input together, then run the
// frame loop. With ?shot=play|library|space|complete the game stages that
// exact scene instead (three found here, a hint pulsing there), paints it,
// and sets window.__shotReady so the maker's screenshot script knows the
// frame is final. ?seed is accepted for symmetry with other kits; Twin
// Postcards' scenes are fully deterministic already.

import { STAGE } from './config.js';
import { createAudio } from './audio.js';
import { createGame } from './game.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = STAGE.width;
canvas.height = STAGE.height;
const ctx = canvas.getContext('2d');

const audio = createAudio();
const game = createGame(audio);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

function announce() {
  const s = game.state;
  status.textContent = `Twin Postcards, ${game.level().title}. ${game.remaining()} differences to find. Score ${s.score}. Time left ${Math.ceil(s.timeLeft)} seconds.`;
}

if (shot) {
  game.stageShot(shot);
  let painted = 0;
  function paint() {
    game.draw(ctx);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else {
      announce();
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(paint);
} else {
  attachInput(canvas, game, audio);
  let last = performance.now();
  let announcedSecond = -1;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    game.tick(dt);
    game.draw(ctx);
    const second = Math.ceil(game.state.timeLeft);
    if (second !== announcedSecond) {
      announcedSecond = second;
      announce();
    }
  }
  announce();
  requestAnimationFrame(frame);
}
