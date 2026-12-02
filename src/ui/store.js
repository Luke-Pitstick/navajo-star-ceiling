// A very small observable store. All UI state lives here; components subscribe to the slices
// they draw and call set() to change state. No framework.

/**
 * @template T
 * @param {T} initial
 */
export function createStore(initial) {
  let state = { ...initial };
  const listeners = new Set();

  return {
    /** @returns {T} */
    get: () => state,

    /** Shallow-merge a patch (or the result of fn(state)) and notify subscribers. */
    set(patch) {
      const next = typeof patch === 'function' ? patch(state) : patch;
      const prev = state;
      state = { ...state, ...next };
      for (const fn of [...listeners]) fn(state, prev);
    },

    /**
     * Subscribe. With a selector, the handler only runs when the selected value changes
     * (compared with Object.is). The handler is called once immediately.
     */
    subscribe(handler, selector) {
      if (!selector) {
        const fn = (s, p) => handler(s, p);
        listeners.add(fn);
        handler(state, state);
        return () => listeners.delete(fn);
      }
      let last = selector(state);
      const fn = (s) => {
        const value = selector(s);
        if (Object.is(value, last)) return;
        const before = last;
        last = value;
        handler(value, before, s);
      };
      listeners.add(fn);
      handler(last, undefined, state);
      return () => listeners.delete(fn);
    },
  };
}

/** The UI's initial state. */
export const initialState = {
  /** 'intro' (title screen), 'explore' (free use), 'failed' (no WebGL) */
  phase: 'intro',
  ready: false,
  loadProgress: 0,
  /** Index into content.tour, or -1 when the walk is not running. */
  tourIndex: -1,
  /** True once the visitor has clicked the POI a waitForPoi step asks for. */
  tourStepDone: false,
  /** Id of the POI whose field note is open. */
  openPoi: null,
  /** Id the scene reports as focused. */
  focusedPoi: null,
  /** Highlight set by the walk; journal hover restores to this. */
  baseHighlight: null,
  time: null,
  timeLapse: false,
  ceiling: 1,
  journalOpen: false,
  skyOpen: false,
  /** Name of the open modal dialog, or null. */
  modal: null,
  narrow: false,
};
