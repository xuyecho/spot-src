// The three postcards and every difference planted in their right-hand copy.
// Coordinates are inside one 610x610 panel. `id` names the mutation the scene
// painter applies; `x`, `y` and `r` are the click target (generous on
// purpose: a find should feel fair); `tease` is the riddle the hint line
// shows, which points at a neighbourhood without giving the spot away.

export const LEVELS = [
  {
    id: 'harbor',
    title: 'Harbor at Dusk',
    subtitle: 'Level 1 - the fishing boats come home',
    seed: 1101,
    seconds: 150,
    diffs: [
      { id: 'sun-rays', x: 512, y: 108, r: 46, tease: 'The sun itself is not quite the same.' },
      { id: 'lighthouse-stripe', x: 92, y: 252, r: 40, tease: 'The lighthouse keeper repainted something.' },
      { id: 'sail-color', x: 330, y: 356, r: 44, tease: 'One sail caught a different light.' },
      { id: 'small-cloud', x: 218, y: 84, r: 40, tease: 'A little cloud has wandered off.' },
      { id: 'extra-bird', x: 428, y: 168, r: 36, tease: 'The flock gained a member.' },
      { id: 'cabin-window', x: 522, y: 486, r: 34, tease: 'Someone at home turned a light off.' },
      { id: 'jumping-fish', x: 238, y: 528, r: 38, tease: 'The water is quieter than it was.' },
      { id: 'pier-lamp', x: 574, y: 432, r: 34, tease: 'The pier is darker at one end.' },
    ],
  },
  {
    id: 'library',
    title: "Wizard's Library",
    subtitle: 'Level 2 - mind the potions',
    seed: 2202,
    seconds: 170,
    diffs: [
      { id: 'potion-color', x: 128, y: 402, r: 38, tease: 'One brew changed its mind about its colour.' },
      { id: 'owl-eyes', x: 516, y: 128, r: 36, tease: 'The owl is pretending to sleep.' },
      { id: 'candle-flame', x: 330, y: 330, r: 34, tease: 'A flame went out without a puff.' },
      { id: 'missing-book', x: 238, y: 196, r: 36, tease: 'A book has been borrowed from the top shelf.' },
      { id: 'cat-bell', x: 470, y: 520, r: 38, tease: 'The cat is sneaking more quietly now.' },
      { id: 'moon-shape', x: 96, y: 110, r: 42, tease: 'The moon outside is a different shape.' },
      { id: 'globe-patch', x: 540, y: 360, r: 40, tease: 'A whole continent moved on the globe.' },
      { id: 'plant-flower', x: 66, y: 512, r: 36, tease: 'The plant by the door lost its bloom.' },
      { id: 'rug-star', x: 306, y: 540, r: 42, tease: 'The rug is missing a piece of its pattern.' },
    ],
  },
  {
    id: 'rocket',
    title: 'Rocket Park Picnic',
    subtitle: 'Level 3 - one small picnic for mankind',
    seed: 3303,
    seconds: 190,
    diffs: [
      { id: 'planet-ring', x: 106, y: 104, r: 48, tease: 'The ringed planet dressed differently.' },
      { id: 'flag-color', x: 520, y: 196, r: 36, tease: 'The flag on the hill flies new colours.' },
      { id: 'ufo-gone', x: 356, y: 84, r: 40, tease: 'A visitor left without saying goodbye.' },
      { id: 'visor-color', x: 428, y: 352, r: 36, tease: 'The astronaut tinted a visor.' },
      { id: 'bright-star', x: 238, y: 150, r: 34, tease: 'One bright star blinked out.' },
      { id: 'alien-antenna', x: 120, y: 400, r: 38, tease: 'The little green guest redecorated an antenna.' },
      { id: 'tree-apple', x: 556, y: 452, r: 36, tease: 'Someone picked an apple from the tree.' },
      { id: 'basket-color', x: 286, y: 540, r: 38, tease: 'The picnic basket is not the colour it was.' },
      { id: 'rocket-porthole', x: 176, y: 268, r: 36, tease: 'The rocket grew an extra window.' },
      { id: 'snowcap', x: 474, y: 252, r: 40, tease: 'One peak lost its snowy hat.' },
    ],
  },
];

/** Total differences in the whole game, for the victory screen. */
export const TOTAL_DIFFS = LEVELS.reduce((sum, level) => sum + level.diffs.length, 0);
