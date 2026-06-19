/**
 * Score tracking, level progression, and localStorage high-score management.
 */

/**
 * Creates a fresh score state for a new game.
 * @returns {{ score: number, lines: number, level: number }}
 */
function createScoreState() {
  return { score: 0, lines: 0, level: 0 };
}

/**
 * Computes gravity drop interval in ms for the current level.
 * @param {number} level - Current level (0-based)
 * @returns {number} Milliseconds between automatic drops
 */
function getDropInterval(level) {
  return Math.max(MIN_DROP_MS, BASE_DROP_MS - level * DROP_MS_PER_LEVEL);
}

/**
 * Adds soft-drop points for manually moving a piece down.
 * @param {{ score: number }} state - Mutable score state
 * @param {number} cells - Number of cells dropped
 */
function addSoftDropPoints(state, cells) {
  state.score += cells * SOFT_DROP_POINTS;
}

/**
 * Adds hard-drop points and returns total cells dropped.
 * @param {{ score: number }} state - Mutable score state
 * @param {number} cells - Number of cells dropped
 */
function addHardDropPoints(state, cells) {
  state.score += cells * HARD_DROP_POINTS;
}

/**
 * Updates score and level after line clears.
 * @param {{ score: number, lines: number, level: number }} state - Mutable score state
 * @param {number} cleared - Number of lines cleared (0–4)
 */
function addLineClearPoints(state, cleared) {
  if (cleared <= 0) return;
  state.score += LINE_CLEAR_POINTS[cleared] * (state.level + 1);
  state.lines += cleared;
  state.level = Math.floor(state.lines / LINES_PER_LEVEL);
}

/**
 * Loads high scores from localStorage.
 * @returns {{ initials: string, score: number, date: string }[]}
 */
function loadHighScores() {
  try {
    const raw = localStorage.getItem(HIGH_SCORES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Persists high scores to localStorage.
 * @param {{ initials: string, score: number, date: string }[]} scores - Score list
 */
function saveHighScores(scores) {
  localStorage.setItem(HIGH_SCORES_KEY, JSON.stringify(scores));
}

/**
 * Checks whether a score qualifies for the high-score board.
 * @param {number} score - Final game score
 * @returns {boolean}
 */
function qualifiesForHighScore(score) {
  const scores = loadHighScores();
  if (scores.length < MAX_HIGH_SCORES) return score > 0;
  return score > scores[scores.length - 1].score;
}

/**
 * Inserts a new high score, sorts descending, and trims to top N.
 * @param {string} initials - Player initials (up to 3 chars)
 * @param {number} score - Final score
 * @returns {{ initials: string, score: number, date: string }[]} Updated list
 */
function addHighScore(initials, score) {
  const date = new Date().toISOString().slice(0, 10);
  const entry = {
    initials: initials.toUpperCase().slice(0, 3) || '???',
    score,
    date,
  };
  const scores = [...loadHighScores(), entry]
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_HIGH_SCORES);
  saveHighScores(scores);
  return scores;
}

/**
 * Renders the high-score table body in the DOM.
 * @param {HTMLElement} tbody - Table body element
 */
function renderHighScoreTable(tbody) {
  const scores = loadHighScores();
  tbody.innerHTML = '';

  for (let i = 0; i < MAX_HIGH_SCORES; i++) {
    const row = document.createElement('tr');
    const entry = scores[i];
    if (entry) {
      row.innerHTML = `
        <td>${i + 1}</td>
        <td>${entry.initials}</td>
        <td>${entry.score.toLocaleString()}</td>
        <td>${entry.date}</td>
      `;
    } else {
      row.innerHTML = `
        <td>${i + 1}</td>
        <td>—</td>
        <td>—</td>
        <td>—</td>
      `;
    }
    tbody.appendChild(row);
  }
}

/**
 * Updates the score/level/lines display in the sidebar.
 * @param {{ score: number, lines: number, level: number }} state - Current score state
 * @param {HTMLElement} scoreEl - Score value element
 * @param {HTMLElement} linesEl - Lines value element
 * @param {HTMLElement} levelEl - Level value element
 */
function updateScoreDisplay(state, scoreEl, linesEl, levelEl) {
  scoreEl.textContent = state.score.toLocaleString();
  linesEl.textContent = String(state.lines);
  levelEl.textContent = String(state.level);
}
