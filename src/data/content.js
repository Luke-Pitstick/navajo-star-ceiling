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
    subtitle: 'An interactive look at a Navajo star ceiling and the night sky above it',
    acknowledgment: [
      'I am not Diné, and this is a student project. Everything here comes from material that Diné educators and researchers chose to publish, mainly the work of Nancy C. Maryboy and David H. Begay of the Indigenous Education Institute. No Diné person or organization reviewed this site. Any mistakes are mine.',
      'Star stories vary between families and clans. When a note says "one telling", there are other versions too, and the one given here is not more correct than the others.',
      'This interactive star ceiling is based on a real Diné star ceiling, the Many Stars ceiling in Canyon del Muerto, part of Canyon de Chelly National Monument. The shelter and its painted stars are my reconstruction from photographs and published descriptions, not a survey of the site. Canyon de Chelly is also a place where people live, and visitors can only go into the canyon with an authorized Navajo guide.',
    ],
    about: [
      'A project for ASTR 2000 (cultural astronomy), Fall 2026.',
      'The stars are real: 8,920 stars from the HYG catalog as seen from Canyon de Chelly, with Diné constellations matched to Western stars following Maryboy, Begay and Teren (2017). The shelter, its painted stars and the fire are my reconstruction from published descriptions and Von Del Chamberlain’s photographs. The sky is the night of December 2, 2026, with no Moon, planets or twilight.',
      'I left out anything ceremonial, constellations elders asked not to be located, and constellations my sources don’t pin to specific stars.',
    ],
    storySeason: {
      start: { month: 10, day: 1 },
      end: { month: 2, day: 29 },
      notice: [
        'In Diné tradition, stories about the Sun, Moon and stars are told in winter, from about late September until the first thunder in spring.',
        'To respect that, this site hides the stories outside those months. The star names, the astronomy and the painted ceiling are still here. The stories come back in winter.',
      ],
    },
  },

  site: {
    name: 'Canyon de Chelly region, Navajo Nation, Arizona',
    latitudeDeg: 36.15,
    longitudeDeg: -109.45,
    initialTime: '2026-12-02T21:00:00-07:00',
  },

  ceiling: {
    name: 'Many Stars star ceiling, Canyon del Muerto (reconstruction)',
    note: 'A reconstruction based on published descriptions and archive photos. The number of stars and where they sit are my choices, not measurements.',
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
        'Each small cross is a star. Diné people painted or stamped them onto the ceilings of rock shelters around the Four Corners, usually as equal-armed crosses 3 to 5 inches wide in black, red or white. About 80 star ceilings are known, around two thirds of them in Canyon de Chelly National Monument, with anything from a single star to several hundred. Older papers call them "planetaria", but researchers now say "star ceilings", since the old name assumed the crosses mapped constellations. This ceiling is a reconstruction. No measured plan exists, so I chose its 260 stars and their places from written descriptions and Von Del Chamberlain’s photos.',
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
      englishName: 'Black and white stars',
      ceilingPosition: { x: 0.24, y: 0.22 },
      summary:
        'This reconstruction is based on the Many Stars ceiling in Canyon del Muerto, part of Canyon de Chelly National Monument, which E. C. Krupp calls the most striking star ceiling. One section has white stars on a black background, and the next has black stars on pale rock, the two running into each other across overlapping layers of stone. To me the black section looks like smoke-darkened rock with white stars stamped over it, though no published source says so. Nobody has published a star count or a date for this ceiling. Ceilings around Canyon de Chelly date from the early 1800s to 1864.',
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
      englishName: 'How they were made',
      ceilingPosition: { x: -0.5, y: -0.45 },
      summary:
        'Many star ceilings are too high to reach, with stars more than 50 feet (15 m) above the floor at some sites. Geographer Stephen Jett concluded that many or most of the crosses were printed with stamps made from yucca leaves or other materials, not painted by hand. For a lower ceiling, the stamp could be tied to a long pole. For the highest ones, a stamp loaded with paint was tied to an arrow and shot up at the rock, so each hit left a cross.',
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
        'The painters weren’t copying the night sky. The crosses fall at every angle, with no constellations among them. The idea was to bring the stars themselves, and their protective power, into the shelter, so the ceiling is covered in stars rather than mapped. That’s why the Diné constellations on this site appear only in the sky view.',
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
      englishName: 'Why paint stars on a ceiling?',
      ceilingPosition: { x: 0.05, y: 0.62 },
      summary:
        'There isn’t one agreed answer. The most common view, from Von Del Chamberlain and Polly Schaafsma, is that the painted stars brought the protective and healing power of the real stars into a place, perhaps turning a shelter into a shrine. Stephen Jett linked them with protection against witchcraft, though some people he talked to said the crosses were sometimes made just for fun. Diné accounts differ too. In 1973 Claude Britt was told the paintings were still very sacred, while a 2010 study says they are not known to be used in ceremonies today. Some of what Diné people know about these places has not been shared publicly.',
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
      bestTime: '2026-12-02T21:00:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Náhookǫs Bikǫʼ is Polaris, the North Star. It stays nearly still above the northern horizon while the rest of the sky turns around it. Its height above the horizon equals your latitude, which is about 36 degrees here. You can see it any night of the year.',
      summary:
        'Náhookǫs Bikǫʼ, the Central Fire, is Polaris, the North Star. Diné educators Nancy Maryboy and David Begay explain that it stands for the fire in the center of a hogan, and because it doesn’t move, for stability and balance in the home. The Male and Female Revolving Ones circle it like a family sitting around the hearth, and all three form one constellation. The word náhookǫs also means north, and you can find this star due north any night of the year.',
      image: {
        src: 'images/sky/polaris-star-trails.jpg',
        alt: 'Long-exposure photograph of stars drawing circles around a nearly still point in the sky.',
        caption: 'A time exposure facing north. Every star draws a circle around Polaris, which barely moves.',
        credit: 'Kevin Hadley, via Wikimedia Commons (resized)',
        license: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Star_trails_Polaris.JPG',
      },
      sources: ['maryboy-begay-teren-2017', 'nasa-navajo-2006', 'utah-archives-2017'],
      related: ['nahookos-bika', 'nahookos-biaad'],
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
      bestTime: '2026-12-03T04:30:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Náhookǫs Biʼkąʼ is based on the Big Dipper, the seven bright stars in Ursa Major. From this latitude it never fully sets. It circles Polaris once a day. On early winter evenings it is low in the north, and on spring evenings it is high overhead.',
      summary:
        'Náhookǫs Biʼkąʼ, the Male Revolving One, is the Diné constellation made from the seven stars of the Big Dipper. Maryboy and Begay describe him as a warrior and a leader, a father who protects and provides for his family. His name comes from how he turns over as he travels around the Central Fire, low in the north on a December evening and high in the northeast by dawn. In Irvin K. James’s telling, First Man laid out this pattern with seven stones on a buckskin before it was placed in the north next to the fire.',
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
      bestTime: '2026-12-02T21:00:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Náhookǫs Biʼáád is usually identified as Cassiopeia, the W-shaped group of five stars on the other side of Polaris from the Big Dipper. A few published sources say it is the Little Dipper instead. From this latitude it never fully sets.',
      summary:
        'Náhookǫs Biʼáád, the Female Revolving One, is the partner of the Male Revolving One. She is usually identified as Cassiopeia, though a few sources say the Little Dipper. She stands for motherhood, nourishment and a stable home, and her tools are the grinding stone and stirring sticks, so she can always feed her family. She circles the Central Fire opposite her partner, so when one is low the other is high. In Irvin K. James’s telling, First Woman made her pattern from five stones. She is highest on autumn and early winter evenings.',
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
      bestTime: '2026-12-03T05:00:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Hastiin Sikʼaíʼií includes the small Western constellation Corvus, but the Diné figure is much bigger, with 32 stars. Only the five Corvus stars are marked here. It rises before dawn in October and November and is in the evening sky in spring.',
      summary:
        'Hastiin Sikʼaíʼií, the Man with Feet Apart, includes Corvus but is much larger, with 32 stars in all. Only the Corvus part is marked here. He stands with his legs spread wide and represents strength, steadiness and the repeating cycle of the seasons. He first appears before dawn in early October and is fully up by November, marking the change from the warm half of the year to the cold half, when the major winter ceremonies can start. Look for him before dawn in October and November, or on spring evenings.',
      image: {
        src: 'images/sky/corvus.jpg',
        alt: 'Photograph of a sparse star field with four moderately bright stars in an uneven box.',
        caption: 'Corvus, an uneven box of four stars, is only the core of the much larger Diné figure.',
        credit: `${NOIRLAB_CREDIT} (resized)`,
        license: 'CC BY 4.0',
        sourceUrl: 'https://noirlab.edu/public/images/corvus/',
      },
      sources: ['maryboy-begay-teren-2017', 'griffin-pierce-1987'],
      related: ['nahookos-biko', 'nahookos-bika'],
    },
  ],

  tour: [
    {
      id: 'arrive',
      title: 'In the shelter',
      body: [
        'It’s a winter night near Canyon de Chelly, in Diné Bikéyah, the Navajo homeland. You’re sitting on the sandy floor of a rock shelter next to a small fire of juniper and pinyon.',
        'The shelter is a reconstruction based on published descriptions of one real site. Drag to look around, then click Next.',
      ],
      view: { azimuthDeg: 0, altitudeDeg: -2, fovDeg: 78 },
      ceiling: 1,
      time: '2026-12-02T21:00:00-07:00',
    },
    {
      id: 'look-up',
      title: 'Look up',
      body: [
        'The ceiling is covered in small crosses. Each one is a star, stamped onto the rock by Diné people, probably in the 1700s or 1800s.',
        'About 80 star ceilings are known. This one is based on the Many Stars ceiling in Canyon del Muerto.',
      ],
      poiId: 'painted-stars',
      ceiling: 1,
      highlight: ['painted-stars'],
    },
    {
      id: 'find-the-seam',
      title: 'Find where the colors meet',
      body: [
        'Part of this ceiling is black with white stars on it. The rest is pale rock with black stars. Find the spot where the two meet.',
      ],
      view: { azimuthDeg: 30, altitudeDeg: 68, fovDeg: 78 },
      ceiling: 1,
      highlight: ['two-fields'],
      waitForPoi: 'two-fields',
      prompt: 'Click the glowing marker between the white and black stars.',
    },
    {
      id: 'no-map',
      title: 'No constellations',
      body: [
        'You won’t find the Big Dipper in these crosses. Researchers who have studied star ceilings say they show a general starry sky, not specific constellations.',
        'The Diné constellations are in the real sky. Next, the rock fades away so you can see it.',
      ],
      poiId: 'not-a-map',
      ceiling: 1,
      highlight: ['not-a-map'],
    },
    {
      id: 'open-sky',
      title: 'The real sky',
      body: [
        'This is the sky over the canyon at 9 pm on December 2. Every star is where it would actually be at this place and time.',
        'The labeled figures are Diné constellations, each marked by its brightest stars.',
      ],
      view: { azimuthDeg: 0, altitudeDeg: 31, fovDeg: 80 },
      ceiling: 0,
      time: '2026-12-02T21:00:00-07:00',
    },
    {
      id: 'central-fire',
      title: 'The North Star',
      body: [
        'Right above the fire is the one star that doesn’t move. Diné teachers call it Náhookǫs Bikǫʼ, the Central Fire, like the fire in the center of a hogan.',
      ],
      offSeasonBody: [
        'Right above the fire is the one star that doesn’t move. This is Náhookǫs Bikǫʼ, which Western astronomy calls Polaris. Its height above the horizon equals your latitude, about 36 degrees.',
      ],
      poiId: 'nahookos-biko',
      openPopup: true,
      highlight: ['nahookos-biko', 'nahookos-bika', 'nahookos-biaad'],
    },
    {
      id: 'revolving',
      title: 'Circling the fire',
      body: [
        'The clock has jumped ahead to 4:30 in the morning. The Female Revolving One has swung down to the left of the North Star, and the Male Revolving One has climbed up on the right. They circle it on opposite sides and never leave it.',
      ],
      offSeasonBody: [
        'The clock has jumped ahead to 4:30 in the morning. Cassiopeia has swung down to the left of Polaris, and the Big Dipper has climbed up on the right. From this latitude both circle the pole once a day and never set.',
      ],
      view: { azimuthDeg: 12, altitudeDeg: 45, fovDeg: 88 },
      ceiling: 0,
      time: '2026-12-03T04:30:00-07:00',
      highlight: ['nahookos-biko', 'nahookos-bika', 'nahookos-biaad'],
    },
    {
      id: 'find-hastiin',
      title: 'Find Hastiin Sikʼaíʼií',
      body: [
        'Now it is 5 in the morning. Low in the southeast, a small uneven box of four stars has risen. It is the core of Hastiin Sikʼaíʼií, the Man with Feet Apart.',
      ],
      offSeasonBody: [
        'Now it is 5 in the morning. Low in the southeast, a small uneven box of four stars has risen. Western astronomy calls it Corvus.',
      ],
      view: { azimuthDeg: 135, altitudeDeg: 24, fovDeg: 72 },
      ceiling: 0,
      time: '2026-12-03T05:00:00-07:00',
      highlight: ['hastiin-sikaii'],
      waitForPoi: 'hastiin-sikaii',
      prompt: 'Click the small box of stars low in the southeast.',
    },
    {
      id: 'explore',
      title: 'Explore on your own',
      body: [
        'Most of the stars you see don’t have names and aren’t part of any figure. Only a few were placed on purpose.',
        'Click any label in the sky to open it. All sources are listed under "Sources".',
      ],
      offSeasonBody: [
        'Click any label in the sky to open it. All sources are listed under "Sources".',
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
    'nps-canyon-de-chelly': {
      citation:
        'National Park Service. No date. "Canyon de Chelly National Monument: History and Culture" and "Basic Information."',
      url: 'https://www.nps.gov/cach/learn/historyculture/index.htm',
    },
  },

  extraCredits: [],
};

export default content;
