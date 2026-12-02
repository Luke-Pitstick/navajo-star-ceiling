// Shared accessible dialog built on the native <dialog> element: modal (the rest of the page is
// inert), labelled by its heading, Escape and the backdrop close it, focus returns to the opener.

import { h, tab, uniqueId, focusableIn } from './dom.js';
import { icon } from './icons.js';
import { attachPaper } from './paper.js';

/**
 * @param {object} ctx  UI context (store is used to report the open modal).
 * @param {{name:string, title:string, className?:string, seed?:number, closeLabel?:string}} opts
 * @returns {{dialog:HTMLDialogElement, body:HTMLElement, heading:HTMLElement, open:(opener?:Element)=>void, close:()=>void}}
 */
export function createModal(ctx, { name, title, className = '', seed = 11, closeLabel = 'Close' }) {
  const headingId = uniqueId('dlg');
  const heading = h('h2', { class: 'dialog__title', id: headingId, tabindex: '-1', text: title });
  const closeButton = tab(
    { tone: 'light', class: 'dialog__close', onClick: () => close() },
    icon('close'),
    h('span', { text: closeLabel }),
  );
  const body = h('div', { class: 'dialog__body' });
  const sheet = h('div', { class: 'dialog__sheet' }, h('header', { class: 'dialog__head' }, heading, closeButton), body);
  const dialog = h('dialog', { class: `dialog ${className}`.trim(), 'aria-labelledby': headingId }, sheet);
  ctx.root.append(dialog);
  // Dialogs are for reading, so no soot smudges behind the text.
  attachPaper(sheet, { seed, shadow: 8, smudges: false });

  let opener = null;

  dialog.addEventListener('cancel', (e) => {
    // Escape: close through our own path so state and focus stay in sync.
    e.preventDefault();
    close();
  });
  dialog.addEventListener('click', (e) => {
    // A click on the backdrop lands on the <dialog> element itself, outside the sheet.
    if (e.target === dialog) close();
  });
  dialog.addEventListener('keydown', (e) => {
    // Keep Tab inside the dialog (browser chrome aside, the page behind is already inert).
    if (e.key !== 'Tab') return;
    const items = focusableIn(dialog);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      last.focus();
      e.preventDefault();
    } else if (!e.shiftKey && document.activeElement === last) {
      first.focus();
      e.preventDefault();
    }
  });

  function open(from) {
    if (dialog.open) return;
    opener = from || document.activeElement;
    dialog.showModal();
    body.scrollTop = 0;
    heading.focus({ preventScroll: true });
    ctx.store.set({ modal: name });
  }

  function close() {
    if (!dialog.open) return;
    dialog.close();
    if (ctx.store.get().modal === name) ctx.store.set({ modal: null });
    if (opener && opener.isConnected && typeof opener.focus === 'function') opener.focus({ preventScroll: true });
    opener = null;
  }

  return { dialog, body, heading, open, close };
}
