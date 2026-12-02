import './ui/styles/index.css';
import content from './data/content.js';
import starCatalog from './data/stars.json';
import { createExperience } from './scene/index.js';
import { createUI } from './ui/index.js';

const canvas = document.getElementById('scene');
const labelLayer = document.getElementById('labels');
const root = document.getElementById('ui');

const experience = createExperience({ canvas, labelLayer, content, starCatalog });
createUI({ root, experience, content });

if (import.meta.env.DEV) {
  // Handy for debugging from the console.
  window.__experience = experience;
}
