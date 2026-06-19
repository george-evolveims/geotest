/**
 * Core game state machine and piece movement logic.
 */

/** @typedef {'idle'|'playing'|'paused'|'gameOver'} GameState */

/**
 * Creates the full game state object.
 * @returns {object} Mutable game state
 */
function createGame() {
  return {
    state: /** @type {GameState} */ ('idle'),
    grid: createBoard(),
    piece: null,
    nextPiece: createPiece(),
    scoreState: createScoreState(),
    dropAccumulator: 0,
    lockDelay: 0,
    /** Final score from the last completed game; shown on home screen. */
    lastFinalScore: null,
  };
}

/**
 * Resets the board and score for a new game.
 * @param {object} game - Game state to reset
 */
function startGame(game) {
  game.state = 'playing';
  game.grid = createBoard();
  game.scoreState = createScoreState();
  game.dropAccumulator = 0;
  game.lockDelay = 0;
  game.lastFinalScore = null;
  game.nextPiece = createPiece();
  spawnNextPiece(game);
}

/**
 * Returns the player to the home screen.
 * @param {object} game - Game state
 * @param {boolean} [fromGameOver=false] - True when the game ended naturally
 */
function returnToHome(game, fromGameOver = false) {
  game.lastFinalScore = fromGameOver ? game.scoreState.score : null;
  game.state = 'idle';
  game.piece = null;
}

/**
 * Spawns the next piece; sets gameOver if spawn is blocked.
 * @param {object} game - Game state
 */
function spawnNextPiece(game) {
  game.piece = game.nextPiece;
  game.nextPiece = createPiece();
  if (!canPlacePiece(game.grid, game.piece)) {
    game.state = 'gameOver';
  }
}

/**
 * Toggles pause when currently playing or paused.
 * @param {object} game - Game state
 */
function togglePause(game) {
  if (game.state === 'playing') {
    game.state = 'paused';
  } else if (game.state === 'paused') {
    game.state = 'playing';
  }
}

/**
 * Attempts to move the active piece by (dx, dy).
 * @param {object} game - Game state
 * @param {number} dx - Column delta
 * @param {number} dy - Row delta
 * @returns {boolean} Whether the move succeeded
 */
function tryMove(game, dx, dy) {
  const piece = game.piece;
  const shape = getShape(piece);
  const newX = piece.x + dx;
  const newY = piece.y + dy;
  if (canPlaceShape(game.grid, shape, newX, newY)) {
    game.piece = { ...piece, x: newX, y: newY };
    return true;
  }
  return false;
}

/**
 * Locks the current piece, updates score, and spawns the next one.
 * @param {object} game - Game state
 */
function settlePiece(game) {
  const cleared = lockPiece(game.grid, game.piece);
  addLineClearPoints(game.scoreState, cleared);
  spawnNextPiece(game);
}

/**
 * Drops the piece one row via gravity or soft drop.
 * @param {object} game - Game state
 * @param {boolean} [isSoftDrop=false] - Whether this is a player soft drop
 * @returns {boolean} True if piece moved down
 */
function dropPiece(game, isSoftDrop = false) {
  if (tryMove(game, 0, 1)) {
    if (isSoftDrop) {
      addSoftDropPoints(game.scoreState, 1);
    }
    return true;
  }
  settlePiece(game);
  return false;
}

/**
 * Instantly drops the piece to the ghost position.
 * @param {object} game - Game state
 */
function hardDrop(game) {
  const ghostY = getGhostY(game.grid, game.piece);
  const cells = ghostY - game.piece.y;
  if (cells > 0) {
    game.piece = { ...game.piece, y: ghostY };
    addHardDropPoints(game.scoreState, cells);
  }
  settlePiece(game);
}

/**
 * Processes a single queued input action.
 * @param {object} game - Game state
 * @param {string} action - Action name from input queue
 */
function handleAction(game, action) {
  if (action === 'start') {
    if (game.state === 'idle') {
      startGame(game);
    }
    return;
  }

  if (action === 'home') {
    if (game.state === 'playing' || game.state === 'paused') {
      returnToHome(game);
    }
    return;
  }

  if (game.state !== 'playing' || !game.piece) return;

  switch (action) {
    case 'moveLeft':
      tryMove(game, -1, 0);
      break;
    case 'moveRight':
      tryMove(game, 1, 0);
      break;
    case 'softDrop':
      dropPiece(game, true);
      break;
    case 'rotateCW': {
      const canPlace = makeCanPlace(game.grid);
      const result = tryRotate(game.piece, 1, canPlace);
      if (result.rotated) game.piece = result.piece;
      break;
    }
    case 'rotateCCW': {
      const canPlace = makeCanPlace(game.grid);
      const result = tryRotate(game.piece, -1, canPlace);
      if (result.rotated) game.piece = result.piece;
      break;
    }
    case 'hardDrop':
      hardDrop(game);
      break;
    case 'pause':
      togglePause(game);
      break;
    default:
      break;
  }
}

/**
 * Advances gravity based on elapsed time.
 * @param {object} game - Game state
 * @param {number} deltaMs - Milliseconds since last frame
 */
function updateGravity(game, deltaMs) {
  if (game.state !== 'playing' || !game.piece) return;

  const interval = getDropInterval(game.scoreState.level);
  game.dropAccumulator += deltaMs;

  while (game.dropAccumulator >= interval) {
    game.dropAccumulator -= interval;
    dropPiece(game, false);
    if (game.state !== 'playing') break;
  }
}

/**
 * Returns ghost Y for rendering.
 * @param {object} game - Game state
 * @returns {number|null}
 */
function getGameGhostY(game) {
  if (!game.piece) return null;
  return getGhostY(game.grid, game.piece);
}
