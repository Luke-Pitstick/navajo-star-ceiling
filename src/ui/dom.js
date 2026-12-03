// Tiny DOM helpers. Content text is always set with textContent, never parsed as HTML.

/**
 * Create an element.
 * h('button', { class: 'tab', type: 'button', onClick: fn, dataset: { poi: id } }, 'Label', child)
 * Props: class, text, dataset, style (object), on<Event> handlers, boolean attributes, other attributes.
 */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'text') el.textContent = value;
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key === 'style') Object.assign(el.style, value);
    else if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value === true) el.setAttribute(key, '');
    else el.setAttribute(key, String(value));
  }
  append(el, children);
  return el;
}

/** Append children (nodes, strings, arrays, null) to an element. */
export function append(el, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}

/**
 * Text with any email addresses in it turned into mailto links. Returns children for h().
 * @param {string} text
 */
export function withEmailLinks(text) {
  return String(text || '')
    .split(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/)
    .map((part, i) => (i % 2 ? h('a', { href: `mailto:${part}`, text: part }) : part))
    .filter(Boolean);
}

/** Replace all children. */
export function replace(el, ...children) {
  el.replaceChildren();
  return append(el, children);
}

/**
 * Parse a trusted, hard-coded SVG string (our own icons only, never content) into a node.
 * @param {string} markup
 */
export function svg(markup) {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstElementChild;
}

/**
 * Display form of a Diné Bizaad string: Unicode NFC only (canonically identical text, so
 * precomposed letters are used where they exist). Every character, including the glottal
 * stop, is otherwise shown exactly as written in the content.
 * @param {string} text
 */
export function navajoText(text) {
  return String(text || '').normalize('NFC');
}

/** A span with lang="nv" for a Navajo name. */
export function nv(text, className = 'nv') {
  return h('span', { class: className, lang: 'nv', text: navajoText(text) });
}

/** Resolve an image path from content against the site base. */
export function assetUrl(src) {
  if (!src) return '';
  if (/^(https?:|data:|blob:)/.test(src)) return src;
  return `${import.meta.env.BASE_URL}${src.replace(/^\//, '')}`;
}

let shape = 0;
/**
 * An inked paper tab button. Neighbouring tabs get different hand-cut shapes.
 * tone: 'paper' (on the dark scene), 'light' (on a paper panel), 'red' (the main action).
 */
export function tab(props = {}, ...children) {
  shape = (shape + 1) % 3;
  const { tone = 'paper', class: extra = '', ...rest } = props;
  return h(
    'button',
    { type: 'button', class: `tab tab--${tone}${extra ? ` ${extra}` : ''}`, 'data-shape': String(shape), ...rest },
    ...children,
  );
}

let uid = 0;
/** Unique id for aria wiring. */
export function uniqueId(prefix = 'ui') {
  uid += 1;
  return `${prefix}-${uid}`;
}

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True when keyboard focus is in a control that uses arrow keys or typing itself. */
export function isTextControl(el) {
  if (!el || el === document.body) return false;
  if (el.isContentEditable) return true;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

/** Elements that can take keyboard focus inside a container. */
export function focusableIn(container) {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'summary',
    '[tabindex]:not([tabindex="-1"])',
  ].join(',');
  return [...container.querySelectorAll(selector)].filter(
    (el) => !el.closest('[inert]') && el.getClientRects().length > 0,
  );
}
