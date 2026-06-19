/**
 * Playfield grid: collision detection, piece locking, and line clearing.
 */

/**
 * Creates an empty playfield grid.
 * @returns {number[][]} 2D array; 0 = empty, 1–7 = locked piece color index
 */
function createBoard() {
  return Array.from({ length: TOTAL_ROWS }, () => Array(COLS).fill(0));
}

/**
 * Checks whether a shape can be placed at grid position (x, y).
 * @param {number[][]} grid - Current board state
 * @param {number[][]} shape - 4×4 piece shape matrix
 * @param {number} x - Left column of the 4×4 bounding box
 * @param {number} y - Top row of the 4×4 bounding box
 * @returns {boolean} True if placement is valid
 */
function canPlaceShape(grid, shape, x, y) {
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      if (!shape[row][col]) continue;

      const boardRow = y + row;
      const boardCol = x + col;

      if (boardCol < 0 || boardCol >= COLS || boardRow >= TOTAL_ROWS) {
        return false;
      }

      if (boardRow >= 0 && grid[boardRow][boardCol] !== 0) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Returns a canPlace callback bound to the current grid.
 * @param {number[][]} grid - Current board state
 * @returns {(shape: number[][], x: number, y: number) => boolean}
 */
function makeCanPlace(grid) {
  return (shape, x, y) => canPlaceShape(grid, shape, x, y);
}

/**
 * Checks whether an active piece can be placed at its current position.
 * @param {number[][]} grid - Current board state
 * @param {object} piece - Active piece
 * @returns {boolean}
 */
function canPlacePiece(grid, piece) {
  return canPlaceShape(grid, getShape(piece), piece.x, piece.y);
}

/**
 * Writes locked piece cells into the grid.
 * @param {number[][]} grid - Board to mutate
 * @param {object} piece - Piece to lock
 */
function lockPieceToGrid(grid, piece) {
  for (const { row, col } of getCells(piece)) {
    const boardRow = piece.y + row;
    const boardCol = piece.x + col;
    if (boardRow >= 0 && boardRow < TOTAL_ROWS && boardCol >= 0 && boardCol < COLS) {
      grid[boardRow][boardCol] = piece.colorIndex;
    }
  }
}

/**
 * Removes full rows and returns how many were cleared.
 * @param {number[][]} grid - Board to mutate
 * @returns {number} Number of lines cleared
 */
function clearLines(grid) {
  let cleared = 0;
  for (let row = TOTAL_ROWS - 1; row >= 0; row--) {
    if (grid[row].every((cell) => cell !== 0)) {
      grid.splice(row, 1);
      grid.unshift(Array(COLS).fill(0));
      cleared++;
      row++;
    }
  }
  return cleared;
}

/**
 * Locks the active piece, clears lines, and returns lines cleared count.
 * @param {number[][]} grid - Board to mutate
 * @param {object} piece - Active piece to lock
 * @returns {number} Number of lines cleared
 */
function lockPiece(grid, piece) {
  lockPieceToGrid(grid, piece);
  return clearLines(grid);
}

/**
 * Finds the lowest valid row for the ghost piece preview.
 * @param {number[][]} grid - Current board state
 * @param {object} piece - Active piece
 * @returns {number} Ghost Y coordinate
 */
function getGhostY(grid, piece) {
  let ghostY = piece.y;
  const shape = getShape(piece);
  while (canPlaceShape(grid, shape, piece.x, ghostY + 1)) {
    ghostY++;
  }
  return ghostY;
}
