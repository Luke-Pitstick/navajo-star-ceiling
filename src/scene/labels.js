// POI labels: one <button> per POI inside the label layer (DOM per the contract), moved
// every frame with a translate3d transform. Styling belongs to the UI's CSS.

const STATE_CLASSES = ['is-hover', 'is-active', 'is-highlighted', 'is-dimmed', 'is-hidden'];

/**
 * @param {{layer:HTMLElement, pois:import('../contract.js').Poi[], offset:{x:number,y:number},
 *   onClick:(id:string)=>void, onHover:(id:string|null)=>void}} opts
 */
export function createLabels({ layer, pois, offset, onClick, onHover }) {
  const labels = new Map();
  const cleanups = [];

  for (const poi of pois) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `poi-label poi-label--${poi.layer} is-hidden`;
    button.dataset.poi = poi.id;
    const navajo = document.createElement('span');
    navajo.className = 'poi-label__navajo';
    navajo.textContent = poi.navajoName ?? '';
    const english = document.createElement('span');
    english.className = 'poi-label__english';
    english.textContent = poi.englishName ?? '';
    button.append(navajo, english);
    // Positioning only; everything visual is left to the UI stylesheet.
    Object.assign(button.style, { position: 'absolute', left: '0px', top: '0px', pointerEvents: 'none', willChange: 'transform' });
    button.tabIndex = -1;
    button.setAttribute('aria-hidden', 'true');

    const click = (event) => {
      event.stopPropagation();
      onClick(poi.id);
    };
    const enter = () => onHover(poi.id);
    const leave = () => onHover(null);
    const stop = (event) => event.stopPropagation();
    button.addEventListener('click', click);
    button.addEventListener('pointerenter', enter);
    button.addEventListener('pointerleave', leave);
    button.addEventListener('focus', enter);
    button.addEventListener('blur', leave);
    button.addEventListener('pointerdown', stop);
    cleanups.push(() => button.remove());

    layer.appendChild(button);
    labels.set(poi.id, { button, x: NaN, y: NaN, flags: { 'is-hidden': true } });
  }

  /**
   * @param {string} id
   * @param {{visible:boolean, x:number, y:number, hover:boolean, active:boolean,
   *   highlighted:boolean, dimmed:boolean, above?:boolean}} s  x, y in layer CSS px of the
   *   anchor; above = place the label above the anchor (e.g. for objects on the horizon)
   */
  function set(id, s) {
    const label = labels.get(id);
    if (!label) return;
    const flags = {
      'is-hover': s.hover,
      'is-active': s.active,
      'is-highlighted': s.highlighted,
      'is-dimmed': s.dimmed,
      'is-hidden': !s.visible,
    };
    for (const cls of STATE_CLASSES) {
      if (Boolean(label.flags[cls]) !== flags[cls]) label.button.classList.toggle(cls, flags[cls]);
    }
    if (label.flags['is-hidden'] !== flags['is-hidden']) {
      label.button.style.pointerEvents = s.visible ? 'auto' : 'none';
      label.button.tabIndex = s.visible ? 0 : -1;
      if (s.visible) label.button.removeAttribute('aria-hidden');
      else label.button.setAttribute('aria-hidden', 'true');
    }
    label.flags = flags;
    if (s.visible) {
      const above = Boolean(s.above);
      const x = Math.round((s.x + offset.x) * 2) / 2;
      const y = Math.round((s.y + (above ? -offset.y : offset.y)) * 2) / 2;
      if (x !== label.x || y !== label.y || above !== label.above) {
        label.button.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, ${above ? '-100%' : '0'})`;
        label.x = x;
        label.y = y;
        label.above = above;
      }
    }
  }

  function dispose() {
    cleanups.forEach((fn) => fn());
    labels.clear();
  }

  return { set, dispose };
}
