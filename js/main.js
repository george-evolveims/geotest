/**

 * Application entry point: game loop, DOM wiring, and UI events.

 */



/** DOM — home screen */

const homeScreen = document.getElementById('home-screen');

const gameScreen = document.getElementById('game-screen');

const homeTitle = document.getElementById('home-title');

const homeSubtitle = document.getElementById('home-subtitle');

const homeFinalScore = document.getElementById('home-final-score');

const homeInitialsSection = document.getElementById('home-initials-section');

const homeInitialsInput = document.getElementById('home-initials-input');

const homeSaveScoreBtn = document.getElementById('home-save-score-btn');

const homeNewGameBtn = document.getElementById('home-new-game-btn');

const homeHighScoresBody = document.getElementById('home-high-scores-body');

const ghostToggleHome = document.getElementById('ghost-toggle-home');

const ghostToggleGame = document.getElementById('ghost-toggle-game');



/** DOM — game screen */

const gameCanvas = document.getElementById('game-canvas');

const nextCanvas = document.getElementById('next-canvas');

const overlay = document.getElementById('overlay');

const overlayTitle = document.getElementById('overlay-title');

const overlayMessage = document.getElementById('overlay-message');

const scoreEl = document.getElementById('score-value');

const linesEl = document.getElementById('lines-value');

const levelEl = document.getElementById('level-value');



const game = createGame();

const input = createInput();



let lastTime = performance.now();

let pendingHighScore = false;

/** Whether the ghost piece landing preview is drawn. */

let showGhostPiece = true;



/**

 * Loads ghost-piece visibility from localStorage (default: on).

 * @returns {boolean}

 */

function loadGhostSetting() {

  try {

    const stored = localStorage.getItem(GHOST_PIECE_KEY);

    if (stored === null) return true;

    return stored === 'true';

  } catch {

    return true;

  }

}



/**

 * Persists ghost-piece visibility to localStorage.

 * @param {boolean} enabled - True to show ghost piece

 */

function saveGhostSetting(enabled) {

  try {

    localStorage.setItem(GHOST_PIECE_KEY, String(enabled));

  } catch {

    /* ignore storage errors */

  }

}



/**

 * Syncs both ghost toggles and the in-memory setting.

 * @param {boolean} enabled - True to show ghost piece

 */

function setGhostPieceEnabled(enabled) {

  showGhostPiece = enabled;

  ghostToggleHome.checked = enabled;

  ghostToggleGame.checked = enabled;

  saveGhostSetting(enabled);

}



/**

 * Refreshes home screen content (score, high-score form, table).

 */

function updateHomeScreen() {

  renderHighScoreTable(homeHighScoresBody);



  const justFinished = game.lastFinalScore !== null;



  if (justFinished) {

    homeTitle.textContent = 'Game Over';

    homeSubtitle.textContent = 'Thanks for playing! Review scores or start a new game.';

    homeFinalScore.textContent = `Final score: ${game.lastFinalScore.toLocaleString()}`;

    homeFinalScore.classList.remove('hidden');



    pendingHighScore = qualifiesForHighScore(game.lastFinalScore);

    if (pendingHighScore) {

      homeInitialsSection.classList.remove('hidden');

      homeInitialsInput.value = '';

    } else {

      homeInitialsSection.classList.add('hidden');

    }

  } else {

    homeTitle.textContent = 'Welcome';

    homeSubtitle.textContent = 'Stack blocks, clear lines, beat your high score.';

    homeFinalScore.classList.add('hidden');

    homeInitialsSection.classList.add('hidden');

    pendingHighScore = false;

  }

}



/**

 * Shows the home screen and hides the active game view.

 */

function showHomeScreen() {

  homeScreen.classList.remove('hidden');

  gameScreen.classList.add('hidden');

  updateHomeScreen();

}



/**

 * Shows the game view and hides the home screen.

 */

function showGameView() {

  homeScreen.classList.add('hidden');

  gameScreen.classList.remove('hidden');

}



/**

 * Starts a new game from the home screen.

 */

function onNewGame() {

  if (pendingHighScore && homeInitialsInput.value.trim()) {

    onSaveScore();

  }

  handleAction(game, 'start');

  showGameView();

}



/**

 * Saves a qualifying high score from the home screen.

 */

function onSaveScore() {

  if (!pendingHighScore || game.lastFinalScore === null) return;

  addHighScore(homeInitialsInput.value, game.lastFinalScore);

  renderHighScoreTable(homeHighScoresBody);

  homeInitialsSection.classList.add('hidden');

  pendingHighScore = false;

}



/** Wire UI events */

homeNewGameBtn.addEventListener('click', onNewGame);

homeSaveScoreBtn.addEventListener('click', onSaveScore);



homeInitialsInput.addEventListener('keydown', (event) => {

  if (event.key === 'Enter') {

    onSaveScore();

  }

});



ghostToggleHome.addEventListener('change', () => {

  setGhostPieceEnabled(ghostToggleHome.checked);

});



ghostToggleGame.addEventListener('change', () => {

  setGhostPieceEnabled(ghostToggleGame.checked);

});



/** Initialize settings and home screen */

setGhostPieceEnabled(loadGhostSetting());

showHomeScreen();



/**

 * Main animation frame loop.

 * @param {number} now - Current timestamp

 */

function loop(now) {

  const deltaMs = now - lastTime;

  lastTime = now;



  input.processRepeats(now);

  const actions = input.consumeQueue();

  const wasGameOver = game.state === 'gameOver';



  for (const action of actions) {

    if (action === 'start' && game.state === 'idle') {

      onNewGame();

      continue;

    }

    if (action === 'home' && (game.state === 'playing' || game.state === 'paused')) {

      returnToHome(game, false);

      showHomeScreen();

      continue;

    }

    handleAction(game, action);

  }



  if (!wasGameOver && game.state === 'gameOver') {

    returnToHome(game, true);

    showHomeScreen();

  }



  updateGravity(game, deltaMs);



  if (!homeScreen.classList.contains('hidden')) {

    requestAnimationFrame(loop);

    return;

  }



  const ghostY = showGhostPiece ? getGameGhostY(game) : null;

  renderGame(gameCanvas, game, ghostY, showGhostPiece);

  renderNextPiece(nextCanvas, game.nextPiece);

  updateScoreDisplay(game.scoreState, scoreEl, linesEl, levelEl);

  updateOverlay(overlay, overlayTitle, overlayMessage, game.state);



  requestAnimationFrame(loop);

}



requestAnimationFrame(loop);

