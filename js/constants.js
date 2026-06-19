/**
 * Game-wide constants: grid dimensions, colors, scoring, and timing.
 */

/** Number of visible columns on the playfield. */
const COLS = 10;

/** Number of visible rows on the playfield. */
const ROWS = 20;

/** Hidden rows above the visible area for piece spawning. */
const HIDDEN_ROWS = 2;

/** Total row count including hidden spawn area. */
const TOTAL_ROWS = ROWS + HIDDEN_ROWS;

/** Pixel size of each cell on the main canvas. */
const CELL_SIZE = 30;

/** Base gravity interval in milliseconds at level 0. */
const BASE_DROP_MS = 1000;

/** Minimum gravity interval in milliseconds at high levels. */
const MIN_DROP_MS = 100;

/** Milliseconds subtracted from drop interval per level. */
const DROP_MS_PER_LEVEL = 80;

/** Lines cleared per level increase. */
const LINES_PER_LEVEL = 10;

/** Soft drop score per cell moved down. */
const SOFT_DROP_POINTS = 1;

/** Hard drop score per cell moved down. */
const HARD_DROP_POINTS = 2;

/**
 * Line-clear base points indexed by lines cleared (1–4).
 * Final score multiplies by (level + 1).
 */
const LINE_CLEAR_POINTS = [0, 100, 300, 500, 800];

/** localStorage key for persisted high scores. */
const HIGH_SCORES_KEY = 'tetris-highscores';

/** localStorage key for ghost-piece visibility preference. */
const GHOST_PIECE_KEY = 'tetris-show-ghost';

/** Maximum number of high scores to keep. */
const MAX_HIGH_SCORES = 10;

/**
 * Color palette for each piece type (index 1–7).
 * Index 0 is unused (empty cell).
 */
const COLORS = [
  null,
  '#00f0f0',
  '#f0f000',
  '#a000f0',
  '#00f000',
  '#f00000',
  '#0000f0',
  '#f0a000',
];

/** Darker shade for block borders/highlights. */
const COLORS_DARK = [
  null,
  '#00c0c0',
  '#c0c000',
  '#8000c0',
  '#00c000',
  '#c00000',
  '#0000c0',
  '#c08000',
];

/** Piece type identifiers matching COLORS index. */
const PIECE_TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

/** Default spawn column (left edge of 4-wide piece box). */
const SPAWN_X = 3;

/** Default spawn row in grid coordinates (within hidden area). */
const SPAWN_Y = 0;
