// Pointer and keyboard input, translated into game coordinates. The canvas
// is a fixed 1280x800 stage scaled by CSS, so a click is mapped back through
// the canvas bounding box, then into a panel (0 = left, 1 = right) and
// panel-local coordinates. Footer buttons are hit-tested here too.

import { FOOTER_Y, PANEL, STAGE } from './config.js';

export function stagePoint(canvas, clientX, clientY) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((clientX - box.left) / box.width) * STAGE.width,
    y: ((clientY - box.top) / box.height) * STAGE.height,
  };
}

/** Which panel a stage point falls in, with panel-local coordinates. */
export function panelAt(point) {
  if (point.y < PANEL.y || point.y > PANEL.y + PANEL.size) return null;
  if (point.x >= PANEL.leftX && point.x <= PANEL.leftX + PANEL.size) {
    return { panel: 0, lx: point.x - PANEL.leftX, ly: point.y - PANEL.y };
  }
  if (point.x >= PANEL.rightX && point.x <= PANEL.rightX + PANEL.size) {
    return { panel: 1, lx: point.x - PANEL.rightX, ly: point.y - PANEL.y };
  }
  return null;
}

/** The footer button under a stage point, or null. Buttons are 106x40. */
export function buttonAt(point, buttons) {
  if (point.y < FOOTER_Y + 16 || point.y > FOOTER_Y + 56) return null;
  return buttons.find((b) => point.x >= b.x && point.x <= b.x + 106) ?? null;
}

export function attachInput(canvas, game, audio) {
  canvas.addEventListener('pointerdown', (event) => {
    audio.unlock();
    const point = stagePoint(canvas, event.clientX, event.clientY);
    const button = buttonAt(point, game.buttons);
    if (button) {
      if (button.id === 'hint') game.useHint();
      else if (button.id === 'pause') game.togglePause();
      else if (button.id === 'restart') game.key('r');
      return;
    }
    const hit = panelAt(point);
    if (hit) game.click(hit.panel, hit.lx, hit.ly);
    else if (game.state.screen !== 'playing' && game.state.screen !== 'paused') game.click(0, -999, -999);
  });

  window.addEventListener('keydown', (event) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab', 'Enter', ' '];
    if (keys.includes(event.key)) event.preventDefault();
    audio.unlock();
    game.key(event.key);
  });
}
