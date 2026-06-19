/**
 * Keyboard input handling with action queue for the game loop.
 */

/** @typedef {'moveLeft'|'moveRight'|'softDrop'|'rotateCW'|'rotateCCW'|'hardDrop'|'pause'|'start'|'home'} GameAction */

/** Actions that repeat when a key is held down. */
const REPEATABLE = new Set(['moveLeft', 'moveRight', 'softDrop']);

/** Initial delay before key repeat starts (ms). */
const REPEAT_DELAY = 170;

/** Interval between repeated actions while held (ms). */
const REPEAT_INTERVAL = 50;

/**
 * Creates an input manager that queues game actions from keyboard events.
 * @returns {object} Input manager API
 */
function createInput() {
  /** @type {GameAction[]} */
  const queue = [];

  /** @type {Map<string, GameAction>} */
  const keyMap = new Map([
    ['ArrowLeft', 'moveLeft'],
    ['ArrowRight', 'moveRight'],
    ['ArrowDown', 'softDrop'],
    ['ArrowUp', 'rotateCW'],
    ['x', 'rotateCW'],
    ['X', 'rotateCW'],
    ['z', 'rotateCCW'],
    ['Z', 'rotateCCW'],
    [' ', 'hardDrop'],
    ['p', 'pause'],
    ['P', 'pause'],
    ['Enter', 'start'],
    ['Escape', 'home'],
  ]);

  /** Tracks held keys for repeat: key -> { action, lastFire } */
  const held = new Map();

  /**
   * Enqueues an action if not already queued (prevents duplicate presses).
   * @param {GameAction} action
   */
  function enqueue(action) {
    if (!queue.includes(action)) {
      queue.push(action);
    }
  }

  /**
   * Handles keydown: maps to action and starts repeat tracking.
   * @param {KeyboardEvent} event
   */
  function onKeyDown(event) {
    const action = keyMap.get(event.key);
    if (!action) return;

    if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].includes(event.key)) {
      event.preventDefault();
    }

    enqueue(action);

    if (REPEATABLE.has(action) && !held.has(event.key)) {
      held.set(event.key, { action, lastFire: performance.now() });
    }
  }

  /**
   * Handles keyup: stops repeat tracking for released key.
   * @param {KeyboardEvent} event
   */
  function onKeyUp(event) {
    held.delete(event.key);
  }

  /**
   * Processes held-key repeats; call once per frame from the game loop.
   * @param {number} now - Current timestamp from performance.now()
   */
  function processRepeats(now) {
    for (const [key, { action, lastFire }] of held.entries()) {
      const elapsed = now - lastFire;
      const threshold = elapsed < REPEAT_DELAY ? REPEAT_DELAY : REPEAT_INTERVAL;
      if (elapsed >= threshold) {
        enqueue(action);
        held.set(key, { action, lastFire: now });
      }
    }
  }

  /** @returns {GameAction[]} All queued actions (cleared after read) */
  function consumeQueue() {
    const actions = [...queue];
    queue.length = 0;
    return actions;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return {
    consumeQueue,
    processRepeats,
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    },
  };
}
