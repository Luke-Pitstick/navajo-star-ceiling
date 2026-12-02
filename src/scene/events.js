/** Minimal event emitter. Handler errors are reported but never break the render loop. */
export function createEmitter() {
  const handlers = new Map();

  function on(event, handler) {
    if (!handlers.has(event)) handlers.set(event, new Set());
    handlers.get(event).add(handler);
    return () => handlers.get(event)?.delete(handler);
  }

  function emit(event, payload) {
    const set = handlers.get(event);
    if (!set) return;
    for (const handler of [...set]) {
      try {
        handler(payload);
      } catch (error) {
        console.error(`[scene] "${event}" handler failed`, error);
      }
    }
  }

  function clear() {
    handlers.clear();
  }

  return { on, emit, clear };
}

/** Calls fn at most once per intervalMs (leading edge plus a trailing call). */
export function throttle(fn, intervalMs) {
  let last = -Infinity;
  let timer = null;
  let pendingArgs = null;
  const throttled = (...args) => {
    const now = performance.now();
    if (now - last >= intervalMs) {
      last = now;
      fn(...args);
      return;
    }
    pendingArgs = args;
    if (timer) return;
    timer = setTimeout(() => {
      timer = null;
      last = performance.now();
      fn(...pendingArgs);
    }, intervalMs - (now - last));
  };
  throttled.cancel = () => {
    clearTimeout(timer);
    timer = null;
  };
  return throttled;
}
