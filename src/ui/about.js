// About dialog: what the project is, where it comes from, what it leaves out, and the acknowledgment.

import { h, withEmailLinks } from './dom.js';
import { createModal } from './modal.js';
import { divider } from './sources.js';

export function createAbout(ctx) {
  const { content, actions } = ctx;
  const meta = content.meta || {};
  const modal = createModal(ctx, { name: 'about', title: 'About this project', className: 'dialog--about', seed: 61, closeLabel: 'Close about' });

  modal.body.append(
    ...(meta.about || []).map((p) => h('p', {}, withEmailLinks(p))),
    divider(4),
    h('h3', { class: 'dialog__subhead', text: 'Acknowledgment' }),
    h('div', { class: 'ack ack--dialog' }, (meta.acknowledgment || []).map((p) => h('p', { text: p }))),
  );

  actions.openAbout = (opener) => modal.open(opener);
  return modal;
}
