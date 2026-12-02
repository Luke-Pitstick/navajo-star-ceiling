// Site content: every point of interest, the guided walk, and the bibliography.
// Shape is documented in src/contract.js (typedef Content).
//
// Editorial rules followed in this file:
// - Every factual claim traces to a key in `sources`. The research notes behind them,
//   including which sources were read directly and which only in summary, are in /research.
// - Dine teachings are paraphrased from published work by Dine educators and attributed.
//   Tellings vary by family and clan, so the text says "one telling" where versions differ.
// - Navajo spellings follow Maryboy, Begay and Teren (2017). The glottal stop is U+02BC.
// - The painted ceiling is a reconstruction. Its star positions are generated below and are
//   deliberately NOT arranged as constellations, because the real ones are not.

import { buildPaintedCeiling } from './painted-ceiling.js';

const NOIRLAB_CREDIT = 'E. Slawik/NOIRLab/NSF/AURA/M. Zamani';
const uvuItem = (id) => `https://uvu.contentdm.oclc.org/digital/collection/VDC/id/${id}/`;
const UVU_MANY_STARS = uvuItem(163);
const UVU_COLLECTION =
  'https://uvu.contentdm.oclc.org/digital/collection/VDC/search/searchterm/Middle%20Trail';
// Reproduced under the archive's rights statement, which permits educational use:
// http://rightsstatements.org/vocab/InC-EDU/1.0/
const CHAMBERLAIN_CREDIT =
  'Von Del Chamberlain. Von Del Chamberlain Cultural Astronomy Collection, Utah Valley University Library (resized)';
const CHAMBERLAIN_LICENSE = 'In copyright, educational use permitted';
const ICOMOS_STUDY =
  'https://www.astronomy2009.org/static/archives/documents/pdf/astronomy_world_heritage_thematic_study.pdf';

const sootPatches = [
  { x: -0.25, y: 0.15, radius: 0.5 },
  { x: -0.62, y: -0.3, radius: 0.22 },
];

/** @type {import('../contract.js').Content} */
const content = {
  meta: {
    title: 'Under the Star Ceiling',
    subtitle: 'A Diné (Navajo) sky, painted on stone and read overhead',
    claim: [
      'A Diné (Navajo) star ceiling is not a map of the sky. On the ceilings of about eighty rock shelters in the Four Corners country, most of them around Canyon de Chelly, Diné people stamped small cross-shaped stars in black, white and red. Researchers who have studied them find scattered fields of stars, not constellations: a piece of the starry sky, and most likely its protective power, brought down onto stone.',
      'The map is kept somewhere else: in the sky itself, and in the teachings told beneath it on winter nights. This project rebuilds one documented ceiling, the Many Stars ceiling in Canyon del Muerto, then lets the stone fall away so you can read the sky above it as Diné educators have published it. A family circles a hearth fire in the north. A star cluster sets the planting calendar. An elder and a young man never meet.',
    ],
    acknowledgment: [
      'This is a student project by a non-Diné author. It uses only what Diné educators and researchers have chosen to publish, above all Nancy C. Maryboy and David H. Begay of the Indigenous Education Institute. No Diné person or institution reviewed or endorsed it, and any mistakes are the author’s.',
      'Star teachings differ from family to family and clan to clan. Where this site says "one telling", other tellings exist, and none is the single correct one.',
      'The shelter is an artistic reconstruction, not a survey. Real star ceilings are protected places on Navajo Nation land, and their locations are left out on purpose. Canyon de Chelly is a living community that visitors enter only with an authorized Navajo guide.',
    ],
    about: [
      'Made for ASTR 2000 (cultural astronomy), Fall 2026, as an interactive alternative to a drawing or a diorama: a place you can sit in and look around, with the sources one click away.',
      'What is accurate: the star positions (8,920 stars from the HYG catalog, drawn for latitude 36.15 north, the Canyon de Chelly region), the way the sky turns through a night and a year, the Western identification of each Diné constellation as published by Maryboy, Begay and Teren, and the description of star ceilings in the archaeological literature.',
      'What is simplified: the sky is always shown fully dark, with no Moon, planets or twilight. Star positions are for the year 2000 and ignore the slow drift of precession. Each constellation is marked only by its brightest stars, with plain connecting lines drawn for this project; the full Diné figures are larger, and published drawings of them differ.',
      'What is invented: the shape of the shelter, the number and placement of the painted stars, and the fire. No measured plan of the Many Stars ceiling has been published. The reconstruction follows published descriptions and Von Del Chamberlain’s photographs of the real ceiling, which appear in the ceiling notes. Every guess is labelled where it appears.',
      'What is left out: constellations whose positions Diné elders asked not to be pinned down, anything ceremonial, sandpainting designs, and the copyrighted constellation paintings by Diné artist Melvin Bainbridge. Several less documented constellations, among them Thunder, Bear and Big Snake, are not shown because the sources read for this project do not locate them precisely enough.',
      'Spellings follow the 2017 guide by Maryboy, Begay and Teren. Other published spellings exist. Research notes for every claim, including which sources were read in full and which only in summary, are in the project repository.',
    ],
    storySeason: {
      start: { month: 10, day: 1 },
      end: { month: 2, day: 29 },
      notice: [
        'In Diné tradition the stories of the Sun, Moon and stars are winter stories, shared from about the end of September until the first thunder of spring.',
        'Out of respect for that practice, the teachings on this site are put away outside those months. The stars, their names and the painted ceiling are still here. Come back in winter to read the rest.',
      ],
    },
  },

  site: {
    name: 'Canyon de Chelly region, Navajo Nation, Arizona',
    latitudeDeg: 36.15,
    longitudeDeg: -109.45,
    initialTime: '2026-12-01T21:00:00-07:00',
  },

  ceiling: {
    name: 'Many Stars star ceiling, Canyon del Muerto (reconstruction)',
    note: 'An artistic reconstruction based on published descriptions and archive photographs. The count and positions of the stars are this project’s choices, not measurements.',
    sootPatches,
    paintedStars: buildPaintedCeiling({ count: 260, seed: 1864, sootPatches }),
  },

  pois: [
    // ----------------------------------------------------------------- ceiling
    {
      id: 'painted-stars',
      layer: 'ceiling',
      kind: 'ceilingFeature',
      navajoName: '',
      englishName: 'The painted stars',
      ceilingPosition: { x: -0.2, y: 0.05 },
      summary:
        'Each small cross is a star. Diné people painted or stamped them on the ceilings of natural rock shelters across the Four Corners country. About 80 star ceilings are known, roughly two thirds of them in Canyon de Chelly National Monument.',
      story: [
        'A typical star is an equal-armed cross 3 to 5 inches across. Most are black, red or white, and ceilings around Canyon de Chelly are usually black and white. A site can hold one star or several hundred.',
        'Older writing calls these places "planetaria". Researchers now say "star ceilings", because the old name assumed the crosses chart constellations. No Navajo-language name for them is recorded in the literature.',
        'What you see here is a reconstruction. No measured plan of this ceiling has been published, so the number of stars (260) and the spot where each one sits are this project’s choices, guided by published descriptions and by Von Del Chamberlain’s photographs, one of which is shown here.',
      ],
      facts: [
        { label: 'Shape', value: 'Equal-armed cross, 3 to 5 inches across' },
        { label: 'Colors', value: 'Black, red or white; rarely orange, yellow or green' },
        { label: 'Known sites', value: 'About 80, two thirds in Canyon de Chelly National Monument' },
        { label: 'First described', value: '1951, by David De Harport' },
      ],
      image: {
        src: 'images/ceiling/many-stars-ceiling.jpg',
        alt: 'Looking up at a soot-dark sandstone ceiling scattered with dozens of small white crosses, with a few black crosses on the paler rock at its edges.',
        caption:
          'The Many Stars ceiling, Canyon del Muerto, photographed from below in 1999. White crosses cover the dark rock and black crosses sit on the paler rock at the edges.',
        credit: CHAMBERLAIN_CREDIT,
        license: CHAMBERLAIN_LICENSE,
        sourceUrl: uvuItem(116),
      },
      links: [
        {
          label: 'More photographs of this ceiling in the Von Del Chamberlain collection (Utah Valley University)',
          url: UVU_COLLECTION,
        },
      ],
      sources: [
        'mccluskey-chamberlain-2010',
        'schaafsma-1980',
        'christian-2026',
        'chamberlain-photos',
      ],
      related: ['two-fields', 'how-made', 'not-a-map'],
    },
    {
      id: 'two-fields',
      layer: 'ceiling',
      kind: 'ceilingFeature',
      navajoName: '',
      englishName: 'White on black, black on white',
      ceilingPosition: { x: 0.24, y: 0.22 },
      summary:
        'This reconstruction follows the Many Stars star ceiling in Canyon del Muerto. One part of that ceiling carries white stars on a black field, the next carries black stars on pale rock, and the two fields run together across overlapping layers of stone.',
      story: [
        'Astronomer E. C. Krupp picks out Many Stars as the most striking star ceiling and describes this two-part design. It is also the ceiling chosen to illustrate star ceilings in the study of astronomical heritage prepared by ICOMOS and the International Astronomical Union.',
        'In the photograph the black field looks like smoke-blackened rock with white stars stamped on top of it. That reading is this project’s own observation from the photographs, not a published finding.',
        'Many Stars was documented by Von Del Chamberlain, who studied star ceilings from the 1970s onward. No star count, measurements or date for it have been published, and its location is deliberately given here only to the level of the canyon.',
      ],
      facts: [
        { label: 'Where', value: 'Canyon del Muerto, Canyon de Chelly National Monument, Navajo Nation' },
        { label: 'Other names', value: 'Many Stars Cave; "Middle Trail" star ceiling' },
        { label: 'Documented by', value: 'Von Del Chamberlain, photographs from the 1990s' },
        {
          label: 'Likely age',
          value: 'Not dated. Canyon de Chelly ceilings in general: early 1800s to 1864, a few crosses as late as about 1920',
        },
      ],
      image: {
        src: 'images/ceiling/many-stars-two-fields.jpg',
        alt: 'Bands of layered sandstone: black crosses on a pale band at the top, white crosses on two dark bands below.',
        caption:
          'Both fields in one frame: black stars on the pale band at top, white stars on the dark bands beneath it. Photographed in 1999.',
        credit: CHAMBERLAIN_CREDIT,
        license: CHAMBERLAIN_LICENSE,
        sourceUrl: uvuItem(32),
      },
      links: [
        { label: 'ICOMOS and IAU case study with photographs, page 73 (PDF)', url: ICOMOS_STUDY },
      ],
      sources: ['krupp-2015', 'mccluskey-chamberlain-2010', 'chamberlain-photos', 'schaafsma-1980', 'jett-1984'],
      related: ['painted-stars', 'not-a-map'],
    },
    {
      id: 'how-made',
      layer: 'ceiling',
      kind: 'ceilingFeature',
      navajoName: '',
      englishName: 'Stamped from below',
      ceilingPosition: { x: -0.5, y: -0.45 },
      summary:
        'Many star ceilings are far out of reach, some more than 50 feet above the shelter floor. Geographer Stephen Jett concluded that many or most of the crosses were printed with stamps made from yucca leaves or other materials, not painted by hand.',
      story: [
        'For a low ceiling the stamp could be fixed to a long pole. For a high one, a paint-loaded stamp was fastened to an arrow and shot at the rock. Earlier writers had assumed ladders or scaffolds.',
        'The method matters for what the ceilings mean. A stamp on a pole or an arrow cannot be aimed with much precision, as archaeoastronomer Clive Ruggles points out, which is one reason to doubt that the crosses were laid out as careful star charts.',
        'Look closely at the photograph and you will find crosses in both plus and x positions, some with doubled arms where a stamp seems to have struck twice. The reconstruction overhead copies those details.',
      ],
      facts: [
        { label: 'Height', value: 'At other sites, more than 50 feet (15 m) up; about 20 m is reported' },
        { label: 'Tools', value: 'Stamps of yucca leaf and other materials, on poles or arrows' },
        { label: 'Pigments', value: 'No chemical analysis has been published' },
      ],
      image: {
        src: 'images/ceiling/many-stars-stamped-detail.jpg',
        alt: 'Close view of thick white crosses on black rock, several with doubled or offset arms and flecks of spattered paint.',
        caption:
          'A close view of the white stars. Several have doubled or offset arms and spattered paint, as a stamp pressed more than once would leave. Photographed in 1999.',
        credit: CHAMBERLAIN_CREDIT,
        license: CHAMBERLAIN_LICENSE,
        sourceUrl: uvuItem(169),
      },
      sources: ['jett-1984', 'ruggles-2005', 'schaafsma-1980', 'williamson-1984', 'chamberlain-photos'],
      related: ['painted-stars', 'not-a-map'],
    },
    {
      id: 'not-a-map',
      layer: 'ceiling',
      kind: 'ceilingFeature',
      navajoName: '',
      englishName: 'Not a star map',
      ceilingPosition: { x: 0.3, y: -0.3 },
      summary:
        'Try to find the Big Dipper up here. You will not. Specialists who have studied star ceilings conclude that they do not chart real constellations. The heritage study by ICOMOS and the International Astronomical Union calls them "representations of a generic starry sky".',
      story: [
        'They were not always read that way. In the 1970s Claude Britt, and Campbell Grant working with an astronomer, proposed that two Canyon de Chelly ceilings showed constellations, including part of Scorpius. The old name "planetarium" comes from that idea.',
        'Later researchers, among them Clive Ruggles, Stephen McCluskey, Von Del Chamberlain and E. C. Krupp, found those matches unconvincing. Ray Williamson took a middle view: a few ceilings may hold recognizable patterns, and others clearly do not.',
        'So this project keeps the two things apart. The crosses overhead are scattered, as they are on the real ceiling. The named Diné constellations are shown only where they are documented, in the sky.',
      ],
      facts: [
        { label: 'Accepted constellation matches', value: 'None' },
        { label: 'Claimed in the 1970s', value: 'Two Canyon de Chelly sites (Britt; Grant)' },
        { label: 'Current view', value: 'A generic field of stars' },
      ],
      image: {
        src: 'images/ceiling/many-stars-scatter.jpg',
        alt: 'A ceiling facet covered in dozens of pale crosses at every angle, with no visible pattern.',
        caption:
          'One facet of the Many Stars ceiling. The crosses fall at every angle with no figure among them. Photographed in the 1990s.',
        credit: CHAMBERLAIN_CREDIT,
        license: CHAMBERLAIN_LICENSE,
        sourceUrl: uvuItem(163),
      },
      sources: ['mccluskey-chamberlain-2010', 'krupp-2015', 'ruggles-2005', 'williamson-1984', 'grant-1978'],
      related: ['how-made', 'why-here', 'nahookos-bika'],
    },
    {
      id: 'why-here',
      layer: 'ceiling',
      kind: 'ceilingFeature',
      navajoName: '',
      englishName: 'Why bring stars down to stone?',
      ceilingPosition: { x: 0.05, y: 0.62 },
      summary:
        'No single explanation is agreed. The leading view, from Von Del Chamberlain and Polly Schaafsma, is that the painted stars were meant to carry the power of the stars themselves into particular places, for protection and healing.',
      story: [
        'Clive Ruggles describes stars as beneficent Holy People and suggests that a ceiling could make a shrine where their healing power could be drawn on, or could protect people nearby from dangers such as falling rock. Stephen Jett linked the practice to protection against witchcraft, yet some of the people he spoke with said crosses were sometimes made simply for amusement.',
        'Diné voices in the record differ too. In 1973 Claude Britt was told the paintings were still highly sacred and that singers visited them on behalf of patients. A man asked by Ray Williamson declined to discuss them because the subject was secret. A 2010 study says they are not known to be in ritual use today.',
        'The honest summary is that outsiders do not fully know, and that part of the answer was never theirs to publish.',
      ],
      facts: [
        { label: 'Leading reading', value: 'Star power brought into a place, for protection and healing' },
        {
          label: 'When',
          value: 'Probably the 1700s in New Mexico; early 1800s to 1864 around Canyon de Chelly',
        },
        { label: 'Still debated', value: 'Purpose, dating, and whether the sites are still used' },
      ],
      image: {
        src: 'images/ceiling/ute-raid-panel-shelter.jpg',
        alt: 'Painted horses and riders on the pale wall of a rock shelter.',
        caption:
          'Diné paintings of horses and riders on a shelter wall in Canyon de Chelly National Monument. Star ceilings belong to the same tradition of Diné rock painting.',
        credit: 'NPS Photo, via Wikimedia Commons',
        license: 'Public domain',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:CACH-raiding_utes_5ca39a29eae1443999bfdd7076d75d62.jpg',
      },
      sources: [
        'chamberlain-schaafsma-2005',
        'ruggles-2005',
        'jett-1984',
        'schaafsma-1980',
        'williamson-1984',
        'mccluskey-chamberlain-2010',
        'krupp-2015',
      ],
      related: ['not-a-map', 'painted-stars'],
    },

    // ------------------------------------------------------------------ ground
    {
      id: 'fire',
      layer: 'ground',
      kind: 'groundFeature',
      navajoName: '',
      englishName: 'The fire',
      groundAnchor: 'fire',
      summary:
        'A small open fire of juniper and pinyon, fed with long branches pushed inward as they burn. In a hogan, the traditional Diné home, the fire sits at the center of the floor beneath the smoke hole.',
      story: [
        'This fire is an interpretive choice. No source says fires were kept beneath star ceilings. It is here because the home fire is the image that ties the Diné northern sky together: the North Star is Náhookǫs Bikǫʼ, the Central Fire. Look due north from where you sit and that star stands directly above these flames.',
        'Torches are left out on purpose. The only firm evidence found for flaming bark bundles in Diné practice is ceremonial, not everyday lighting.',
        'The hearth in the photograph was recorded inside a hogan around 1900: ash, a few stones, and long pieces of wood fed in from the sides.',
      ],
      facts: [
        { label: 'Fuel', value: 'Juniper and pinyon' },
        { label: 'In a hogan', value: 'At the center of the floor, under the smoke hole; the door faces east' },
        { label: 'In the sky', value: 'Náhookǫs Bikǫʼ, the Central Fire (Polaris)' },
      ],
      image: {
        src: 'images/setting/hogan-interior-central-fire-c1900.jpg',
        alt: 'Inside an earth-floored hogan: a hearth of ash and stones with long pieces of wood, pots, and roof timbers above.',
        caption: 'The central fire inside a Diné hogan, photographed about 1900.',
        credit: 'C. C. Pierce. California Historical Society Collection, USC Libraries, via Wikimedia Commons (resized)',
        license: 'Public domain',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:Interior_of_a_Navajo_hogan_showing_a_fire_in_the_center,_ca.1900_(CHS-3567).jpg',
      },
      sources: ['mindeleff-1898', 'bradley-1973', 'mchenry-1934', 'maryboy-begay-teren-2017'],
      related: ['nahookos-biko'],
    },

    // --------------------------------------------------------------------- sky
    {
      id: 'nahookos-biko',
      layer: 'sky',
      kind: 'star',
      navajoName: 'Náhookǫs Bikǫʼ',
      englishName: 'Central Fire',
      westernName: 'Polaris, the North Star',
      stars: [11767],
      lines: [],
      extentDeg: 9,
      bestTime: '2026-12-01T21:00:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Náhookǫs Bikǫʼ is Polaris, the North Star. It stays almost fixed above the northern horizon, at a height equal to the latitude of the observer (about 36 degrees here), while the rest of the sky turns around it.',
      summary:
        'Náhookǫs Bikǫʼ, the Central Fire, is Polaris. Diné educators Nancy Maryboy and David Begay explain that it stands for the fire at the center of a hogan, and because it does not move it gives stability to the cosmic home.',
      story: [
        'Two constellations, the Male and Female Revolving Ones, circle this fire the way a family gathers around the hearth. Maryboy and Begay describe the three together as a single constellation, joined by the fire between them.',
        'In a telling by Irvin K. James, First Man and First Woman set their two star patterns in the northern sky with their own fire hearth between them. In other tellings Coyote claimed the North Star for himself.',
        'The word náhookǫs also names the direction north.',
      ],
      facts: [
        { label: 'Western sky', value: 'Polaris (Alpha Ursae Minoris)' },
        { label: 'When to look', value: 'Any night of the year, due north' },
        { label: 'Stands for', value: 'Stability, balance and the home fire' },
      ],
      image: {
        src: 'images/sky/polaris-star-trails.jpg',
        alt: 'Long-exposure photograph of stars drawing circles around a nearly still point in the sky.',
        caption: 'A time exposure facing north. Every star draws a circle around Polaris, which barely moves.',
        credit: 'Kevin Hadley, via Wikimedia Commons (resized)',
        license: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Star_trails_Polaris.JPG',
      },
      sources: ['maryboy-begay-teren-2017', 'nasa-navajo-2006', 'utah-archives-2017'],
      related: ['nahookos-bika', 'nahookos-biaad', 'fire'],
    },
    {
      id: 'nahookos-bika',
      layer: 'sky',
      kind: 'constellation',
      navajoName: 'Náhookǫs Biʼkąʼ',
      englishName: 'Male Revolving One',
      westernName: 'The Big Dipper, in Ursa Major',
      stars: [54061, 53910, 58001, 59774, 62956, 65378, 67301],
      lines: [
        [54061, 53910],
        [53910, 58001],
        [58001, 59774],
        [59774, 54061],
        [59774, 62956],
        [62956, 65378],
        [65378, 67301],
      ],
      bestTime: '2026-12-02T04:30:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Náhookǫs Biʼkąʼ is built around the Big Dipper, the seven bright stars of Ursa Major. From this latitude it never fully sets. It circles Polaris once a day, low over the northern horizon on early winter evenings and high overhead in spring.',
      summary:
        'Náhookǫs Biʼkąʼ, the Male Revolving One, is the Diné constellation built around the Big Dipper. Maryboy and Begay describe him as a warrior and leader, a father who protects and provides for his family.',
      story: [
        'His name describes a double motion: he turns over as he travels around the Central Fire. On a December evening he lies low along the northern horizon, and by dawn he has climbed high into the northeast.',
        'In the telling by Irvin K. James, First Man laid out this pattern with seven stones on a buckskin before it was placed in the north beside the fire hearth. A chanter who spoke with anthropologist Trudy Griffin-Pierce described the two Náhookǫs as a couple at home around their fire, an example of staying close to family and meeting one’s responsibilities.',
        'Readings differ by ceremonial specialty. Other chanters connected the pair with the bows of the Hero Twins.',
      ],
      facts: [
        { label: 'Western sky', value: 'The Big Dipper (seven stars of Ursa Major)' },
        { label: 'When to look', value: 'All year in the north; highest on spring evenings' },
        { label: 'Stands for', value: 'Protection, leadership, providing for family' },
      ],
      image: {
        src: 'images/sky/big-dipper.jpg',
        alt: 'Wide photograph of the stars of Ursa Major, with the seven stars of the Big Dipper prominent.',
        caption: 'Ursa Major. The seven brightest stars form the Big Dipper.',
        credit: `${NOIRLAB_CREDIT} (resized)`,
        license: 'CC BY 4.0',
        sourceUrl: 'https://noirlab.edu/public/images/ursa-major/',
      },
      sources: ['maryboy-begay-teren-2017', 'nasa-navajo-2006', 'griffin-pierce-1987'],
      related: ['nahookos-biko', 'nahookos-biaad'],
    },
    {
      id: 'nahookos-biaad',
      layer: 'sky',
      kind: 'constellation',
      navajoName: 'Náhookǫs Biʼáád',
      englishName: 'Female Revolving One',
      westernName: 'Usually identified as Cassiopeia',
      stars: [746, 3179, 4427, 6686, 8886],
      lines: [
        [746, 3179],
        [3179, 4427],
        [4427, 6686],
        [6686, 8886],
      ],
      bestTime: '2026-12-01T21:00:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Náhookǫs Biʼáád is usually identified as Cassiopeia, the W-shaped group of five stars on the opposite side of Polaris from the Big Dipper. A minority of published sources identify it as the Little Dipper. From this latitude it never fully sets.',
      summary:
        'Náhookǫs Biʼáád, the Female Revolving One, is the partner of the Male Revolving One and is usually identified as Cassiopeia. She stands for motherhood and regeneration, and for stability and harmony in the home.',
      story: [
        'She circles the Central Fire on the side opposite her partner, so that when one is low the other is high. Where he carries a bow and arrow, her tools are the grinding stone and the stirring sticks, so that she can always feed her family.',
        'In the telling by Irvin K. James, First Woman made this pattern from five stones, and the pair were set to revolve around their own fire hearth, the North Star. James adds that the patterns show the proper roles and responsibilities of families.',
        'Not every source agrees on the stars. A few published accounts place this figure in the Little Dipper.',
      ],
      facts: [
        { label: 'Western sky', value: 'Cassiopeia (five stars in a W); in a few sources, Ursa Minor' },
        { label: 'When to look', value: 'All year in the north; highest on autumn and early winter evenings' },
        { label: 'Stands for', value: 'Motherhood, nourishment, stability of the home' },
      ],
      image: {
        src: 'images/sky/cassiopeia.jpg',
        alt: 'Wide photograph of the Milky Way star field around the five bright stars of Cassiopeia.',
        caption: 'Cassiopeia, five bright stars in a W against the Milky Way.',
        credit: `${NOIRLAB_CREDIT} (resized)`,
        license: 'CC BY 4.0',
        sourceUrl: 'https://noirlab.edu/public/images/cassiopeia/',
      },
      sources: ['maryboy-begay-teren-2017', 'nasa-navajo-2006', 'griffin-pierce-1987', 'nhmu-placing-stars'],
      related: ['nahookos-biko', 'nahookos-bika'],
    },
    {
      id: 'dilyehe',
      layer: 'sky',
      kind: 'constellation',
      navajoName: 'Dilyéhé',
      englishName: 'Translated several ways, among them Sparkling Seeds',
      westernName: 'The Pleiades (M45), in Taurus',
      stars: [17702, 17847, 17851, 17608, 17499, 17531, 17573],
      lines: [],
      extentDeg: 7,
      bestTime: '2026-12-01T21:00:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Dilyéhé is the Pleiades, a tight cluster of young blue stars in Taurus. It is in the evening sky from late October to about the end of April, disappears into the evening twilight in early May, and returns before dawn in late June or early July.',
      summary:
        'Dilyéhé is the Pleiades star cluster, the Diné constellation of timekeeping and planting. Corn is planted in the weeks when Dilyéhé is out of sight, from early May until it returns before dawn in late June or early July.',
      story: [
        'A well-known saying is that Dilyéhé should not see you plant your seeds. Plant before the cluster has set in the west and a late frost may kill the seedlings. Plant after it has come back at dawn and the corn will not ripen before the autumn frost.',
        'Chanters also read its height as a night clock, timing the songs of all-night ceremonies so that the last one meets the dawn.',
        'In a telling recorded by Father Berard Haile, Black God stamped his foot until the cluster moved from his ankle to his temple, where it stayed. Other stories speak of a group of boys followed over a hill by a woman, and of a family of several generations.',
      ],
      facts: [
        { label: 'Western sky', value: 'The Pleiades (M45)' },
        { label: 'When to look', value: 'Evenings from late October to the end of April' },
        { label: 'Stands for', value: 'Order, right timing, living by the seasons' },
      ],
      image: {
        src: 'images/sky/pleiades.jpg',
        alt: 'A cluster of bright blue stars wrapped in faint blue haze.',
        caption: 'The Pleiades. By eye the cluster is a tiny, tight group of six or seven stars.',
        credit: 'NASA, ESA, AURA/Caltech, Palomar Observatory, via Wikimedia Commons (resized)',
        license: 'Public domain',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pleiades_large.jpg',
      },
      sources: ['maryboy-begay-teren-2017', 'griffin-pierce-1987', 'schulz-pleiades'],
      related: ['atse-etsozi', 'maii-bizo'],
    },
    {
      id: 'atse-etsozi',
      layer: 'sky',
      kind: 'constellation',
      navajoName: 'Átsé Etsʼózí',
      englishName: 'First Slender One',
      westernName: 'Orion',
      stars: [27989, 25336, 25930, 26311, 26727, 27366, 24436, 26207],
      lines: [
        [26207, 27989],
        [26207, 25336],
        [27989, 26727],
        [25336, 25930],
        [25930, 26311],
        [26311, 26727],
        [26727, 27366],
        [25930, 24436],
      ],
      bestTime: '2026-12-01T23:30:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Átsé Etsʼózí is Orion, the brightest constellation of the winter evening sky, with three stars in a row at its center. It is opposite Scorpius in the sky, so the two are never above the horizon together.',
      summary:
        'Átsé Etsʼózí, the First Slender One, is Orion. Maryboy and Begay describe him as a young man in the prime of life, a warrior with bow and arrow who protects his people.',
      story: [
        'He is often spoken of as the son-in-law of Átsé Etsoh, the First Big One, whose stars lie in Scorpius. By traditional rule a son-in-law and a mother-in-law avoid meeting, and the two constellations keep that rule in the sky: as one rises the other has already set.',
        'Turn the sky to a summer evening and look south for the First Big One. Then come back to winter. You will never catch them together.',
        'Like Dilyéhé, which rises ahead of him, he is tied to the planting calendar.',
      ],
      facts: [
        { label: 'Western sky', value: 'Orion' },
        { label: 'When to look', value: 'Winter evenings, in the south' },
        { label: 'Stands for', value: 'Protection of the people; respect for kinship rules' },
      ],
      image: {
        src: 'images/sky/orion.jpg',
        alt: 'Wide photograph of Orion with its three belt stars, orange Betelgeuse and blue Rigel.',
        caption: 'Orion, with orange Betelgeuse at upper left and the three belt stars at center.',
        credit: `${NOIRLAB_CREDIT} (resized)`,
        license: 'CC BY 4.0',
        sourceUrl: 'https://noirlab.edu/public/images/orion/',
      },
      sources: ['maryboy-begay-teren-2017', 'griffin-pierce-1987'],
      related: ['atse-etsoh', 'dilyehe'],
    },
    {
      id: 'hastiin-sikaii',
      layer: 'sky',
      kind: 'constellation',
      navajoName: 'Hastiin Sikʼaíʼií',
      englishName: 'Man with Feet Apart',
      westernName: 'Corvus and many stars around it',
      stars: [59803, 60965, 61359, 59316, 59199],
      lines: [
        [59803, 60965],
        [60965, 61359],
        [61359, 59316],
        [59316, 59803],
        [59316, 59199],
      ],
      extentDeg: 14,
      bestTime: '2026-11-20T05:45:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Hastiin Sikʼaíʼií includes the small Western constellation Corvus but is much larger, with 32 stars in the Diné figure. Only the five Corvus stars are marked here. It rises before dawn in October and November and is an evening constellation in spring.',
      summary:
        'Hastiin Sikʼaíʼií, the Man with Feet Apart, includes the Western constellation Corvus but is far larger, 32 stars in all. Only its Corvus core is marked here. He stands with his legs planted wide and represents solidarity, strength and the continuity of cycles.',
      story: [
        'He appears before dawn in early October, in the month Maryboy and Begay call the parting of the seasons, and is fully risen by November. His arrival marks the turn from the warm half of the year to the cold, and signals that the major winter ceremonies can begin.',
        'The sky here is turned to a late November morning just before dawn, when he stands in the southeast.',
        'A chanter who spoke with Trudy Griffin-Pierce linked him with concentration and searching, like someone who steps outside the hogan, shades his eyes and scans the horizon for a person who has gone away. Some older sources place this figure in Orion.',
      ],
      facts: [
        { label: 'Western sky', value: 'Corvus plus surrounding stars (32 in the Diné figure)' },
        { label: 'When to look', value: 'Before dawn in October and November; spring evenings' },
        { label: 'Stands for', value: 'Strength, steadiness, the turning of the seasons' },
      ],
      image: {
        src: 'images/sky/corvus.jpg',
        alt: 'Photograph of a sparse star field with four moderately bright stars in an uneven box.',
        caption: 'Corvus, an uneven box of four stars, is only the core of the much larger Diné figure.',
        credit: `${NOIRLAB_CREDIT} (resized)`,
        license: 'CC BY 4.0',
        sourceUrl: 'https://noirlab.edu/public/images/corvus/',
      },
      sources: ['maryboy-begay-teren-2017', 'griffin-pierce-1987'],
      related: ['atse-etsoh', 'yikaisdaha'],
    },
    {
      id: 'atse-etsoh',
      layer: 'sky',
      kind: 'constellation',
      navajoName: 'Átsé Etsoh',
      englishName: 'First Big One',
      westernName: 'The upper part of Scorpius and nearby stars',
      stars: [78820, 78401, 78265, 80112, 80763, 81266],
      lines: [
        [78820, 78401],
        [78401, 78265],
        [78401, 80112],
        [80112, 80763],
        [80763, 81266],
      ],
      bestTime: '2026-07-15T21:30:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Átsé Etsoh lies in the upper part of Scorpius and neighboring stars, low in the south on summer evenings. It is marked here by the bright stars of the scorpion’s head and by red Antares; published drawings of the full figure differ. It is never above the horizon at the same time as Orion.',
      summary:
        'Átsé Etsoh, the First Big One, is an elder with a cane and a basket of seeds, seen in the upper part of Scorpius. He stands for the wisdom, assurance and stability that come with old age.',
      story: [
        'Maryboy and Begay explain that his cane gives him strength and steadiness, and that his basket stands for the whole cosmos and for regeneration. A chanter told Trudy Griffin-Pierce that he needs the cane because he is an old man whose limbs are weak.',
        'He is paired with Átsé Etsʼózí, the First Slender One in Orion, as an in-law. Because in-laws traditionally avoid one another, the two are never in the sky together.',
        'He is marked here by the head of the scorpion and by red Antares. Published drawings of the full figure do not agree on every star.',
      ],
      facts: [
        { label: 'Western sky', value: 'Upper Scorpius, with Antares' },
        { label: 'When to look', value: 'Summer evenings, low in the south' },
        { label: 'Stands for', value: 'Respect for elders and the wisdom of old age' },
      ],
      image: {
        src: 'images/sky/scorpius.jpg',
        alt: 'Photograph of Scorpius against the bright southern Milky Way, with orange Antares near the top.',
        caption: 'Scorpius. Átsé Etsoh is in the upper part, around orange Antares. Rabbit Tracks is in the hooked tail below.',
        credit: `${NOIRLAB_CREDIT} (resized)`,
        license: 'CC BY 4.0',
        sourceUrl: 'https://noirlab.edu/public/images/scorpius/',
      },
      sources: ['maryboy-begay-teren-2017', 'griffin-pierce-1987'],
      related: ['atse-etsozi', 'gah-heetee'],
    },
    {
      id: 'gah-heetee',
      layer: 'sky',
      kind: 'constellation',
      navajoName: 'Gah Heetʼeʼii',
      englishName: 'Rabbit Tracks',
      westernName: 'The hooked tail of Scorpius',
      stars: [85696, 85927, 86670, 87073],
      lines: [
        [85696, 85927],
        [85927, 86670],
        [86670, 87073],
      ],
      extentDeg: 10,
      bestTime: '2026-07-15T22:30:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Gah Heetʼeʼii is usually identified as the hooked tail of Scorpius (Shaula, Lesath, and Kappa and Iota Scorpii), very low in the south on summer and early fall evenings. Some older sources place it in Canis Major.',
      summary:
        'Gah Heetʼeʼii, Rabbit Tracks, is the hooked tail of Scorpius, seen as the prints a running rabbit leaves on the ground. The way the pattern tilts through the season told hunters when hunting could begin.',
      story: [
        'Maryboy and Begay give the teaching this way: when Rabbit Tracks tips onto its side in early fall, the fawns born that year are old enough to survive, and deer hunting can open. Until then the animals are left alone.',
        'The chanter Hosteen Klah, as recorded by Franc Newcomb, said the same: hunters put away their bows while the constellation stood upright, because young deer and antelope still depended on their mothers.',
        'From this latitude the tracks never climb far above the southern horizon. Some older sources place the figure in Canis Major.',
      ],
      facts: [
        { label: 'Western sky', value: 'Tail of Scorpius (Shaula, Lesath, Kappa and Iota Scorpii)' },
        { label: 'When to look', value: 'Summer and early fall evenings, very low in the south' },
        { label: 'Stands for', value: 'Restraint in hunting; care for the animals that feed people' },
      ],
      image: {
        src: 'images/sky/scorpius.jpg',
        alt: 'Photograph of Scorpius against the bright southern Milky Way, its curved tail at the bottom.',
        caption: 'Scorpius. Rabbit Tracks is the curled tail at the bottom of the figure.',
        credit: `${NOIRLAB_CREDIT} (resized)`,
        license: 'CC BY 4.0',
        sourceUrl: 'https://noirlab.edu/public/images/scorpius/',
      },
      sources: ['maryboy-begay-teren-2017', 'griffin-pierce-1987'],
      related: ['atse-etsoh', 'yikaisdaha'],
    },
    {
      id: 'yikaisdaha',
      layer: 'sky',
      kind: 'skyFeature',
      navajoName: 'Yikáísdáhá',
      englishName: 'That Which Awaits the Dawn',
      westernName: 'The Milky Way',
      anchor: { raDeg: 283, decDeg: -6 },
      extentDeg: 50,
      bestTime: '2026-08-01T22:00:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Yikáísdáhá is the Milky Way, the band of light from the disk of our own galaxy. It is visible in every season and is brightest toward Sagittarius and Scorpius on summer evenings. Before dawn in mid January it lies all the way around the horizon.',
      summary:
        'Yikáísdáhá, That Which Awaits the Dawn, is the Milky Way. Maryboy and Begay count it as the last of the eight main Diné constellations and say it stands for completeness and wholeness.',
      story: [
        'Its name comes from the way its position shifts through the night and the year and tells when dawn is near. Chanters told Trudy Griffin-Pierce that it seems to glow more brightly just before daybreak. Before dawn in mid January the whole band lies along the horizon, so that it can be seen in every direction at once.',
        'Published tellings give it different origins. In the version recorded by Father Berard Haile, Black God sprinkled it across the sky after he had placed the constellations. In a retelling by the Natural History Museum of Utah, it formed when Coyote flung the leftover star material upward.',
      ],
      facts: [
        { label: 'Western sky', value: 'The Milky Way' },
        { label: 'When to look', value: 'All year; brightest on summer evenings in the south' },
        { label: 'Stands for', value: 'Completeness; the approach of dawn' },
      ],
      image: {
        src: 'images/sky/milky-way.jpg',
        alt: 'Panorama of the whole Milky Way as a bright band with dark dust lanes across a field of stars.',
        caption: 'The whole Milky Way in one panorama, with the bright center of the galaxy in the middle.',
        credit: 'ESO/S. Brunier (resized)',
        license: 'CC BY 4.0',
        sourceUrl: 'https://www.eso.org/public/images/eso0932a/',
      },
      sources: ['maryboy-begay-teren-2017', 'griffin-pierce-1987', 'schulz-pleiades', 'nhmu-placing-stars'],
      related: ['gah-heetee', 'maii-bizo'],
    },
    {
      id: 'maii-bizo',
      layer: 'sky',
      kind: 'star',
      navajoName: 'Maʼii Bizǫʼ',
      englishName: 'Coyote Star',
      westernName: 'Canopus, in most sources',
      stars: [30438],
      lines: [],
      extentDeg: 10,
      bestTime: '2026-12-22T00:40:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Maʼii Bizǫʼ is usually identified as Canopus, the second brightest star in the night sky. From this latitude it rises barely one degree above the southern horizon, for a short time around midnight near the winter solstice. Which star is meant is still debated.',
      summary:
        'Maʼii Bizǫʼ is the Coyote Star, usually identified as Canopus. From Diné country it barely clears the southern horizon, for a short while around midnight near the winter solstice. In the star-placing story, Coyote set this one star in the south and named it for himself.',
      story: [
        'As Maryboy and Begay tell it, the Holy People were building the constellations out of crystals, and Haashchʼééshzhiní, Black God, was setting each star in place with care. Coyote asked to help. He put one star in the south and claimed it, placed a few more, and then lost patience. When no one was watching he seized the buckskin that held the remaining crystals and flung it upward.',
        'That is why most of the stars are scattered, with no names and no constellation, while only the ones placed deliberately carry teachings. Maryboy and Begay add that Coyote’s disorder is part of how a larger order comes about.',
        'Other tellings name First Man and First Woman as the ones who placed the stars. And true to his character, Coyote left confusion behind: as Trudy Griffin-Pierce notes, people still debate which star is really his.',
      ],
      facts: [
        { label: 'Western sky', value: 'Canopus (Alpha Carinae), in most sources' },
        { label: 'When to look', value: 'Around midnight in late December, due south on the horizon' },
        { label: 'Height here', value: 'About 1 degree above a flat horizon at best' },
      ],
      image: {
        src: 'images/sky/canopus-carina.jpg',
        alt: 'Wide photograph of the southern constellation Carina with one very bright white star.',
        caption: 'Carina, photographed from the southern hemisphere. Canopus is its brightest star.',
        credit: `${NOIRLAB_CREDIT} (resized)`,
        license: 'CC BY 4.0',
        sourceUrl: 'https://noirlab.edu/public/images/carina/',
      },
      sources: [
        'maryboy-begay-teren-2017',
        'maryboy-begay-teren-2021',
        'griffin-pierce-1997',
        'schulz-pleiades',
        'nhmu-placing-stars',
        'nasa-navajo-2006',
      ],
      related: ['nahookos-biko', 'yikaisdaha', 'not-a-map'],
    },
  ],

  tour: [
    {
      id: 'arrive',
      title: 'A fire under stone',
      body: [
        'It is a winter night in the Canyon de Chelly country, in Diné Bikéyah, the Navajo homeland. You are sitting on the sandy floor of a rock shelter beside a small fire of juniper and pinyon.',
        'The shelter is a reconstruction, built from published descriptions of one real place. Drag to look around, then go on.',
      ],
      view: { azimuthDeg: 0, altitudeDeg: -2, fovDeg: 78 },
      ceiling: 1,
      time: '2026-12-01T21:00:00-07:00',
    },
    {
      id: 'look-up',
      title: 'Look up',
      body: [
        'The ceiling is covered with small crosses. Each one is a star, stamped onto the rock by Diné people, probably in the 1700s or 1800s.',
        'About 80 star ceilings are known. This one follows the Many Stars ceiling in Canyon del Muerto.',
      ],
      poiId: 'painted-stars',
      ceiling: 1,
      highlight: ['painted-stars'],
    },
    {
      id: 'find-the-seam',
      title: 'Your turn: find the seam',
      body: [
        'Part of this ceiling is black with white stars. The rest is pale rock with black stars. Somewhere the two fields meet.',
      ],
      view: { azimuthDeg: 30, altitudeDeg: 68, fovDeg: 78 },
      ceiling: 1,
      highlight: ['two-fields'],
      waitForPoi: 'two-fields',
      prompt: 'Click the glowing marker where white stars meet black.',
    },
    {
      id: 'no-map',
      title: 'Stars, but no constellations',
      body: [
        'Search these crosses for the Big Dipper and you will not find it. Researchers who have studied star ceilings conclude that they show a generic starry sky, not a chart.',
        'So where do the Diné constellations live? Look past the stone.',
      ],
      poiId: 'not-a-map',
      ceiling: 1,
      highlight: ['not-a-map'],
    },
    {
      id: 'open-sky',
      title: 'The sky behind the stone',
      body: [
        'The rock gives way to the sky over the canyon: the first of December, nine in the evening. Every star is where it really stands for this place and hour.',
        'The marked figures are Diné constellations, each drawn by its brightest stars.',
      ],
      view: { azimuthDeg: 0, altitudeDeg: 31, fovDeg: 80 },
      ceiling: 0,
      time: '2026-12-01T21:00:00-07:00',
    },
    {
      id: 'central-fire',
      title: 'The fire in the sky',
      body: [
        'Straight above the fire in front of you is the one star that does not move. Diné teachers call it Náhookǫs Bikǫʼ, the Central Fire: the hearth at the center of a home as large as the sky.',
      ],
      offSeasonBody: [
        'Straight above the fire in front of you is the one star that does not move: Náhookǫs Bikǫʼ, known to Western astronomy as Polaris. Its height above the horizon equals your latitude, about 36 degrees.',
      ],
      poiId: 'nahookos-biko',
      openPopup: true,
      highlight: ['nahookos-biko', 'nahookos-bika', 'nahookos-biaad', 'fire'],
    },
    {
      id: 'revolving',
      title: 'Two who circle the fire',
      body: [
        'Watch the night pass: it is now half past four in the morning. The Female Revolving One has swung down to the left of the fire and the Male Revolving One has climbed high on the right. They circle it, always on opposite sides, and never leave it.',
      ],
      offSeasonBody: [
        'Watch the night pass: it is now half past four in the morning. Cassiopeia has swung down to the left of Polaris and the Big Dipper has climbed high on the right. Both circle the pole once a day and never set from this latitude.',
      ],
      view: { azimuthDeg: 12, altitudeDeg: 45, fovDeg: 88 },
      ceiling: 0,
      time: '2026-12-02T04:30:00-07:00',
      highlight: ['nahookos-biko', 'nahookos-bika', 'nahookos-biaad'],
    },
    {
      id: 'find-dilyehe',
      title: 'Your turn: find the planting stars',
      body: [
        'Back to nine in the evening. High in the east is a tiny, tight knot of stars that sets the Diné planting calendar.',
      ],
      view: { azimuthDeg: 100, altitudeDeg: 50, fovDeg: 72 },
      ceiling: 0,
      time: '2026-12-01T21:00:00-07:00',
      highlight: ['dilyehe'],
      waitForPoi: 'dilyehe',
      prompt: 'Click the small glowing cluster high in the east.',
    },
    {
      id: 'explore',
      title: 'The sky is yours',
      body: [
        'Most of the stars you see have no name and belong to no figure. One telling explains why: open Maʼii Bizǫʼ, the Coyote Star, to read it.',
        'Use the journal on the right to visit every constellation, and "Turn the sky" to change the hour and the season. The summer figures are waiting below the horizon. Sources for everything are under "Sources".',
      ],
      offSeasonBody: [
        'Use the journal on the right to visit every constellation, and "Turn the sky" to change the hour and the season. The summer figures are waiting below the horizon. Sources for everything are under "Sources".',
      ],
      view: { azimuthDeg: 120, altitudeDeg: 40, fovDeg: 78 },
      ceiling: 0,
    },
  ],

  sources: {
    'maryboy-begay-teren-2017': {
      citation:
        'Maryboy, Nancy C., David H. Begay, and Ashley C. Teren. 2017. Navajo Skies: An Introductory Guide to the Navajo Skies Planetarium Show (Seeing the Skies through Navajo Eyes). Indigenous Education Institute.',
      url: 'https://www.eplanetarium.com/shows/other/iei/navajo_skies/pdf/Navajo_Skies_Guide_2017.pdf',
    },
    'maryboy-begay-teren-2021': {
      citation:
        'Maryboy, Nancy C., David Begay, and Ashley C. Teren. 2021. Two-Eyed Seeing: Diné (Navajo) Astronomy. Show booklet. Indigenous Education Institute and Native Skywatchers.',
      url: 'https://www.nativeskywatchers.com/articles/Two%20Eyed%20Seeing%20Dine%20Booklet-final-screen-version-linked.pdf',
    },
    'lee-et-al-2020': {
      citation:
        'Lee, Annette S., Nancy Maryboy, David Begay, Wilfred Buck, and others. 2020. "Indigenous Astronomy: Best Practices and Protocols for Including Indigenous Astronomy in the Planetarium Setting." International Planetarium Society Conference Proceedings. arXiv:2008.05266.',
      url: 'https://arxiv.org/abs/2008.05266',
    },
    'nasa-navajo-2006': {
      citation:
        'NASA Astrobiology Institute and ArtReach International, with the Navajo Nation Council, Office of the Speaker. About 2006. Sǫʼ Baa Haneʼ, Story of the Stars: Educational Activities Weaving NASA Science and Navajo Knowledge. Includes a telling by Irvin K. James (2001).',
      url: 'https://astrobiology.nasa.gov/education/nasa-and-the-navajo-nation/story-of-the-stars/',
    },
    'griffin-pierce-1987': {
      citation:
        'Griffin-Pierce, Trudy. 1987. Power Through Order: Ethnoastronomy in Navajo Sandpaintings of the Heavens. PhD dissertation, University of Arizona.',
      url: 'http://hdl.handle.net/10150/184238',
    },
    'griffin-pierce-1997': {
      citation:
        'Griffin-Pierce, Trudy. 1997. "‘When I Am Lonely the Mountains Call Me’: The Impact of Sacred Geography on Navajo Psychological Well Being." American Indian and Alaska Native Mental Health Research 7(3).',
      url: 'https://coloradosph.cuanschutz.edu/docs/librariesprovider205/journal_files/vol7/7_3_1997_1_griffin-pierce.pdf',
    },
    'schulz-pleiades': {
      citation:
        'Schulz, Teresa M. No date. Mask of the Black God: The Pleiades in Navajo Cosmology. National Center for Case Study Teaching in Science. Quotes Berard Haile, Starlore Among the Navaho (1947), which was not read directly for this project.',
      url: 'https://static.nsta.org/case_study_docs/case_studies/pleiades.pdf',
    },
    'nhmu-placing-stars': {
      citation:
        'Natural History Museum of Utah. No date. "Placing the Stars Story." Navajo Basket Explorer.',
      url: 'https://baskets.nhmu.utah.edu/node/13',
    },
    'utah-archives-2017': {
      citation:
        'Utah Division of Archives and Records Service. 2017. "Coyote Stories and Folk Tales from the San Juan County School District."',
      url: 'https://archives.utah.gov/2017/12/13/coyote-stories-folktales/',
    },
    'mccluskey-chamberlain-2010': {
      citation:
        'McCluskey, Stephen C., and Von Del Chamberlain. 2010. "Case Study 4.1: Navajo Star Ceilings, USA." In C. Ruggles and M. Cotte (eds), Heritage Sites of Astronomy and Archaeoastronomy in the Context of the UNESCO World Heritage Convention: A Thematic Study, pp. 71-73. ICOMOS and IAU, Paris.',
      url: ICOMOS_STUDY,
    },
    'krupp-2015': {
      citation:
        'Krupp, E. C. 2015. "Stars on the Ceiling." In B. P. Abbott (ed), Inspiration of Astronomical Phenomena VIII: City of Stars. ASP Conference Series 501, pp. 31-42.',
      url: 'https://www.aspbooks.org/publications/501/031.pdf',
    },
    'christian-2026': {
      citation:
        'Christian, Thomas M. 2026. Reaching for the Stars: A Multi-Methods Approach to Understanding Navajo Star Ceilings. Master’s thesis, University of Maryland, College Park.',
      url: 'https://doi.org/10.13016/zox9-8fv2',
    },
    'schaafsma-1980': {
      citation:
        'Schaafsma, Polly. 1980. Indian Rock Art of the Southwest, pp. 322-323. School of American Research and University of New Mexico Press.',
      url: 'https://books.google.com/books?id=LYFwNpeJdEYC&pg=PA322',
    },
    'williamson-1984': {
      citation:
        'Williamson, Ray A. 1984. Living the Sky: The Cosmos of the American Indian, pp. 175-176. Houghton Mifflin.',
      url: 'https://books.google.com/books?id=MryjN_Z8z0QC&pg=PA175',
    },
    'jett-1984': {
      citation:
        'Jett, Stephen C. 1984. "Making the ‘Stars’ of Navajo ‘Planetaria’." The Kiva 50(1): 25-40. Consulted through its abstract and through summaries by later authors.',
      url: 'https://doi.org/10.1080/00231940.1984.11758024',
    },
    'ruggles-2005': {
      citation:
        'Ruggles, Clive. 2005. "Navajo Star Ceilings." In Ancient Astronomy: An Encyclopedia of Cosmologies and Myth, pp. 296-297. ABC-CLIO. Consulted in excerpt.',
      url: 'https://books.google.com/books?id=TajOEAAAQBAJ',
    },
    'grant-1978': {
      citation:
        'Grant, Campbell. 1978. Canyon de Chelly: Its People and Rock Art. University of Arizona Press. Consulted in excerpt.',
      url: 'https://books.google.com/books?id=ew2xCgAAQBAJ',
    },
    'chamberlain-schaafsma-2005': {
      citation:
        'Chamberlain, Von Del, and Polly Schaafsma. 2005. "Origin and Meaning of Navajo Star Ceilings." In V. D. Chamberlain, J. B. Carlson and M. J. Young (eds), Songs from the Sky: Indigenous Astronomical and Cosmological Traditions of the World, pp. 80-98. Ocarina Books. Consulted in excerpt and as quoted by Christian (2026).',
      url: 'https://books.google.com/books?id=dJ3uAAAAMAAJ',
    },
    'chamberlain-photos': {
      citation:
        'Chamberlain, Von Del. 1990s. Photographs of the "Middle Trail" (Many Stars) star ceiling, Canyon del Muerto. Von Del Chamberlain Cultural Astronomy Collection, Utah Valley University Library. In copyright; four photographs are reproduced on this site under the archive’s educational use statement.',
      url: UVU_MANY_STARS,
    },
    'mindeleff-1898': {
      citation:
        'Mindeleff, Cosmos. 1898. "Navaho Houses." Seventeenth Annual Report of the Bureau of American Ethnology, pp. 469-518. An outsider’s account of its era.',
      url: 'https://www.gutenberg.org/ebooks/18206',
    },
    'bradley-1973': {
      citation:
        'Bradley, Zorro A. 1973. Canyon de Chelly: The Story of Its Ruins and People. National Park Service, Washington, D.C.',
      url: 'https://www.gutenberg.org/ebooks/53631',
    },
    'mchenry-1934': {
      citation:
        'McHenry, Donald Edward. 1934. "Indian Uses of Juniper in the Grand Canyon Region." Grand Canyon Nature Notes 9(1).',
      url: 'https://npshistory.com/nature_notes/grca/vol9-1c.htm',
    },
    'nps-canyon-de-chelly': {
      citation:
        'National Park Service. No date. "Canyon de Chelly National Monument: History and Culture" and "Basic Information."',
      url: 'https://www.nps.gov/cach/learn/historyculture/index.htm',
    },
  },

  extraCredits: [],
};

export default content;
