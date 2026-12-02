// DEV ONLY entry for ui-dev.html: the real UI on top of the mock Experience.
//
// URL options (on top of those in mock-experience.js):
//   images=1    give POIs without a picture a test one from public/images (marked as test data)
//   long=1      lengthen names and text to stress the layout
//   season=on|off  force the winter storytelling state (handled by src/ui/season.js)

import '../styles/index.css';
import baseContent from '../../data/content.js';
import { createUI } from '../index.js';
import { createMockExperience } from './mock-experience.js';

const options = new URLSearchParams(window.location.search);
const content = structuredClone(baseContent);

if (options.get('images')) {
  const pictures = {
    'nahookos-biko': ['images/sky/polaris-star-trails.jpg', 'Star trails circling Polaris'],
    'nahookos-bika': ['images/sky/big-dipper.jpg', 'The Big Dipper'],
    'nahookos-biaad': ['images/sky/cassiopeia.jpg', 'Cassiopeia'],
    dilyehe: ['images/sky/pleiades.jpg', 'The Pleiades star cluster'],
    yikaisdaha: ['images/sky/milky-way.jpg', 'The Milky Way across the whole sky'],
    fire: ['images/setting/hogan-interior-central-fire-c1900.jpg', 'Inside a hogan, around the central fire'],
  };
  for (const poi of content.pois) {
    const pic = pictures[poi.id];
    if (!pic || poi.image) continue;
    poi.image = {
      src: pic[0],
      alt: `TEST IMAGE: ${pic[1]}`,
      caption: `TEST CAPTION: ${pic[1]}, a caption long enough to run onto a second line in the note.`,
      credit: 'TEST credit (dev harness)',
      license: 'TEST license',
      sourceUrl: 'https://example.org/',
    };
  }
  const ceiling = content.pois.find((p) => p.layer === 'ceiling');
  if (ceiling && !ceiling.links?.length) {
    ceiling.links = [
      { label: 'TEST LINK: an archive photograph of a star ceiling', url: 'https://example.org/archive-1' },
      { label: 'TEST LINK: a second archive record with a longer label that wraps', url: 'https://example.org/archive-2' },
    ];
  }
  content.extraCredits ??= [
    {
      src: 'images/setting/canyon-de-chelly-night-sky-spider-rock.jpg',
      alt: 'TEST IMAGE: night sky over Canyon de Chelly',
      caption: 'TEST: night sky over Canyon de Chelly',
      credit: 'TEST credit',
      license: 'TEST license',
      sourceUrl: 'https://example.org/',
    },
  ];
}

if (options.get('long')) {
  const poi = content.pois[1];
  poi.englishName = 'Male Revolving One, the figure who circles the fire all night';
  poi.summary += ' '.concat('More placeholder text to fill the note. '.repeat(6));
  poi.story = Array.from({ length: 4 }, (_, i) => `Story paragraph ${i + 1}. ${'Placeholder sentence for length. '.repeat(8)}`);
  poi.facts = [
    { label: 'Western name', value: 'Big Dipper' },
    { label: 'Best seen', value: 'Spring evenings, high in the north' },
    { label: 'Stars', value: 'Seven' },
  ];
  content.meta.claim = [
    `${content.meta.claim[0]} ${'A longer claim sentence to see how two full paragraphs sit on the title screen. '.repeat(4)}`,
    'Second paragraph of the claim. '.repeat(6),
  ];
  content.sources = {
    ...content.sources,
    'b-source': { citation: 'Another, A. (2001). A second placeholder source with a long title. Press.', url: 'https://example.org/b' },
    'a-source': { citation: 'Aardvark, Z. (1999). Sorted first.', url: 'https://example.org/a' },
  };
  poi.sources = ['placeholder-source', 'b-source', 'a-source'];
}

if (options.get('full')) {
  // Approximate the final content's size: 5 ceiling, 10 sky, 1 ground POIs, 9 steps, 20 sources.
  const add = (layer, count, make) => {
    const have = content.pois.filter((p) => p.layer === layer).length;
    for (let i = have; i < count; i += 1) content.pois.push(make(i));
  };
  add('ceiling', 5, (i) => ({
    ...structuredClone(content.pois.find((p) => p.layer === 'ceiling')),
    id: `test-ceiling-${i}`,
    navajoName: i % 2 ? 'Tłʼiish Tsoh' : '',
    englishName: `TEST ceiling feature ${i + 1}`,
    ceilingPosition: { x: -0.6 + i * 0.25, y: 0.4 - i * 0.1 },
    related: [],
  }));
  const skyNames = ['Átsé Etsʼózí', 'Hastiin Sikʼaíʼí', 'Haashchʼééshzhiní', 'Gah Heetʼeʼii', 'Maʼii Bizǫʼ', 'Iiʼni'];
  add('sky', 10, (i) => ({
    ...structuredClone(content.pois.find((p) => p.layer === 'sky')),
    id: `test-sky-${i}`,
    navajoName: skyNames[i % skyNames.length],
    englishName: `TEST sky feature ${i + 1}`,
    related: [],
  }));
  for (let i = 0; i < 20; i += 1) {
    content.sources[`test-src-${i}`] = {
      citation: `TEST Author ${String.fromCharCode(66 + i)}. (${1950 + i}). A placeholder source title number ${i + 1}. Publisher.`,
      url: i % 4 ? `https://example.org/source-${i}` : undefined,
    };
  }
  while (content.tour.length < 9) {
    const n = content.tour.length;
    content.tour.splice(n - 1, 0, { id: `test-step-${n}`, title: `TEST step ${n + 1}`, body: ['TEST step body text.'], view: { azimuthDeg: n * 30, altitudeDeg: 40, fovDeg: 70 } });
  }
}

if (options.get('still')) {
  // Screenshots from a background tab do not advance CSS transitions; this freezes them at the end.
  const style = document.createElement('style');
  style.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}';
  document.head.append(style);
}

const canvas = document.getElementById('scene');
const labelLayer = document.getElementById('labels');
const root = document.getElementById('ui');
const experience = createMockExperience({ canvas, labelLayer, content, options });
const ui = createUI({ root, experience, content });

window.__experience = experience;
window.__ui = ui;
