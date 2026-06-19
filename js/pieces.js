/**
 * Tetromino definitions, spawning, and rotation logic.
 */

/**
 * Rotation states for each piece type.
 * Each state is a 4×4 matrix of 0/1 cell occupancy.
 */
const SHAPES = {
  I: [
    [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0]],
    [[0, 0, 0, 0], [0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0]],
  ],
  O: [
    [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
  ],
  T: [
    [[0, 1, 0, 0], [1, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 1, 1, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 0, 0], [1, 1, 1, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [1, 1, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
  ],
  S: [
    [[0, 1, 1, 0], [1, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 0], [0, 0, 0, 0]],
    [[0, 0, 0, 0], [0, 1, 1, 0], [1, 1, 0, 0], [0, 0, 0, 0]],
    [[1, 0, 0, 0], [1, 1, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
  ],
  Z: [
    [[1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 1, 0], [0, 1, 1, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 0, 0], [1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [1, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 0]],
  ],
  J: [
    [[1, 0, 0, 0], [1, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 1, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 0, 0], [1, 1, 1, 0], [0, 0, 1, 0], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 1, 0, 0], [1, 1, 0, 0], [0, 0, 0, 0]],
  ],
  L: [
    [[0, 0, 1, 0], [1, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 1, 0], [0, 0, 0, 0]],
    [[0, 0, 0, 0], [1, 1, 1, 0], [1, 0, 0, 0], [0, 0, 0, 0]],
    [[1, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
  ],
};

/**
 * Maps piece type letter to color index (1–7).
 * @param {string} type - Piece type letter
 * @returns {number} Color index for rendering and board storage
 */
function typeToColorIndex(type) {
  return PIECE_TYPES.indexOf(type) + 1;
}

/**
 * Returns a random piece type from the seven standard tetrominoes.
 * @returns {string} Piece type letter
 */
function randomPieceType() {
  return PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];
}

/**
 * Creates a new active piece object at the spawn position.
 * @param {string} [type] - Optional piece type; random if omitted
 * @returns {object} Active piece with type, position, rotation, colorIndex
 */
function createPiece(type = randomPieceType()) {
  return {
    type,
    x: SPAWN_X,
    y: SPAWN_Y,
    rotation: 0,
    colorIndex: typeToColorIndex(type),
  };
}

/**
 * Returns the 4×4 shape matrix for a piece at its current rotation.
 * @param {{ type: string, rotation: number }} piece - Active piece
 * @returns {number[][]} 4×4 occupancy matrix
 */
function getShape(piece) {
  return SHAPES[piece.type][piece.rotation];
}

/**
 * Returns occupied cell offsets relative to piece origin (x, y).
 * @param {{ type: string, rotation: number }} piece - Active piece
 * @returns {{ row: number, col: number }[]} List of relative cell positions
 */
function getCells(piece) {
  const shape = getShape(piece);
  const cells = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      if (shape[row][col]) {
        cells.push({ row, col });
      }
    }
  }
  return cells;
}

/**
 * Computes the next rotation index after a clockwise or counter-clockwise turn.
 * @param {number} rotation - Current rotation index (0–3)
 * @param {number} direction - 1 for CW, -1 for CCW
 * @returns {number} New rotation index (0–3)
 */
function nextRotation(rotation, direction) {
  return (rotation + direction + 4) % 4;
}

/** Wall-kick offsets tried when a rotation is blocked. */
const WALL_KICK_OFFSETS = [0, -1, 1, -2, 2];

/**
 * Attempts to rotate a piece, applying simple wall kicks on collision.
 * @param {object} piece - Active piece
 * @param {number} direction - 1 for CW, -1 for CCW
 * @param {(shape: number[][], x: number, y: number) => boolean} canPlace - Collision callback
 * @returns {{ rotated: boolean, piece: object }}
 */
function tryRotate(piece, direction, canPlace) {
  const newRotation = nextRotation(piece.rotation, direction);
  const shape = SHAPES[piece.type][newRotation];

  for (const offset of WALL_KICK_OFFSETS) {
    const testX = piece.x + offset;
    if (canPlace(shape, testX, piece.y)) {
      return {
        rotated: true,
        piece: { ...piece, x: testX, rotation: newRotation },
      };
    }
  }

  return { rotated: false, piece };
}
