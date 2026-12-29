// Twin Postcards game state, rules and rendering. One game object owns the
// level, the found set, the clock, the score and every overlay screen; main.js
// only feeds it clicks, keys and frame time. Rendering paints the header
// (with the big "to find" counter and the time bar), the two postcards, the
// found markers on both, and the footer with its buttons.

import { FOOTER_Y, HEADER_HEIGHT, HINT_COST, HINT_SECONDS, PANEL, FIND_POINTS, STAGE, WRONG_CLICK_PENALTY_SECONDS } from './config.js';
import { LEVELS, TOTAL_DIFFS } from './levels.js';
import { paintScene } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAYING = 'playing';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_LEVEL_DONE = 'level-done';
export const SCREEN_OVER = 'over';
export const SCREEN_VICTORY = 'victory';

const ALL_DIFFS = (level) => new Set(level.diffs.map((d) => d.id));

function formatTime(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function createGame(audio) {
  const state = {
    screen: SCREEN_TITLE,
    levelIndex: 0,
    found: new Set(),
    score: 0,
    totalFound: 0,
    mistakes: 0,
    hintsUsed: 0,
    timeLeft: LEVELS[0].seconds,
    hintId: null,
    hintLeft: 0,
    pulses: [],
    wrongMarks: [],
    elapsed: 0,
    cursor: { panel: 0, x: 305, y: 305, visible: false },
    lastTease: 'Click a difference on either postcard. H buys a hint.',
  };

  const level = () => LEVELS[state.levelIndex];
  const remaining = () => level().diffs.length - state.found.size;

  function startLevel(index) {
    state.levelIndex = index;
    state.found = new Set();
    state.timeLeft = LEVELS[index].seconds;
    state.hintId = null;
    state.hintLeft = 0;
    state.pulses = [];
    state.wrongMarks = [];
    state.screen = SCREEN_PLAYING;
    state.lastTease = LEVELS[index].subtitle + '. Find them all before the clock runs out.';
  }

  function newGame() {
    state.score = 0;
    state.totalFound = 0;
    state.mistakes = 0;
    state.hintsUsed = 0;
    startLevel(0);
  }

  function finishLevel() {
    const bonus = Math.ceil(state.timeLeft) * 2;
    state.score += bonus;
    state.lastTease = `Time bonus +${bonus}.`;
    if (state.levelIndex >= LEVELS.length - 1) state.screen = SCREEN_VICTORY;
    else state.screen = SCREEN_LEVEL_DONE;
    audio.complete();
  }

  function click(panel, lx, ly) {
    if (state.screen === SCREEN_TITLE || state.screen === SCREEN_OVER || state.screen === SCREEN_VICTORY) {
      newGame();
      return;
    }
    if (state.screen === SCREEN_LEVEL_DONE) {
      startLevel(state.levelIndex + 1);
      return;
    }
    if (state.screen !== SCREEN_PLAYING) return;
    audio.unlock();
    const hit = level().diffs.find((d) => !state.found.has(d.id) && Math.hypot(d.x - lx, d.y - ly) <= d.r);
    if (hit) {
      state.found.add(hit.id);
      state.totalFound += 1;
      state.score += FIND_POINTS;
      state.pulses.push({ id: hit.id, x: hit.x, y: hit.y, t: 0 });
      if (state.hintId === hit.id) {
        state.hintId = null;
        state.hintLeft = 0;
      }
      state.lastTease = `Found one: ${level().diffs.length - state.found.size} to go.`;
      audio.find();
      if (remaining() === 0) finishLevel();
    } else {
      state.mistakes += 1;
      state.timeLeft -= WRONG_CLICK_PENALTY_SECONDS;
      state.wrongMarks.push({ panel, x: lx, y: ly, t: 0 });
      state.lastTease = `Not there - ${WRONG_CLICK_PENALTY_SECONDS} seconds lost. Look again.`;
      audio.wrong();
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.screen = SCREEN_OVER;
      }
    }
  }

  function useHint() {
    if (state.screen !== SCREEN_PLAYING) return;
    const next = level().diffs.find((d) => !state.found.has(d.id));
    if (!next) return;
    state.hintId = next.id;
    state.hintLeft = HINT_SECONDS;
    state.hintsUsed += 1;
    state.score = Math.max(0, state.score - HINT_COST);
    state.lastTease = `Hint: ${next.tease}`;
    audio.hint();
  }

  function togglePause() {
    if (state.screen === SCREEN_PLAYING) state.screen = SCREEN_PAUSED;
    else if (state.screen === SCREEN_PAUSED) state.screen = SCREEN_PLAYING;
  }

  function key(name) {
    const cursor = state.cursor;
    const step = 14;
    if (name === 'ArrowLeft') { cursor.visible = true; cursor.x = Math.max(8, cursor.x - step); return; }
    if (name === 'ArrowRight') { cursor.visible = true; cursor.x = Math.min(PANEL.size - 8, cursor.x + step); return; }
    if (name === 'ArrowUp') { cursor.visible = true; cursor.y = Math.max(8, cursor.y - step); return; }
    if (name === 'ArrowDown') { cursor.visible = true; cursor.y = Math.min(PANEL.size - 8, cursor.y + step); return; }
    if (name === 'Tab') { cursor.visible = true; cursor.panel = cursor.panel === 0 ? 1 : 0; return; }
    const lower = name.toLowerCase();
    if (lower === 'h') useHint();
    else if (lower === 'p') togglePause();
    else if (lower === 'r' && (state.screen === SCREEN_PLAYING || state.screen === SCREEN_PAUSED || state.screen === SCREEN_OVER)) {
      const carried = state.score;
      startLevel(state.levelIndex);
      state.score = carried;
    } else if (lower === 'm') audio.toggleMute();
    else if (name === 'Enter' || name === ' ') {
      if (state.screen === SCREEN_PLAYING && cursor.visible) click(cursor.panel, cursor.x, cursor.y);
      else click(0, -999, -999);
    } else if (lower === 'n' && state.screen === SCREEN_LEVEL_DONE) startLevel(state.levelIndex + 1);
  }

  function tick(dt) {
    state.elapsed += dt;
    for (const pulse of state.pulses) pulse.t += dt;
    state.pulses = state.pulses.filter((p) => p.t < 0.9);
    for (const mark of state.wrongMarks) mark.t += dt;
    state.wrongMarks = state.wrongMarks.filter((m) => m.t < 0.7);
    if (state.hintLeft > 0) state.hintLeft -= dt;
    if (state.screen === SCREEN_PLAYING) {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.screen = SCREEN_OVER;
      }
    }
  }

  /** Stage a deterministic scene for a screenshot; see shots.js in main. */
  function stageShot(name) {
    state.score = 0;
    state.totalFound = 0;
    if (name === 'library') {
      startLevel(1);
      for (const d of LEVELS[1].diffs.slice(0, 4)) state.found.add(d.id);
      state.totalFound = 8 + 4;
      state.score = 800 + 4 * FIND_POINTS - HINT_COST;
      state.timeLeft = 121;
      state.hintsUsed = 1;
      state.lastTease = 'Hint: One brew changed its mind about its colour.';
      state.hintId = 'potion-color';
      state.hintLeft = HINT_SECONDS;
    } else if (name === 'space') {
      startLevel(2);
      for (const d of LEVELS[2].diffs.slice(0, 2)) state.found.add(d.id);
      state.totalFound = 17 + 2;
      state.score = 1700 + 2 * FIND_POINTS;
      state.timeLeft = 164;
      state.lastTease = 'The last postcard is the trickiest. Take your time - or do not.';
    } else if (name === 'complete') {
      startLevel(0);
      for (const d of LEVELS[0].diffs) state.found.add(d.id);
      state.totalFound = LEVELS[0].diffs.length;
      state.score = 8 * FIND_POINTS;
      state.timeLeft = 63;
      finishLevel();
    } else {
      // 'play', the cover: level 1 with three found, five still hiding.
      startLevel(0);
      for (const d of LEVELS[0].diffs.slice(0, 3)) state.found.add(d.id);
      state.totalFound = 3;
      state.score = 3 * FIND_POINTS;
      state.timeLeft = 97;
      state.lastTease = 'Three down. The lighthouse keeper repainted something...';
    }
    state.elapsed = 0.45;
  }

  /* ---------- rendering ---------- */

  function panelPath(ctx, x) {
    ctx.beginPath();
    ctx.roundRect(x, PANEL.y, PANEL.size, PANEL.size, 18);
  }

  function drawPanel(ctx, x, changed, tag) {
    ctx.save();
    panelPath(ctx, x);
    ctx.clip();
    ctx.translate(x, PANEL.y);
    paintScene(ctx, level(), changed);
    ctx.restore();
    panelPath(ctx, x);
    ctx.strokeStyle = '#0e1420';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = 'rgba(10,16,28,0.72)';
    ctx.beginPath();
    ctx.roundRect(x + 12, PANEL.y + 12, tag.length * 8.4 + 20, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#f2e9d8';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, x + 22, PANEL.y + 26);
  }

  function drawMarker(ctx, panelX, diff, scale) {
    const x = panelX + diff.x;
    const y = PANEL.y + diff.y;
    ctx.beginPath();
    ctx.arc(x, y, 21 * scale, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 25 * scale, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20,24,32,0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 15 * scale, y - 15 * scale, 8.5, 0, Math.PI * 2);
    ctx.fillStyle = '#58b368';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x + 11.5 * scale, y - 15 * scale);
    ctx.lineTo(x + 14.2 * scale, y - 12.4 * scale);
    ctx.lineTo(x + 19 * scale, y - 18 * scale);
    ctx.stroke();
  }

  function drawHeader(ctx) {
    ctx.fillStyle = '#232c42';
    ctx.fillRect(0, 0, STAGE.width, HEADER_HEIGHT);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f5efe0';
    ctx.font = '800 27px system-ui, sans-serif';
    ctx.fillText('Twin Postcards', 20, 30);
    ctx.fillStyle = '#aebadd';
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillText(level().title + '  ·  ' + level().subtitle, 20, 58);

    // The counter the whole game turns on: how many remain.
    const label = state.screen === SCREEN_TITLE ? `${level().diffs.length} TO FIND` : `${remaining()} TO FIND`;
    ctx.font = '800 24px system-ui, sans-serif';
    const width = ctx.measureText(label).width + 44;
    const bx = STAGE.width / 2 - width / 2;
    ctx.fillStyle = remaining() === 0 && state.screen !== SCREEN_TITLE ? '#58b368' : '#e8875b';
    ctx.beginPath();
    ctx.roundRect(bx, 14, width, 44, 22);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(label, STAGE.width / 2, 37);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#f5efe0';
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.fillText(`Score ${state.score}`, STAGE.width - 150, 30);
    ctx.fillStyle = state.timeLeft <= 30 && state.screen === SCREEN_PLAYING ? '#ff7a6e' : '#ffd97a';
    ctx.fillText(formatTime(state.timeLeft), STAGE.width - 24, 30);
    ctx.fillStyle = '#aebadd';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(`Found ${state.totalFound}/${TOTAL_DIFFS} overall · Mistakes ${state.mistakes}`, STAGE.width - 24, 58);

    // Time pressure you can feel: the shrinking bar under the header.
    const frac = Math.max(0, state.timeLeft / level().seconds);
    ctx.fillStyle = '#141a29';
    ctx.fillRect(0, HEADER_HEIGHT - 7, STAGE.width, 7);
    ctx.fillStyle = frac < 0.22 ? '#e84a3c' : frac < 0.5 ? '#e8875b' : '#58b368';
    ctx.fillRect(0, HEADER_HEIGHT - 7, STAGE.width * frac, 7);
  }

  const buttons = [
    { id: 'hint', label: 'Hint  (H)', x: 872 },
    { id: 'pause', label: 'Pause  (P)', x: 990 },
    { id: 'restart', label: 'Restart  (R)', x: 1112 },
  ];

  function drawFooter(ctx) {
    ctx.fillStyle = '#1b2334';
    ctx.fillRect(0, FOOTER_Y, STAGE.width, STAGE.height - FOOTER_Y);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#dfe5f2';
    ctx.font = '600 16.5px system-ui, sans-serif';
    const tease = state.screen === SCREEN_TITLE
      ? 'Two postcards, almost twins. Click a difference on either one - wrong clicks cost 3 seconds.'
      : state.lastTease;
    ctx.fillText(tease, 20, FOOTER_Y + 26);
    ctx.fillStyle = '#8fa0c4';
    ctx.font = '500 13.5px system-ui, sans-serif';
    ctx.fillText('Arrows move the lens, Tab switches postcard, Enter checks the spot. M mutes the chimes.', 20, FOOTER_Y + 56);
    for (const b of buttons) {
      ctx.fillStyle = '#2e3a58';
      ctx.beginPath();
      ctx.roundRect(b.x, FOOTER_Y + 16, 106, 40, 20);
      ctx.fill();
      ctx.fillStyle = '#f5efe0';
      ctx.font = '700 14.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.label, b.x + 53, FOOTER_Y + 37);
      ctx.textAlign = 'left';
    }
    if (audio.isMuted()) {
      ctx.fillStyle = '#ff9d8a';
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.fillText('MUTED', 806, FOOTER_Y + 37);
    }
  }

  function drawOverlay(ctx, title, lines) {
    ctx.fillStyle = 'rgba(10,14,24,0.62)';
    ctx.fillRect(0, PANEL.y, STAGE.width, PANEL.size);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffeeb0';
    ctx.font = '900 54px system-ui, sans-serif';
    ctx.fillText(title, STAGE.width / 2, 330);
    ctx.fillStyle = '#f5efe0';
    ctx.font = '600 21px system-ui, sans-serif';
    lines.forEach((text, i) => ctx.fillText(text, STAGE.width / 2, 386 + i * 32));
    ctx.textAlign = 'left';
  }

  function draw(ctx) {
    ctx.fillStyle = '#161d2e';
    ctx.fillRect(0, 0, STAGE.width, STAGE.height);
    drawPanel(ctx, PANEL.leftX, new Set(), 'ORIGINAL');
    drawPanel(ctx, PANEL.rightX, ALL_DIFFS(level()), 'THE COPY - SPOT THE CHANGES');

    for (const diff of level().diffs) {
      if (!state.found.has(diff.id)) continue;
      drawMarker(ctx, PANEL.leftX, diff, 1);
      drawMarker(ctx, PANEL.rightX, diff, 1);
    }
    for (const pulse of state.pulses) {
      const diff = level().diffs.find((d) => d.id === pulse.id);
      if (!diff) continue;
      const r = 24 + pulse.t * 46;
      for (const px of [PANEL.leftX, PANEL.rightX]) {
        ctx.beginPath();
        ctx.arc(px + diff.x, PANEL.y + diff.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,210,62,${0.75 * (1 - pulse.t / 0.9)})`;
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }
    }
    if (state.hintId && state.hintLeft > 0) {
      const diff = level().diffs.find((d) => d.id === state.hintId);
      if (diff) {
        const wave = 26 + Math.sin(state.elapsed * 10) * 6;
        for (const px of [PANEL.leftX, PANEL.rightX]) {
          ctx.beginPath();
          ctx.arc(px + diff.x, PANEL.y + diff.y, wave, 0, Math.PI * 2);
          ctx.strokeStyle = '#6ee7ff';
          ctx.lineWidth = 3.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(px + diff.x, PANEL.y + diff.y, wave + 10, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(110,231,255,0.45)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    }
    for (const mark of state.wrongMarks) {
      const x = (mark.panel === 0 ? PANEL.leftX : PANEL.rightX) + mark.x;
      const y = PANEL.y + mark.y;
      const a = 1 - mark.t / 0.7;
      ctx.strokeStyle = `rgba(232,74,60,${a})`;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(x - 11, y - 11);
      ctx.lineTo(x + 11, y + 11);
      ctx.moveTo(x + 11, y - 11);
      ctx.lineTo(x - 11, y + 11);
      ctx.stroke();
    }
    if (state.cursor.visible && state.screen === SCREEN_PLAYING) {
      const x = (state.cursor.panel === 0 ? PANEL.leftX : PANEL.rightX) + state.cursor.x;
      const y = PANEL.y + state.cursor.y;
      ctx.beginPath();
      ctx.arc(x, y, 15, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }

    drawHeader(ctx);
    drawFooter(ctx);

    if (state.screen === SCREEN_TITLE) {
      drawOverlay(ctx, 'Twin Postcards', [
        'A spot-the-difference hunt across three hand-painted postcards.',
        '27 differences in all. Found ones are ringed on both postcards;',
        'the counter up top always says how many remain.',
        'Click or press Enter to start.',
      ]);
    } else if (state.screen === SCREEN_PAUSED) {
      drawOverlay(ctx, 'Paused', ['The clock is stopped. Press P to keep hunting.']);
    } else if (state.screen === SCREEN_LEVEL_DONE) {
      drawOverlay(ctx, 'Postcard Complete!', [
        `${level().title}: every difference found.`,
        `Score ${state.score} - click or press N for the next postcard.`,
      ]);
    } else if (state.screen === SCREEN_OVER) {
      drawOverlay(ctx, "Time's Up!", [
        `You found ${state.found.size} of ${level().diffs.length} on ${level().title}.`,
        `Score ${state.score} - click or press Enter to try again.`,
      ]);
    } else if (state.screen === SCREEN_VICTORY) {
      drawOverlay(ctx, 'All Postcards Complete!', [
          `All ${TOTAL_DIFFS} differences found across the three postcards.`,
          `Final score ${state.score} with ${state.mistakes} mistakes and ${state.hintsUsed} hints.`,
          'Click or press Enter to play again.',
        ]);
    }
  }

  return { state, level, remaining, newGame, startLevel, click, useHint, togglePause, key, tick, stageShot, draw, buttons };
}
