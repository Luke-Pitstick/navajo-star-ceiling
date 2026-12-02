// Frame-driven tweens. A tween is advanced by the render loop (update(dtMs)) so that it pauses
// with rendering. Cancelling a tween resolves its promise; it never rejects.

export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const linear = (t) => t;

export function createTweens() {
  const active = new Set();

  /**
   * @param {{durationMs:number, delayMs?:number, ease?:(t:number)=>number,
   *   onUpdate:(e:number, t:number)=>void, onDone?:()=>void}} spec
   */
  function start({ durationMs, delayMs = 0, ease = easeInOutCubic, onUpdate, onDone }) {
    let resolve;
    const promise = new Promise((r) => (resolve = r));
    const tween = { elapsed: -delayMs, durationMs: Math.max(0, durationMs), ease, onUpdate, onDone, resolve, done: false };
    tween.cancel = () => finish(tween, false);
    tween.complete = () => {
      if (tween.done) return;
      tween.onUpdate(1, 1);
      finish(tween, true);
    };
    tween.promise = promise;
    active.add(tween);
    if (tween.durationMs === 0 && delayMs === 0) tween.complete();
    return tween;
  }

  function finish(tween, completed) {
    if (tween.done) return;
    tween.done = true;
    active.delete(tween);
    if (completed) tween.onDone?.();
    tween.resolve();
  }

  function update(dtMs) {
    for (const tween of [...active]) {
      tween.elapsed += dtMs;
      if (tween.elapsed < 0) continue;
      const t = tween.durationMs === 0 ? 1 : Math.min(1, tween.elapsed / tween.durationMs);
      tween.onUpdate(tween.ease(t), t);
      if (t >= 1) finish(tween, true);
    }
  }

  function cancelAll() {
    for (const tween of [...active]) tween.cancel();
  }

  return { start, update, cancelAll };
}
