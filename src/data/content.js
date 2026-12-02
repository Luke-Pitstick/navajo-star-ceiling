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
    claim: [
      'Diné (Navajo) star ceilings are rock shelter ceilings painted with small cross-shaped stars. About 80 are known in the Four Corners area, most of them in and around Canyon de Chelly. People often assume they are star maps, but researchers who have studied them have not found real constellations in them. The stars are scattered. The most common explanation is that they were meant to bring the power of the stars into a place, for protection.',
      'The Diné constellations themselves are in the sky, and in the stories told about them in winter. This site rebuilds one documented ceiling, the Many Stars ceiling in Canyon del Muerto. Partway through, the rock fades out and you see the real sky over the canyon, with ten Diné constellations and star names as Diné educators have published them.',
    ],
    acknowledgment: [
      'I am not Diné, and this is a student project. Everything here comes from material that Diné educators and researchers chose to publish, mainly the work of Nancy C. Maryboy and David H. Begay of the Indigenous Education Institute. No Diné person or organization reviewed this site. Any mistakes are mine.',
      'Star stories vary between families and clans. When a note says "one telling", there are other versions too, and the one given here is not more correct than the others.',
      'The shelter is my reconstruction, not a survey of a real site. Star ceilings are protected sites on Navajo Nation land, so I left out their exact locations. Canyon de Chelly is also a place where people live, and visitors can only go into the canyon with an authorized Navajo guide.',
    ],
    about: [
      'I made this for ASTR 2000 (cultural astronomy) in Fall 2026. I chose an interactive 3D scene over a poster or a model because you can sit inside the shelter, look up and click on things, and the sources are right there in each note.',
      'Accurate: the star positions (8,920 stars from the HYG catalog, placed for latitude 36.15 north, near Canyon de Chelly), how the sky moves over a night and over a year, which Western stars each Diné constellation matches according to Maryboy, Begay and Teren, and how star ceilings are described in the archaeology papers.',
      'Simplified: the sky is always dark, with no Moon, planets or twilight. Star positions are for the year 2000, so they ignore precession. Each constellation is marked with only its brightest stars and simple lines I drew myself. The full Diné figures are bigger, and published drawings of them don’t all match.',
      'Made up: the shape of the shelter, how many painted stars there are and where they go, and the fire. Nobody has published a measured plan of the Many Stars ceiling. I based the reconstruction on written descriptions and on Von Del Chamberlain’s photographs of the real ceiling, which are shown in the ceiling notes. The notes say where I had to guess.',
      'Left out: constellations that Diné elders asked not to be located exactly, anything ceremonial, sandpaintings, and Diné artist Melvin Bainbridge’s copyrighted constellation paintings. I also left out some constellations, such as Thunder, Bear and Big Snake, because my sources don’t say clearly enough which stars they use.',
      'Navajo spellings follow Maryboy, Begay and Teren (2017). Other spellings are also in print. My research notes, including which sources I read in full and which I only saw summarized, are in the project’s GitHub repository.',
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
    initialTime: '2026-12-01T21:00:00-07:00',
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
        'Each small cross is a star. Diné people painted or stamped them onto the ceilings of rock shelters around the Four Corners. They are usually equal-armed crosses 3 to 5 inches wide, in black, red or white. About 80 star ceilings are known, and around two thirds of them are in Canyon de Chelly National Monument.',
      story: [
        'The ceilings around Canyon de Chelly are mostly black and white. A few stars are orange, yellow or green, but that is rare. One site might have a single star and another might have several hundred. The first published description was by David De Harport in 1951.',
        'Older papers call these sites "planetaria". Researchers now call them "star ceilings", since the old name assumed the crosses were mapping constellations. I couldn’t find a recorded Navajo name for them.',
        'The ceiling in this scene is a reconstruction. There is no published measured plan of it, so I picked the number of stars (260) and where they go, using written descriptions and Von Del Chamberlain’s photos as a guide. One of his photos is shown above.',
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
      englishName: 'Black and white stars',
      ceilingPosition: { x: 0.24, y: 0.22 },
      summary:
        'This reconstruction is based on the Many Stars ceiling in Canyon del Muerto, part of Canyon de Chelly National Monument. One section has white stars on a black background. The next has black stars on pale rock. The two sections run into each other across overlapping layers of stone.',
      story: [
        'E. C. Krupp calls Many Stars the most striking star ceiling and describes this two-part design. It is also the example used for star ceilings in the astronomical heritage study by ICOMOS and the International Astronomical Union. It is sometimes called Many Stars Cave or the "Middle Trail" star ceiling.',
        'In the photos, the black section looks like rock darkened by smoke, with white stars stamped over it. That is my own reading of the photos. I didn’t find it in any published source.',
        'Von Del Chamberlain studied star ceilings starting in the 1970s and photographed this one in the 1990s. Nobody has published a star count, measurements or a date for it. Ceilings around Canyon de Chelly in general date from the early 1800s to 1864, with a few crosses added as late as about 1920. I only give its location down to the canyon, on purpose.',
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
      englishName: 'How they were made',
      ceilingPosition: { x: -0.5, y: -0.45 },
      summary:
        'Many star ceilings are too high to reach. At some sites the stars are more than 50 feet (15 m) above the floor, and about 20 m has been reported. Geographer Stephen Jett concluded that many or most of the crosses were printed with stamps made from yucca leaves or other materials, instead of being painted by hand.',
      story: [
        'For a low ceiling, the stamp could be tied to a long pole. For a high one, a stamp loaded with paint was tied to an arrow and shot at the rock. Earlier writers had guessed that ladders or scaffolding were used. No chemical analysis of the paint has been published.',
        'This matters for what the ceilings mean. Archaeoastronomer Clive Ruggles points out that you can’t aim a stamp on a pole or an arrow very precisely. That is one reason to doubt the crosses were carefully placed star charts.',
        'In the photo, some crosses are turned like a plus sign and some like an x. A few have doubled arms, as if the stamp hit twice. I copied those details in the reconstruction.',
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
        'If you look for the Big Dipper on this ceiling, you won’t find it. Researchers have not accepted any match between a star ceiling and a real constellation. The ICOMOS and IAU heritage study calls them "representations of a generic starry sky". In the 1970s two Canyon de Chelly ceilings were claimed to show constellations, but later researchers disagreed.',
      story: [
        'The two claims came from Claude Britt and from Campbell Grant, who worked with an astronomer. Both thought they saw constellations, including part of Scorpius. That idea is where the old name "planetarium" comes from.',
        'Clive Ruggles, Stephen McCluskey, Von Del Chamberlain and E. C. Krupp later found those matches unconvincing. Ray Williamson was somewhere in between. He thought a few ceilings might have recognizable patterns and others clearly don’t.',
        'That is why this site keeps the two separate. The crosses on the ceiling are scattered like the real ones. The Diné constellations only appear in the sky, where they are documented.',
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
      englishName: 'Why paint stars on a ceiling?',
      ceilingPosition: { x: 0.05, y: 0.62 },
      summary:
        'There isn’t one agreed answer. The most common view, from Von Del Chamberlain and Polly Schaafsma, is that the painted stars brought the power of the real stars into a place, for protection and healing. They were probably made in the 1700s in New Mexico, and from the early 1800s to 1864 around Canyon de Chelly. Their purpose, their dates and whether they are still used are all debated.',
      story: [
        'Clive Ruggles describes the stars as helpful Holy People. He suggests a ceiling could turn a shelter into a shrine where people could draw on their healing power, or could protect people from things like falling rock. Stephen Jett connected the ceilings with protection against witchcraft, but some of the people he talked to said the crosses were sometimes made just for fun.',
        'Diné accounts in the record differ too. In 1973 Claude Britt was told the paintings were still very sacred and that singers visited them on behalf of patients. A man Ray Williamson asked would not talk about them because the subject was secret. A 2010 study says they are not known to be used in ceremonies today.',
        'Outside researchers don’t have the full answer, and some of what Diné people know about these places has not been shared publicly.',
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
        'A small open fire of juniper and pinyon. Long branches get pushed in toward the middle as they burn. In a hogan, the traditional Diné home, the fire is in the center of the floor under the smoke hole, and the door faces east.',
      story: [
        'I added the fire myself. No source says people kept fires under star ceilings. I put it here because the home fire connects to the Diné northern sky. The North Star is Náhookǫs Bikǫʼ, the Central Fire. If you face due north from where you sit, that star is right above these flames.',
        'I left out torches on purpose. The only solid evidence I found for burning bark bundles in Diné practice was ceremonial, not everyday light.',
        'The photo shows a hearth inside a hogan around 1900, with ash, a few stones and long pieces of wood fed in from the sides.',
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
        'Náhookǫs Bikǫʼ is Polaris, the North Star. It stays nearly still above the northern horizon while the rest of the sky turns around it. Its height above the horizon equals your latitude, which is about 36 degrees here. You can see it any night of the year.',
      summary:
        'Náhookǫs Bikǫʼ, the Central Fire, is Polaris, the North Star. Diné educators Nancy Maryboy and David Begay explain that it stands for the fire in the center of a hogan. Since it doesn’t move, it stands for stability and balance in the home. You can find it due north any night of the year.',
      story: [
        'The Male and Female Revolving Ones circle this fire like a family sitting around the hearth. Maryboy and Begay describe all three as one constellation, connected by the fire in the middle.',
        'In a telling by Irvin K. James, First Man and First Woman put their two star patterns in the northern sky with their own fire between them. In other tellings, Coyote claimed the North Star for himself.',
        'The word náhookǫs also means north.',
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
        'Náhookǫs Biʼkąʼ is based on the Big Dipper, the seven bright stars in Ursa Major. From this latitude it never fully sets. It circles Polaris once a day. On early winter evenings it is low in the north, and on spring evenings it is high overhead.',
      summary:
        'Náhookǫs Biʼkąʼ, the Male Revolving One, is the Diné constellation made from the seven stars of the Big Dipper. Maryboy and Begay describe him as a warrior and a leader, a father who protects and provides for his family. He is in the north all year and is highest on spring evenings.',
      story: [
        'His name refers to two motions. He turns over as he travels around the Central Fire. On a December evening he is low along the northern horizon, and by dawn he has climbed high into the northeast.',
        'In Irvin K. James’s telling, First Man laid out this pattern with seven stones on a buckskin before it was placed in the north next to the fire. A chanter who talked with anthropologist Trudy Griffin-Pierce described the two Náhookǫs as a couple at home around their fire. He used them as an example of staying close to family and taking care of your responsibilities.',
        'Different ceremonial specialists read them differently. Other chanters connected the pair with the bows of the Hero Twins.',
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
        'Náhookǫs Biʼáád is usually identified as Cassiopeia, the W-shaped group of five stars on the other side of Polaris from the Big Dipper. A few published sources say it is the Little Dipper instead. From this latitude it never fully sets.',
      summary:
        'Náhookǫs Biʼáád, the Female Revolving One, is the partner of the Male Revolving One. She is usually identified as Cassiopeia, though a few sources say the Little Dipper. She stands for motherhood, nourishment and a stable home. She is highest on autumn and early winter evenings.',
      story: [
        'She circles the Central Fire on the opposite side from her partner, so when one is low the other is high. He carries a bow and arrow. Her tools are the grinding stone and stirring sticks, so she can always feed her family.',
        'In Irvin K. James’s telling, First Woman made this pattern from five stones, and the two were set to circle their own fire, the North Star. James says the patterns show the roles and responsibilities people have in a family.',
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
      englishName: 'Sparkling Seeds',
      westernName: 'The Pleiades (M45), in Taurus',
      stars: [17702, 17847, 17851, 17608, 17499, 17531, 17573],
      lines: [],
      extentDeg: 7,
      bestTime: '2026-12-01T21:00:00-07:00',
      seasonal: true,
      offSeasonSummary:
        'Dilyéhé is the Pleiades, a small, tight cluster of young blue stars in Taurus. It is in the evening sky from late October to about the end of April. In early May it disappears into the evening twilight, and it comes back before dawn in late June or early July.',
      summary:
        'Dilyéhé is the Pleiades star cluster. The name has been translated a few different ways, including Sparkling Seeds. It is the Diné constellation for timekeeping and planting. Corn is planted while Dilyéhé is out of sight, from early May until it shows up again before dawn in late June or early July. It is in the evening sky from late October to the end of April.',
      story: [
        'A common saying is that Dilyéhé should not see you plant. If you plant before it sets in the west, a late frost might kill the seedlings. If you plant after it comes back at dawn, the corn won’t ripen before the fall frost.',
        'Chanters also use how high it is as a clock at night, to time the songs in all-night ceremonies so the last one ends at dawn.',
        'In a telling recorded by Father Berard Haile, Black God stamped his foot until the cluster moved from his ankle up to his temple, where it stayed. Other stories describe a group of boys followed over a hill by a woman, or a family of several generations.',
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
        'Átsé Etsʼózí is Orion, the brightest constellation in the winter evening sky, with three stars in a row across its middle. It is on the opposite side of the sky from Scorpius, so the two are never above the horizon at the same time.',
      summary:
        'Átsé Etsʼózí, the First Slender One, is Orion. Maryboy and Begay describe him as a young man in the prime of his life, a warrior with a bow and arrow who protects his people. Look for him in the south on winter evenings.',
      story: [
        'He is often called the son-in-law of Átsé Etsoh, the First Big One, whose stars are in Scorpius. Under traditional rules a son-in-law and his mother-in-law avoid meeting, and these two constellations follow that rule in the sky. When one rises, the other has already set.',
        'You can check this with "Turn the sky". Set it to a summer evening and find the First Big One low in the south, then go back to winter. They are never up together.',
        'Like Dilyéhé, which rises just before him, he is connected to the planting calendar.',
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
        'Hastiin Sikʼaíʼií includes the small Western constellation Corvus, but the Diné figure is much bigger, with 32 stars. Only the five Corvus stars are marked here. It rises before dawn in October and November and is in the evening sky in spring.',
      summary:
        'Hastiin Sikʼaíʼií, the Man with Feet Apart, includes Corvus but is much larger, with 32 stars in all. Only the Corvus part is marked here. He stands with his legs spread wide and represents strength, steadiness and the repeating cycle of the seasons. Look for him before dawn in October and November, or on spring evenings.',
      story: [
        'He first appears before dawn in early October, in the month Maryboy and Begay call the parting of the seasons, and he is fully up by November. His arrival marks the change from the warm half of the year to the cold half, and means the major winter ceremonies can start.',
        'The sky here is set to a late November morning just before dawn, when he is in the southeast.',
        'A chanter who talked with Trudy Griffin-Pierce connected him with concentration and searching, like someone stepping out of the hogan, shading his eyes and looking along the horizon for a person who went away. Some older sources put this figure in Orion.',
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
        'Átsé Etsoh is in the upper part of Scorpius and some nearby stars, low in the south on summer evenings. It is marked here by the bright stars in the scorpion’s head and by red Antares. Published drawings of the full figure don’t all match. It is never up at the same time as Orion.',
      summary:
        'Átsé Etsoh, the First Big One, is an elder with a cane and a basket of seeds. His stars are in the upper part of Scorpius, around red Antares, low in the south on summer evenings. He stands for respect for elders and the wisdom and steadiness that come with age.',
      story: [
        'Maryboy and Begay say his cane gives him strength and balance, and his basket stands for the whole universe and for renewal. A chanter told Trudy Griffin-Pierce that he needs the cane because he is old and his legs are weak.',
        'He is the in-law of Átsé Etsʼózí, the First Slender One in Orion. In-laws traditionally avoid each other, so the two are never in the sky together.',
        'I marked him with the head of the scorpion and Antares. Published drawings of the full figure don’t agree on every star.',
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
        'Gah Heetʼeʼii is usually identified as the hooked tail of Scorpius (Shaula, Lesath, and Kappa and Iota Scorpii). It sits very low in the south on summer and early fall evenings. Some older sources put it in Canis Major instead.',
      summary:
        'Gah Heetʼeʼii, Rabbit Tracks, is the curved tail of Scorpius, seen as the footprints a running rabbit leaves. It sits very low in the south on summer and early fall evenings. The way it tilts over the season told hunters when hunting could start, and the teaching is about holding back and taking care of the animals people depend on.',
      story: [
        'Maryboy and Begay explain it like this. When Rabbit Tracks tips onto its side in early fall, the fawns born that year are old enough to survive, and deer hunting can begin. Until then the animals are left alone.',
        'The chanter Hosteen Klah, as recorded by Franc Newcomb, said the same thing. Hunters put away their bows while the constellation stood upright, because young deer and antelope still needed their mothers.',
        'From this latitude the tracks never get very far above the southern horizon. Some older sources place the figure in Canis Major.',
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
        'Yikáísdáhá is the Milky Way, the band of light from the disk of our own galaxy. You can see it in every season. It is brightest toward Sagittarius and Scorpius on summer evenings. Before dawn in mid January it lies all the way around the horizon.',
      summary:
        'Yikáísdáhá, That Which Awaits the Dawn, is the Milky Way. Maryboy and Begay count it as the last of the eight main Diné constellations and say it stands for completeness. It is up all year and is brightest on summer evenings in the south.',
      story: [
        'The name comes from how its position changes through the night and the year, which tells you when dawn is close. Chanters told Trudy Griffin-Pierce that it seems to get brighter just before sunrise. Before dawn in mid January the whole band lies along the horizon, so you can see it in every direction.',
        'Published stories give it different origins. In the version recorded by Father Berard Haile, Black God sprinkled it across the sky after placing the constellations. In a retelling from the Natural History Museum of Utah, it formed when Coyote threw the leftover star material into the sky.',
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
        'Maʼii Bizǫʼ is usually identified as Canopus, the second brightest star in the night sky. From this latitude it only gets about one degree above the southern horizon, for a short time around midnight near the winter solstice. People still debate which star is meant.',
      summary:
        'Maʼii Bizǫʼ, the Coyote Star, is usually identified as Canopus. From Diné country it barely clears the horizon, about one degree up, due south around midnight in late December. In the star-placing story, Coyote put this one star in the south and named it after himself.',
      story: [
        'Maryboy and Begay tell it like this. The Holy People were making the constellations out of crystals, and Haashchʼééshzhiní, Black God, was carefully setting each star in place. Coyote asked to help. He put one star in the south and claimed it, placed a few more, and then got impatient. When no one was looking he grabbed the buckskin holding the rest of the crystals and threw it into the sky.',
        'That is why most stars are scattered, with no names and no constellation, and only the ones placed carefully have teachings. Maryboy and Begay add that Coyote’s mess is part of how a bigger order comes about.',
        'Other tellings say First Man and First Woman placed the stars. Trudy Griffin-Pierce notes that people still argue about which star is actually Coyote’s.',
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
      title: 'In the shelter',
      body: [
        'It’s a winter night near Canyon de Chelly, in Diné Bikéyah, the Navajo homeland. You’re sitting on the sandy floor of a rock shelter next to a small fire of juniper and pinyon.',
        'The shelter is a reconstruction based on published descriptions of one real site. Drag to look around, then click Next.',
      ],
      view: { azimuthDeg: 0, altitudeDeg: -2, fovDeg: 78 },
      ceiling: 1,
      time: '2026-12-01T21:00:00-07:00',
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
        'This is the sky over the canyon at 9 pm on December 1. Every star is where it would actually be at this place and time.',
        'The labeled figures are Diné constellations, each marked by its brightest stars.',
      ],
      view: { azimuthDeg: 0, altitudeDeg: 31, fovDeg: 80 },
      ceiling: 0,
      time: '2026-12-01T21:00:00-07:00',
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
      highlight: ['nahookos-biko', 'nahookos-bika', 'nahookos-biaad', 'fire'],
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
      time: '2026-12-02T04:30:00-07:00',
      highlight: ['nahookos-biko', 'nahookos-bika', 'nahookos-biaad'],
    },
    {
      id: 'find-dilyehe',
      title: 'Find Dilyéhé',
      body: [
        'Back to 9 pm. High in the east there is a tiny, tight group of stars that the Diné planting calendar is based on.',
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
      title: 'Explore on your own',
      body: [
        'Most of the stars you see don’t have names and aren’t part of any figure. One telling explains why. Open Maʼii Bizǫʼ, the Coyote Star, to read it.',
        'Use the journal on the right to open any constellation, and use "Turn the sky" to change the time and season. The summer constellations are below the horizon right now. All sources are listed under "Sources".',
      ],
      offSeasonBody: [
        'Use the journal on the right to open any constellation, and use "Turn the sky" to change the time and season. The summer constellations are below the horizon right now. All sources are listed under "Sources".',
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
