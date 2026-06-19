/**
 * Canvas rendering for the playfield, ghost piece, and next-piece preview.
 */

/**
 * Draws a single block cell with highlight and shadow edges.
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} x - Pixel X of cell top-left
 * @param {number} y - Pixel Y of cell top-left
 * @param {number} size - Cell size in pixels
 * @param {number} colorIndex - Palette index (1–7)
 * @param {number} [alpha=1] - Opacity (0–1)
 */
function drawBlock(ctx, x, y, size, colorIndex, alpha = 1) {
  const fill = COLORS[colorIndex];
  const dark = COLORS_DARK[colorIndex];
  const pad = 1;

  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.fillRect(x + pad, y + pad, size - pad * 2, size - pad * 2);

  ctx.fillStyle = dark;
  ctx.fillRect(x + pad, y + pad, size - pad * 2, 3);
  ctx.fillRect(x + pad, y + pad, 3, size - pad * 2);

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + pad, y + size - pad - 3, size - pad * 2, 3);
  ctx.fillRect(x + size - pad - 3, y + pad, 3, size - pad * 2);

  ctx.globalAlpha = 1;
}

/**
 * Draws the locked board cells (visible rows only).
 * @param {CanvasRenderingContext2D} ctx - Main canvas context
 * @param {number[][]} grid - Board grid
 */
function drawBoard(ctx, grid) {
  for (let row = HIDDEN_ROWS; row < grid.length; row++) {
    for (let col = 0; col < COLS; col++) {
      const colorIndex = grid[row][col];
      if (colorIndex) {
        const x = col * CELL_SIZE;
        const y = (row - HIDDEN_ROWS) * CELL_SIZE;
        drawBlock(ctx, x, y, CELL_SIZE, colorIndex);
      }
    }
  }
}

/**
 * Draws faint grid lines over the playfield.
 * @param {CanvasRenderingContext2D} ctx - Main canvas context
 */
function drawGrid(ctx) {
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let col = 0; col <= COLS; col++) {
    ctx.beginPath();
    ctx.moveTo(col * CELL_SIZE + 0.5, 0);
    ctx.lineTo(col * CELL_SIZE + 0.5, ROWS * CELL_SIZE);
    ctx.stroke();
  }
  for (let row = 0; row <= ROWS; row++) {
    ctx.beginPath();
    ctx.moveTo(0, row * CELL_SIZE + 0.5);
    ctx.lineTo(COLS * CELL_SIZE, row * CELL_SIZE + 0.5);
    ctx.stroke();
  }
}

/**
 * Draws an active or ghost piece on the main canvas.
 * @param {CanvasRenderingContext2D} ctx - Main canvas context
 * @param {object} piece - Piece to draw
 * @param {number|null} ghostY - If set, draw at this Y as semi-transparent ghost
 */
function drawPiece(ctx, piece, ghostY = null) {
  const drawY = ghostY !== null ? ghostY : piece.y;
  const alpha = ghostY !== null ? 0.25 : 1;

  for (const { row, col } of getCells(piece)) {
    const boardRow = drawY + row;
    if (boardRow < HIDDEN_ROWS) continue;
    const x = (piece.x + col) * CELL_SIZE;
    const y = (boardRow - HIDDEN_ROWS) * CELL_SIZE;
    drawBlock(ctx, x, y, CELL_SIZE, piece.colorIndex, alpha);
  }
}

/**
 * Renders the full playfield frame.
 * @param {HTMLCanvasElement} canvas - Main game canvas
 * @param {object} game - Current game state
 * @param {number|null} ghostY - Ghost piece row
 * @param {boolean} showGhost - Whether to draw the ghost piece preview
 */
function renderGame(canvas, game, ghostY, showGhost) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBoard(ctx, game.grid);
  drawGrid(ctx);

  if (game.piece && game.state !== 'idle') {
    if (showGhost && ghostY !== null && ghostY !== game.piece.y) {
      drawPiece(ctx, game.piece, ghostY);
    }
    drawPiece(ctx, game.piece);
  }
}

/**
 * Renders the next-piece preview on the sidebar canvas.
 * @param {HTMLCanvasElement} canvas - Next-piece preview canvas
 * @param {object|null} nextPiece - Upcoming piece
 */
function renderNextPiece(canvas, nextPiece) {
  const ctx = canvas.getContext('2d');
  const size = 24;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!nextPiece) return;

  const cells = getCells(nextPiece);
  const minCol = Math.min(...cells.map((c) => c.col));
  const maxCol = Math.max(...cells.map((c) => c.col));
  const minRow = Math.min(...cells.map((c) => c.row));
  const maxRow = Math.max(...cells.map((c) => c.row));
  const pieceW = (maxCol - minCol + 1) * size;
  const pieceH = (maxRow - minRow + 1) * size;
  const offsetX = (canvas.width - pieceW) / 2 - minCol * size;
  const offsetY = (canvas.height - pieceH) / 2 - minRow * size;

  for (const { row, col } of cells) {
    drawBlock(
      ctx,
      col * size + offsetX,
      row * size + offsetY,
      size,
      nextPiece.colorIndex
    );
  }
}

/**
 * Updates the paused overlay visibility and text.
 * @param {HTMLElement} overlay - Overlay container
 * @param {HTMLElement} titleEl - Overlay title
 * @param {HTMLElement} messageEl - Overlay message
 * @param {string} state - Current game state
 */
function updateOverlay(overlay, titleEl, messageEl, state) {
  if (state !== 'paused') {
    overlay.classList.add('hidden');
    return;
  }

  overlay.classList.remove('hidden');
  titleEl.textContent = 'Paused';
  messageEl.textContent = 'Press P to resume';
}
