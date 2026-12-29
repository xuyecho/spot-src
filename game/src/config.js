// Shared geometry and timing for Twin Postcards. The stage is a fixed
// 1280x800 canvas: a header strip, two 610x610 postcards side by side, and a
// footer strip with the hint line. Everything else derives from these.

export const STAGE = { width: 1280, height: 800 };
export const HEADER_HEIGHT = 78;
export const FOOTER_Y = 716;
export const PANEL = { size: 610, y: 92, leftX: 18, rightX: 652, gap: 24 };
export const PANEL_RADIUS = 18;

/** Seconds on the clock when a level starts, and the wrong-click penalty. */
export const WRONG_CLICK_PENALTY_SECONDS = 3;
/** Points for a find, and what a hint costs. */
export const FIND_POINTS = 100;
export const HINT_COST = 25;
/** How long a hint pulse stays on screen, in seconds. */
export const HINT_SECONDS = 1.4;
