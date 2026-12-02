# 02 - Navajo (Diné) constellations: sky identifications, stories, and protocol

Research notes for the ASTR 2000 star ceiling website. Compiled 2026-12-01. Scope: star lore only (the archaeology of painted star ceilings is covered in a separate document).

Numbers in square brackets refer to the bibliography in section 9. The bibliography states, for every source, whether it was read directly or is known only through a secondary summary. Nothing here is quoted from memory: every statement was taken from a source opened during this research, and every story is paraphrased in my own words.

## 0. How to read this document

**Strength of evidence.** Each statement falls in one of three classes, and the text says which:

- **Well supported**: stated in a Navajo-authored educational source (Maryboy, Begay and Teren [1][2]; Irvin K. James in [4]) and consistent with the scholarly literature (Griffin-Pierce [5][7]).
- **Supported but variable**: published, but sources disagree or the teaching is known to vary by family, clan, or ceremonial specialty.
- **Uncertain**: single-source, inferred, or read only through a secondary summary.

**Most important limits of this research.**

1. The key Navajo-authored book, *Sharing the Skies* [3], could not be read directly. Its content is represented here by two free guides written by the same authors [1][2], whose constellation texts appear to be drawn from the book. Page numbers from the book are therefore not given anywhere.
2. Haile's *Starlore Among the Navaho* [9], Griffin-Pierce's 1992 book [6], and Chamberlain's 1983 article [11] could not be read directly. They are cited only through works that quote or summarize them [5][10].
3. Griffin-Pierce's 1987 dissertation [5] was read, but only as the university repository's machine-generated OCR text, which is noisy (scrambled word order, garbled Navajo words). Paraphrases from it are careful, but anything load-bearing should be checked against the PDF page images before being published on the site. No page numbers are cited from it.
4. The guide [1] is typeset in a legacy Navajo font, so in the PDF text layer Navajo letters appear as digits (for example "N1hook-s Bi'k2'"). Spellings here were converted by hand to standard diacritics (Náhookǫs Bi'ką'). Check them against the printed book before publishing.

## 1. Summary table

| # | Navajo name | English gloss | Sky identification | Confidence | Main sources |
|---|---|---|---|---|---|
| 1 | Náhookǫs Bi'ką' | Male Revolving One | Big Dipper and more of Ursa Major | high | [1][4][5][13] |
| 2 | Náhookǫs Bi'áád | Female Revolving One | Cassiopeia (minority: Ursa Minor) | medium | [1][4][5][13][17] |
| 3 | Náhookǫs Bikǫ' | Central Fire | Polaris | high | [1][4][5] |
| 4 | Dilyéhé | no agreed translation | Pleiades | high | [1][5][10][13] |
| 5 | Átsé Ets'ózí | First Slender One | Orion | high | [1][5][13] |
| 6 | Hastiin Sik'aí'ií | Man with Feet Apart | Corvus plus surrounding stars | medium | [1][5][13] |
| 7 | Átsé Etsoh | First Big One | upper/front Scorpius plus adjacent stars | medium | [1][5][13] |
| 8 | Gah Heet'e'ii | Rabbit Tracks | tail of Scorpius (older minority: Canis Major) | medium | [1][5][13][18] |
| 9 | Yikáísdáhá | That Which Awaits the Dawn | Milky Way | high | [1][5] |
| 10 | Ma'ii Bizǫ' | Coyote Star | Canopus (disputed) | medium | [1][5][7][17] |
| 11 | Ii'ni | Thunder | Pegasus (body) plus a feather of stars starting at Denebola | low | [1][2] |
| 12 | Shash | Bear | Sagittarius | low | [1][22] |
| 13 | Tł'iish Tsoh | Big Snake | Puppis and Canis Major | low | [1] |
| 14 | Sǫ' Doo Nidízídí | Morning Star / monthless star | unclear: Venus, or Coyote's star | low | [5][10][17] |
| 15 | Sǫ' Ahóts'i'í | Pinching (Doubtful) Stars | Hyades with Aldebaran | low | [1][5] |
| 16 | Tiníléí | Gila Monster | Andromeda (Stellarium "Lizard") | low | [1][13] |

"Confidence" rates how well the sky identification and the teaching are documented in sources I could read; "low" usually means a single source and no story, not that the constellation is unimportant.

Numbers 1 to 9 make up the "eight main constellations" in both the Navajo-authored guide [1] and Griffin-Pierce's fieldwork [5]. The count comes out at eight in two different ways: the guide treats the Male and Female Revolving Ones and the Central Fire as one constellation [1], while Griffin-Pierce lists the two Náhookǫs separately and treats Polaris as a single star [5].

The guide [1] lists further names without stories, and in a few cases deliberately without precise locations (see section 3.4): Dahsání (Porcupine, northeastern sky), Tsetah Dibé (Mountain Sheep, the Beehive Cluster in Cancer), Hooghan (Hogan, northern sky), Táchééh (Sweat Lodge), K'aalógii (Butterfly, southern sky), Haashch'ééshzhiní (Black God, near the Pleiades), the Hero Twins Naayéé' Neizghání (Monster Slayer) and Tóbájíshchíní (Born for Water), Yé'iitsoh (Giant), Asdzáán Nádleehé (Changing Woman, Hyades) and Yoołgai Asdzáán (White Bead Woman, Hyades), Haashch'ééłti'í (Talking God, linked to the pre-dawn eastern sky) and Haashch'éé'ooghaan (Hogan God), plus the Sun (Jóhonaa'éí) and Moon (Tł'éhonaa'éí) [1]. The spellings in this paragraph are my conversions from the legacy font and are the least certain spellings in this document.

## 2. The Stellarium "Navajo" sky culture (source of HIP numbers and lines)

### 2.1 What it is

- Location requested: `github.com/Stellarium/stellarium-skycultures`, directory `navajo`. It contains `index.json` (2,150 bytes), `description.md` (631 bytes), and a `po/` folder of translations. **There are no illustration or image files.** [13]
- A second, slightly different copy lives in the main Stellarium repository at `skycultures/navajo` (`index.json`, `description.md`, `CMakeLists.txt`); again no illustrations. [14]
- Authorship, from `description.md` in both copies: contributed by Karrie Berglund of Digitalis Education Solutions, Inc., "based primarily on the book Star Trails-Navajo by Don Childrey" [13][14][15]. The skycultures copy adds that it is contributed for educational purposes and based on findings disseminated by the Clark Foundation, and lists the Navajo Nation website as its only reference. The main-repository copy lists the Navajo Nation website, three pages under a "vondel" path at clarkfoundation.org (titled dilyehe, rabbit, and laws; presumably by Von Del Chamberlain), and a UCAR "Windows to the Universe" mythology page. The clarkfoundation.org links are dead and could not be read.

### 2.2 License (reported precisely)

- **Data license**: the `## License` section of `description.md` reads, in full, "GNU GPL v2.0". This is the same in both repositories [13][14]. There is no "or later" wording in that file and no separate license for the star-line data.
- **Illustration license**: not applicable. Neither repository contains any Navajo illustrations, so there is no illustration license to report and nothing was downloaded.
- The `stellarium-skycultures` GitHub repository has no repository-level license that GitHub recognizes (the GitHub API returns `license: null` for it, checked 2026-12-01), so the per-culture statement above is the operative one.
- **Practical consequence**: the line figures are a creative arrangement derived from Childrey's book and distributed under GPL v2.0. If the website copies those line lists, the GPL's terms (keep the license notice, make the corresponding source available under the same license) apply to that data. Bare facts such as "the Pleiades" or "the seven stars of the Big Dipper" are not affected. The JSON deliverable therefore also offers `simpleLines` for the Big Dipper and Cassiopeia built from the ordinary Western asterisms, which a Navajo source itself describes as seven and five stars [4]. This is my reading of the license, not legal advice.

### 2.3 What it contains, and what it does not

Eight figures, with English labels only (no Navajo names except "Dilyehe"): Revolving Male, Revolving Female, Man with Feet Apart, Lizard, Dilyehe, First Big One, Rabbit Tracks, First Slim One [13]. It has **no** entries for Polaris/Central Fire, the Milky Way, the Coyote Star, Thunder, Bear, or Big Snake.

Important cautions for an accuracy-graded project:

- These are a modern illustrator's stick figures, not traditional star lists. Several vertices are stars of magnitude 6 to 10, far too faint to matter to a naked-eye tradition; they are there to shape the drawing [13][14][16].
- Some bright stars one might expect are not used: Schedar (Alpha Cassiopeiae, HIP 3179) is absent from Revolving Female, and Antares (HIP 80763) and Acrab (Beta Scorpii, HIP 78820) are absent from First Big One [13][16].
- The guide by Maryboy, Begay and Teren says Hastiin Sik'aí'ií has 32 stars in Navajo cosmology [1]; the Stellarium figure uses 18 [13].
- The two repositories differ: the main-repository copy adds (and in two figures drops) faint vertices in Revolving Male, Revolving Female, Lizard, First Big One, and First Slim One. Dilyehe, Rabbit Tracks, and Man with Feet Apart are identical in both [13][14].

### 2.4 Star identifications for each Stellarium figure

HIP numbers and polylines are exactly as in `index.json` of the skycultures repository [13]; a polyline "a-b-c" means segments a-b and b-c. Star names, constellation, and visual magnitude were looked up in the HYG database v3.8 [16] and are printed in HYG's own format (a proper name where one exists, otherwise the Flamsteed/Bayer designation such as "14Tau UMa" for Tau Ursae Majoris, otherwise the HD number). The same data, as [hipA, hipB] pairs, is in `research/constellations-draft.json` (`lines` from [13], `linesAlt` from [14]).

**Revolving Male** (`CON navajo 001`): 18 stars

| HIP | Star | Const. | Mag |
|---|---|---|---|
| 62956 | Alioth | UMa | 1.8 |
| 64906 | 21 CVn | CVn | 5.1 |
| 67301 | Alkaid | UMa | 1.9 |
| 65378 | Mizar | UMa | 2.2 |
| 60485 | 5 CVn | CVn | 4.8 |
| 68756 | Thuban | Dra | 3.7 |
| 59774 | Megrez | UMa | 3.3 |
| 54061 | Dubhe | UMa | 1.8 |
| 46733 | 23 UMa | UMa | 3.6 |
| 45075 | 14Tau UMa | UMa | 4.7 |
| 42527 | 4Pi 2UMa | UMa | 4.6 |
| 53910 | Merak | UMa | 2.3 |
| 51459 | 36 UMa | UMa | 4.8 |
| 48402 | 30Phi UMa | UMa | 4.5 |
| 47006 | 26 UMa | UMa | 4.5 |
| 58001 | Phecda | UMa | 2.4 |
| 62223 | La Superba | CVn | 5.4 |
| 63125 | Cor Caroli | CVn | 2.9 |

Polylines: 62956-64906-67301-65378-62956; 60485-62956-68756; 62956-59774-54061-46733-45075-42527; 54061-53910-51459-48402-47006; 53910-58001-60485-62223-63125

Main-repository copy differs: adds HIP 67429 (HD 234074, UMa, mag 9.1), HIP 67848 (86 UMa, UMa, mag 5.7), HIP 64839 (unnamed, CVn, mag 10.1), HIP 61611 (HD 233959, UMa, mag 9.5).

**Revolving Female** (`CON navajo 002`): 13 stars

| HIP | Star | Const. | Mag |
|---|---|---|---|
| 13268 | Miram | Per | 3.8 |
| 9220 | HD 11857 | Cas | 6.0 |
| 8886 | Segin | Cas | 3.4 |
| 7956 | HD 10222 | Cas | 7.0 |
| 9480 | 48 Cas | Cas | 4.5 |
| 4427 | Cih | Cas | 2.1 |
| 746 | Caph | Cas | 2.3 |
| 110991 | 27Del Cep | Cep | 4.1 |
| 2920 | Fulu | Cas | 3.7 |
| 116584 | 16Lam And | And | 3.8 |
| 6686 | Ruchbah | Cas | 2.7 |
| 12239 | HD 16024 | Cas | 5.8 |
| 11569 | Iot Cas | Cas | 4.5 |

Polylines: 13268-9220-8886-7956-9480; 7956-4427-746-110991; 746-2920-116584; 2920-6686-9220; 8886-12239-11569-8886

Main-repository copy differs: adds HIP 10000 (HD 12938, Cas, mag 8.8), HIP 7984 (unnamed, Cas, mag 9.0), HIP 10388 (HD 13427, Cas, mag 7.4), HIP 10557 (HD 13686, Cas, mag 7.0), HIP 12222 (unnamed, Cas, mag 8.6), HIP 9909 (HD 12735, Cas, mag 9.1); omits HIP 9220, HIP 7956, HIP 12239.

**Man with Feet Apart** (`CON navajo 003`): 18 stars

| HIP | Star | Const. | Mag |
|---|---|---|---|
| 61941 | Porrima | Vir | 2.7 |
| 64238 | 51The Vir | Vir | 4.4 |
| 61740 | 26Chi Vir | Vir | 4.7 |
| 60965 | Algorab | Crv | 2.9 |
| 61359 | Kraz | Crv | 2.6 |
| 62683 | HD 111597 | Cen | 4.9 |
| 59316 | 2Eps Crv | Crv | 3.0 |
| 59199 | Alchiba | Crv | 4.0 |
| 57936 | Bet Hya | Hya | 4.3 |
| 59803 | Gienah | Crv | 2.6 |
| 60019 | HD 107038 | Vir | 7.5 |
| 56633 | 21The Crt | Crt | 4.7 |
| 60816 | HD 108510 | Vir | 6.8 |
| 60900 | HD 108643 | Vir | 8.2 |
| 59961 | HD 106952 | Vir | 7.8 |
| 59872 | HD 106775 | Vir | 8.0 |
| 61578 | HD 109756 | Vir | 7.0 |
| 61542 | HD 109685 | Vir | 8.5 |

Polylines: 61941-64238-61740-60965-61359-62683; 61359-59316-59199-57936; 59316-59803-60019-56633; 60019-60816-61740; 60816-60900-59961-59872-61578-61542-60900

Main-repository copy: same stars and same polylines.

**Lizard** (`CON navajo 004`): 15 stars

| HIP | Star | Const. | Mag |
|---|---|---|---|
| 12777 | 13The Per | Per | 4.1 |
| 7607 | Nembus | And | 3.6 |
| 9640 | Almach | And | 2.1 |
| 8068 | Phi Per | Per | 4.0 |
| 9505 | 4 Per | Per | 5.0 |
| 4436 | 37Mu And | And | 3.9 |
| 1366 | 24The And | And | 4.6 |
| 2912 | 29Pi And | And | 4.3 |
| 677 | Alpheratz | And | 2.1 |
| 113881 | Scheat | Peg | 2.4 |
| 3092 | 31Del And | And | 3.3 |
| 5447 | Mirach | And | 2.1 |
| 5586 | 83Tau Psc | Psc | 4.5 |
| 10064 | 4Bet Tri | Tri | 3.0 |
| 10670 | 9Gam Tri | Tri | 4.0 |

Polylines: 12777-7607; 12777-9640; 7607-8068-9505; 7607-4436-1366; 4436-2912-677-113881; 677-3092-5447-5586; 5447-9640-10064-10670

Main-repository copy differs: adds HIP 9808 (HD 12740, Per, mag 7.9), HIP 10777 (HD 14164, And, mag 8.8), HIP 114 (HD 224882, Peg, mag 8.0).

**Dilyehe** (`CON navajo 005`): 6 stars

| HIP | Star | Const. | Mag |
|---|---|---|---|
| 17847 | Atlas | Tau | 3.6 |
| 17851 | Pleione | Tau | 5.0 |
| 17702 | Alcyone | Tau | 2.9 |
| 17608 | Merope | Tau | 4.1 |
| 17499 | Electra | Tau | 3.7 |
| 17531 | Taygeta | Tau | 4.3 |

Polylines: 17847-17851-17702-17847; 17702-17608-17499-17531-17702

Main-repository copy: same stars and same polylines.

**First Big One** (`CON navajo 006`): 20 stars

| HIP | Star | Const. | Mag |
|---|---|---|---|
| 79593 | Yed Prior | Oph | 2.7 |
| 78727 | Xi Sco (HD 144069) | Sco | 4.16 |
| 76333 | Zubenelhakrabi | Lib | 3.9 |
| 77853 | 46The Lib | Lib | 4.1 |
| 76470 | 39Ups Lib | Lib | 3.6 |
| 75177 | Phi1Lup | Lup | 3.6 |
| 78401 | Dschubba | Sco | 2.3 |
| 78265 | Fang | Sco | 2.9 |
| 78104 | Iklil | Sco | 3.9 |
| 77634 | 5Chi Lup | Lup | 4.0 |
| 78384 | Eta Lup | Lup | 3.4 |
| 81266 | Paikauhale | Sco | 2.8 |
| 82396 | Larawag | Sco | 2.3 |
| 82514 | Xamidimura | Sco | 3.0 |
| 80975 | 9Ome Oph | Oph | 4.5 |
| 80894 | 8Phi Oph | Oph | 4.3 |
| 81377 | 13Zet Oph | Oph | 2.5 |
| 84012 | Sabik | Oph | 2.4 |
| 79375 | 15Psi Sco | Sco | 4.9 |
| 79882 | Yed Posterior | Oph | 3.2 |

Polylines: 79593-78727-76333-77853-76470-75177; 78727-78401-78265-78104-77634-78384; 78104-81266-82396-82514; 81266-80975-80894-81377-84012; 81377-79375-79882; 79375-79593

Main-repository copy differs: adds HIP 80248 (HD 147575, Oph, mag 7.5), HIP 80840 (HD 148743, Oph, mag 6.5), HIP 80862 (HD 148804, Oph, mag 9.3), HIP 79545 (HD 145937, Oph, mag 8.2), HIP 80016 (HD 147082, Sco, mag 8.1); omits HIP 79375, HIP 79882.

**Rabbit Tracks** (`CON navajo 007`): 4 stars

| HIP | Star | Const. | Mag |
|---|---|---|---|
| 85927 | Shaula | Sco | 1.6 |
| 86670 | Kap Sco | Sco | 2.4 |
| 87073 | Iot1Sco | Sco | 3.0 |
| 85696 | Lesath | Sco | 2.7 |

Polylines: 85927-86670-87073; 86670-85696

Main-repository copy: same stars and same polylines.

**First Slim One** (`CON navajo 008`): 18 stars

| HIP | Star | Const. | Mag |
|---|---|---|---|
| 22957 | 9Omi2Ori | Ori | 4.1 |
| 22449 | Tabit | Ori | 3.2 |
| 22549 | 3Pi 4Ori | Ori | 3.7 |
| 22797 | 8Pi 5Ori | Ori | 3.7 |
| 28614 | 61Mu Ori | Ori | 4.1 |
| 27989 | Betelgeuse | Ori | 0.5 |
| 28686 | HD 41076 | Ori | 6.1 |
| 29508 | HD 42770 | Ori | 6.6 |
| 29138 | HD 42035 | Ori | 6.5 |
| 26207 | Meissa | Ori | 3.4 |
| 25336 | Bellatrix | Ori | 1.6 |
| 25930 | Mintaka | Ori | 2.2 |
| 25281 | 28Eta Ori | Ori | 3.4 |
| 24436 | Rigel | Ori | 0.2 |
| 26311 | Alnilam | Ori | 1.7 |
| 26727 | Alnitak | Ori | 1.7 |
| 26199 | HD 36960 | Ori | 4.8 |
| 27366 | Saiph | Ori | 2.1 |

Polylines: 22957-22449-22549-22797; 28614-27989-28614-28686-29508-29138-28614; 27989-26207; 27989-25336; 27989-25930-25281-24436; 25930-26311-26727-27989; 26727-26199-27366

Main-repository copy differs: adds HIP 28171 (HD 40086, Ori, mag 8.7).

Stars that are not in Stellarium's Navajo data but are needed for the site, with catalogue numbers checked in HYG [16]: Polaris = HIP 11767; Canopus = HIP 30438; Denebola = HIP 57632; Aldebaran = HIP 21421; Antares = HIP 80763; Schedar = HIP 3179.

## 3. Cultural protocol (read this before building the site)

### 3.1 Star stories are winter stories

**Well supported.** The Navajo-authored guide has a section on Navajo protocol. It says that the content of the Navajo Skies show consists of Winter Stories, which are properly told only in the winter months, approximately the end of September to the beginning of March [1]. The end of the season is marked by the First Thunder of spring, which the guide says is important enough to be announced on the Navajo radio station KTNN [1]. The start is often linked to the first of the nine-night winter Yé'ii Bicheii ceremonies at Shiprock, New Mexico [1]. The authors ask planetariums and classrooms not to present the material outside late September to early March, and warn that institutions doing so may be criticized by Navajo community members [1].

Other sources give the same season with slightly different edges:

| Source | Start | End |
|---|---|---|
| Maryboy, Begay, Teren [1][2] | late September | early March; first thunder of spring |
| Griffin-Pierce, from chanters [5] | when Dilyéhé appears at evening twilight, about the end of October (start of the Nightway season) | first thunderstorms, about February |
| Sandoval as recorded by O'Bryan, summarized in [5] | the December month is when it becomes proper to begin telling the sacred stories | the February month is the last in which they may be told to the young |
| San Juan School District Heritage Language Resource Center, via Utah State Archives [20] | October (Coyote stories; "when frost is on the ground") | February |
| Denise Yazzie Jensen, Navajo Preparatory School, quoted in ICT [21] | creation stories are told only in winter | (not stated) |

Reasons given: winter is when the animals that figure in the stories are hibernating [21]; and the "season when the thunder sleeps" is the time when it is considered safe to speak of powerful beings [23] (that last source is tertiary).

**One summer exception.** The guide says that a shorter version of the sky stories may be shared for educational or healing purposes at midsummer, during the summer solstice and the two weeks after it [1].

**Is December 1 inside the season?** Yes, under every definition found: late September to early March [1], end of October to first thunder [5], and October through February [20]. It sits at the opening edge of the narrowest definition (the December month in the Sandoval/O'Bryan account [5]; traditional Navajo months follow the moon, so the exact start shifts from year to year). **Conclusion: presenting the stories on December 1 is in season.** The project should still say on the site that these are winter stories.

### 3.2 Related winter practices

String games are also winter-only, and some string figures represent constellations: Griffin-Pierce reports that Dilyéhé and Átsé Ets'ózí are still made as string figures [5], and the Utah State Archives page lists shoe and string games as winter activities [20]. The guide lists string games as a classroom activity [1].

### 3.3 There is no single correct version

**Well supported.** Maryboy and Begay state that pieces of the star stories are held by different families and clans, that variation is acknowledged, and that there is no one correct way to tell them because each version has its own integrity and lineage, often tied to healing ways [1]. Griffin-Pierce's central finding is the same: chanters interpret the same constellation differently depending on their ceremonial specialty, while sharing the same organizing principles [5]. The site should say "one telling says" rather than "the Navajo believe".

### 3.4 Knowledge that is restricted or should not be reproduced

- The guide says that in a few instances the authors have not located a constellation precisely, "in accordance with the wishes of our Navajo elders" [1]. The site should not try to fill those gaps by guessing.
- Sandpaintings are sacred healing designs [5]. Griffin-Pierce records the view of most chanters that if one constellation is drawn in a sandpainting of the night sky then all must be drawn, or the painting is incomplete and dangerous [5]. Recommendation: describe sandpaintings in words and do not redraw or imitate sandpainting designs on the site.
- Stars have a dangerous side in some ceremonial contexts (for example the Big Starway) [5]. The Black God branch of the Nightway is rarely performed [5]. This material is ceremonial; the site should go no further than the brief published summaries given here.
- The paintings of the constellations by Navajo artist Melvin Bainbridge used in IEI materials are copyrighted, and the IEI booklet states they may not be used elsewhere without written permission from IEI [2]. Do not copy them.
- Naming: the people call themselves Diné, "The People" [1]. Using both names (Diné and Navajo) follows the practice of the Navajo-authored sources.

### 3.5 Suggested wording and behavior for the site (my recommendations, not from a source)

- Show a short notice such as: "These are winter stories. Diné tradition is to tell them only in winter, from about the first frost of autumn until the first thunder of spring." Consider a gentle reminder outside that window (roughly March through late September) rather than blocking the page; the midsummer exception in [1] supports educational sharing at the solstice, but the authors' request about their own show is strict.
- Attribute each telling to its published source and say that versions differ.
- Credit Maryboy and Begay and the Indigenous Education Institute prominently, and link to sharingtheskies.com [26].

### 3.6 Disagreements about identifications are part of the record

Griffin-Pierce's catalogue of earlier literature shows real disagreement for three of the main constellations (section 5 gives details): Náhookǫs Bi'áád (Cassiopeia or Ursa Minor), Hastiin Sik'aí'ií (Corvus or Orion), and Gah Heet'e'ii (tail of Scorpius or stars in Canis Major) [5]. The site should show these as "usually identified as".

## 4. How the stars were placed

### 4.1 The Black God and Coyote version

**Supported but variable (several published variants).**

As told by Maryboy and Begay: long ago the Holy Beings were making exact constellation forms out of crystals, which were the stars. Haashch'ééshzhiní, Black God, was placing each star with a purpose and position in the Upper Darkness (the sky). He set out the two Náhookǫs first, then Dilyéhé and Átsé Ets'ózí, then others. Coyote came by, asked what was happening, and was allowed to help. He put one star in the south and claimed it as the Coyote Star, placed a few more for himself, including the North Star, and then lost patience. When nobody was watching he seized the buckskin holding the remaining crystals and flung it upward, so the crystals flew in all directions. That is why so many stars have no names and belong to no constellation [1][2].

As recorded by Father Berard Haile from a chanter, and quoted by Schulz and summarized by Griffin-Pierce: Black God came into the hogan of creation with the Pleiades lodged at his ankle. He stamped his foot four times, moving the cluster to his knee, his hip, his shoulder, and finally his left temple, where he said it would stay. This showed the Holy People that he had the power to beautify the "dark upper". He then placed the constellations in an orderly way, gave them an igniter star so they could shine, and sprinkled the Milky Way. While he rested, Coyote snatched his fawnskin pouch and scattered the remaining crystals across the sky; only the stars Black God placed have names. Coyote kept one last star and placed it carefully in the south: the "monthless star", now called the Coyote Star [10][5][9]. Griffin-Pierce's summary of Haile lists the constellations Black God placed: Man with Feet Apart, Horned Rattler, Bear, Thunder, First Big One, the Revolving Male and Revolving Female, First Slender One, the Pinching Stars, Rabbit Tracks, and the Pleiades [5]. (That passage of the OCR text is badly scrambled; the list of constellations is clear, but the order and the direction assigned to each should be checked against the original before use.)

### 4.2 The First Man and First Woman version

**Supported but variable.**

In the telling by Irvin K. James (2001) printed in the NASA and Navajo Nation educator guide: Haashch'ééłti'í (Talking God) laid a flawless buckskin on the ground and precious stones were brought to build patterns. First Man made the pattern of the Big Dipper from seven stones; First Woman made Cassiopeia from five. They placed the two patterns in the northern sky with their own fire hearth, the North Star, between them [4]. Coyote does not appear in the printed excerpt.

In the Natural History Museum of Utah's retelling: First Man, First Woman, Coyote, and the Holy People gathered pieces of mica. First Man placed the Big Dipper, First Woman placed the second Náhookǫs (identified there as the Little Dipper), and First Man placed the Pleiades. Coyote placed three red stars for himself, including Canopus and the morning star, and then threw the bag of mica into the sky, which formed the Milky Way [17].

The Utah State Archives describes a Navajo-language story from the San Juan School District, *Ma'ii so' yaayiighaz* (Coyote Tosses the Stars), in which Coyote tosses the stars and claims Polaris as his [20].

### 4.3 Who placed the stars: what the scholarship says

Griffin-Pierce notes that accounts disagree about which Holy People were responsible: some name Black God (Haile's source), others First Man and First Woman or other supernaturals. All versions share the theme of the universe as an orderly system in which the constellations were deliberately placed and named [5]. The guide adds that Talking God took part in creating the constellations [1].

### 4.4 What the story teaches

- Order and disorder belong together. Griffin-Pierce calls Coyote the patron of disorder, and contrasts the scattered stars with the constellations, which she describes as a cultural text that indexes moral stories [7].
- The Navajo-authored guide says Coyote creates chaos and thereby a larger order in the universe, and that the story explains why so many stars have no names [1].

## 5. The constellations one by one

Format for each: names; sky identification; season and calendar role; story and teachings (paraphrased); ceremonial art.

### 5.1 Náhookǫs Bi'ką' - Male Revolving One

- **Names.** Náhookǫs Bi'ką' [1]; Náhookǫs Biką'ii [17][5][4]. The spelling "Náhookos" without the nasal hook under the second o is a simplification. Glosses: Male Revolving One [1], Revolving Male [13].
- **Sky.** The Big Dipper: "part of Ursa Major, including the Big Dipper" [5]; Big Dipper, Ursa Major [1][4]. Stellarium's figure adds stars of Ursa Major's legs, Canes Venatici, and Thuban [13]. Confidence: high for the Big Dipper core.
- **Season.** Always in the northern sky, turning around Polaris. The word Náhookǫs is also the Navajo word for north, referring to this motion [1]. Irvin K. James says the male constellation reigns over the fall and winter activities and the winter healing ceremonies (such as the Yé'ii Bicheii), and the female over spring and summer ceremonies [4].
- **Story and teachings.** A male warrior and leader who protects his people, and a father who protects his family [1]. Náhookǫs refers to a double motion, revolving while turning [1]. Always paired with the Female Revolving One [1]. One chanter described the pair as a couple at home around their fire (Polaris), teaching people to stay at home, around their own fire [5]. Other chanters read the pair as the bows of Monster Slayer and Born for Water, or connected the figure with a bowstring design [5].
- **Art.** One of the eight constellations on the body of Father Sky in sandpaintings of the heavens [5].

### 5.2 Náhookǫs Bi'áád - Female Revolving One

- **Names.** Náhookǫs Bi'áád [1]; Náhookǫs Ba'áadii [4][5]; Náhookǫs Ba'áádii [17].
- **Sky.** Cassiopeia according to [1], [4], [13], and the chanters Griffin-Pierce interviewed (along with Haile, the Franciscan Fathers, Newcomb, and Pinxten) [5]. **Disagreement:** Griffin-Pierce's catalogue records that Klah (via Wheelwright), O'Bryan, Wyman, and Yazzie gave Ursa Minor instead [5], and the Natural History Museum of Utah page calls it the Little Dipper [17]. Confidence: medium.
- **Season.** Circles Polaris opposite the Big Dipper. Associated by James with the spring and summer ceremonies [4].
- **Story and teachings.** A woman who exemplifies motherhood and regeneration. Her tools are the grinding stone and stirring sticks, which ensure she can feed her family [1]. James says the patterns depict the proper roles and responsibilities of families [4].
- **Art.** On Father Sky in sandpaintings [5].

### 5.3 Náhookǫs Bikǫ' - Central Fire

- **Sky.** Polaris, the North Star [1][4][5]. Confidence: high.
- **Story and teachings.** The central fire of the hogan. It never moves, so it gives stability; it joins the other two Náhookǫs into one; and it is said to represent human consciousness [1]. In the NASA guide it is the fire hearth of First Man and First Woman, placed between their two constellations [4].
- **Variant.** In some tellings Coyote claims the North Star [1][20], and the guide says Polaris is one of four Coyote Stars [1].
- **Art.** Woven at the center of the ceremonial basket, from which the design spirals outward counterclockwise [1].

### 5.4 Dilyéhé - the Pleiades

- **Name.** No agreed translation [5]. Published glosses: "Pin-like Sparkles" and "Sparkling Seeds" [1]; "Sparkling Figure" or "Sparkling Particles" [10, citing 6].
- **Sky.** The Pleiades. Confidence: high.
- **Season and calendar role (well supported).**
  - Planting: the saying "don't let Dilyéhé see you plant your seeds" [1] (also given by a chanter in [5]). The cluster sets in the evening west in early May and rises again before dawn in late June or early July (near the summer solstice in [5]); planting belongs to the time when it is out of sight [1][5].
  - Ceremonial season: the Nightway season begins when Dilyéhé appears at twilight at about the end of October and ends with the first thunderstorms; this is also the season when it is proper to discuss the stars [5].
  - Night clock: chanters use its position to time the dawn songs [5]. There are set names for its positions through the night [10, citing 6].
  - Its twilight appearance coincides with the first autumn frost [10].
- **Stories (variable).** Black God and the stamping of the foot (section 4.1) [10][5]. Seven mischievous boys who snatch the seeds of people who plant too late; a group of boys followed by a woman with a buckskin, who pass over a hill and out of sight; the Hard Flint Boys (Béésh Ashiké); and a family of several generations [1].
- **Art.** On the left temple of Black God's mask [10]. On Father Sky in sandpaintings [5]. Made as a string figure [5].

### 5.5 Átsé Ets'ózí - First Slender One

- **Names.** Átsé Ets'ózí [1]; 'Átsé'ets'ózí [5]. First Slender One or First Slim One [1][5][13].
- **Sky.** Orion [1][5][13]. Confidence: high.
- **Season.** Seen in every season except part of the summer; related to planting [1].
- **Story and teachings.** A young warrior with bow and arrow [1]. Called the son-in-law of Átsé Etsoh; the two are never in the sky at the same time, which the guide links to in-law avoidance [1]. One chanter described a curved line of stars beside him as a digging stick whose twilight position in late April or early May signals planting [5] (OCR partly garbled; verify).
- **Art.** On Father Sky in sandpaintings; made as a string figure [5].

### 5.6 Hastiin Sik'aí'ií - Man with Feet Apart

- **Names.** Hastiin Sik'aí'ií [1]; Hastiin Sik'ai'í [5]. Man with a Firm Stance with Legs Ajar [1]; Man with Feet Apart [13].
- **Sky.** Includes Corvus but is larger, with 32 stars [1]. Corvus in [5] (chanters, the Franciscan Fathers, Haile) and [13]. **Disagreement:** Griffin-Pierce's catalogue records that O'Bryan, Brewer, and Wyman identified this name with Orion [5]. Confidence: medium.
- **Season.** Emerges in early October, in the month Ghąąjį', the parting of the seasons, and is fully manifest in November. It is an indicator that the major winter ceremonies can begin [1]. (In the evening sky Corvus is a spring and summer constellation for northern observers [29], so the October emergence is a pre-dawn one; that inference is mine.)
- **Story and teachings.** Solidarity, strength, and continuity, and the parting of the seasons [1]. One chanter associated this figure with concentration and searching, like scanning for someone who has left the hogan [5]. It is among the constellations Black God placed in Haile's account [5].
- **Art.** On Father Sky in sandpaintings [5].

### 5.7 Átsé Etsoh - First Big One

- **Names.** Átsé Etsoh [1]; 'Átsé'etsoh [5].
- **Sky.** The upper part of Scorpius together with adjacent stars [1]; the front part of Scorpius [5], and according to one chanter part of Sagittarius as well [5]. Stellarium's figure spreads into Ophiuchus, Libra, and Lupus and does not use Antares [13]. Confidence: medium.
- **Season.** A summer evening constellation (general astronomy). Never in the sky with Orion [1].
- **Story and teachings.** An elderly man with a cane and a basket of seeds, standing for the wisdom of elders [1]. One chanter said he is an old man who needs a cane, and that the figure represents old age [5]. Haile thought the name suggests First Man [5]. One chanter arranged the eight constellations as four male-female pairs standing for babyhood, youth, adulthood, and old age (the two Náhookǫs; Dilyéhé and Átsé Ets'ózí; Hastiin Sik'aí'ií and Átsé Etsoh; Gah Heet'e'ii and Yikáísdáhá) [5][8] (pairing read from garbled OCR; verify before use).
- **Art.** On Father Sky in sandpaintings [5].

### 5.8 Gah Heet'e'ii - Rabbit Tracks

- **Names.** Gah Heet'e'ii [5]; Gah Hahat'ee [1]; Gah Heeht'e'ii [18].
- **Sky.** The lower curved tail of Scorpius [1][5][13][18]. **Disagreement:** older sources in Griffin-Pierce's catalogue (the Franciscan Fathers, Haile, O'Bryan, Wyman) place Rabbit Tracks in or below Canis Major [5]. Confidence: medium.
- **Season and calendar role.** A hunting calendar. Hosteen Klah, as recorded by Newcomb: while the constellation is in one position hunters lay aside their bows; when it tips to the east the young deer and antelope are independent and hunting begins [5]. The guide: when Rabbit Tracks turns on its side in early fall, deer are old enough to survive without their mothers, and deer hunting begins [1]. The museum page says its appearance on the southwestern horizon in autumn signals the start of deer hunting [18].
- **Story and teachings.** Honors the rabbit as a food source, according to one chanter [5]. The implied teaching is restraint in hunting until the young can live on their own.
- **Art.** On Father Sky in sandpaintings [5].

### 5.9 Yikáísdáhá - That Which Awaits the Dawn

- **Names.** Yikáísdáhá [1][5]; the IEI website spells it Yikáísídáhá [26].
- **Sky.** The Milky Way. Confidence: high.
- **Season.** In the pre-dawn hours of mid January the band lies along the horizon in a full circle [1].
- **Story and teachings.** Chanters said it glows more brightly just before daybreak [5]. It is the last of the eight main constellations and signifies completeness [1]. Origins vary: sprinkled by Black God [10][5]; made when Coyote threw the bag of mica [17]; or the ashes of an ash bread that Coyote stole from First Man and First Woman [5].
- **Art.** Drawn in sandpaintings as a crosshatched line [1]. A tertiary source describes it on Father Sky's body as zigzag dotted lines [24].

### 5.10 Ma'ii Bizǫ' - Coyote Star

- **Sky.** Canopus [1][17][5]. **Disputed:** Griffin-Pierce writes that people still debate whether Canopus is Coyote's star [7]; accounts also differ on whether there is one star or three [5]. The guide says there are four Coyote Stars, including Polaris [1]. Confidence: medium.
- **Season.** From Navajo land Canopus appears due south, low on the horizon; it can be seen in late December near the winter solstice around midnight [1]. Haile's source called Coyote's star the monthless star [10][5].
- **Story and teachings.** Coyote took part in placing the stars and put one in the south, naming it for himself [1]. The star is described as red-orange [1] (a star that low on the horizon is reddened by the atmosphere; that explanation is mine).

### 5.11 Ii'ni - Thunder

- **Names.** Ii'ni, glossed Thunder [1].
- **Sky.** Pegasus for the body, and a feather of six stars beginning with Denebola in Leo [1]. Confidence: low (single source, outline only).
- **Season.** Builds up over many months: the first feather star (Denebola) appears in September or October, the feather is complete by February or March, and the body appears from March to May [1].
- **Story and teachings.** Associated with the First Thunder of spring [1]. Described as similar or related to the Bear constellation [1][2]. Thunder is also on Haile's list of constellations placed by Black God [5]. Maryboy and Begay discuss this constellation in a 2026 book chapter [28] (abstract only seen).

### 5.12 Shash - Bear

- **Sky.** Sagittarius [1][2]. Confidence: low.
- **Season and role.** An indicator of spring [26]. A University of New Mexico reference entry citing *Sharing the Skies* says the tip of the Bear first appears in the pre-dawn sky in early spring, a sign of coming rain and planting [22].
- **Story.** No narrative was found in the sources that could be read. Bear appears in Haile's list of constellations placed by Black God [5].

### 5.13 Tł'iish Tsoh - Big Snake

- **Sky.** Puppis and Canis Major [1] (the guide prints the name as Tłish Tsoh). Confidence: low.
- **Story.** None found in the sources that could be read. Big Snake and Horned Rattler both appear among the secondary constellations in Griffin-Pierce's catalogue [5]. **Gap:** this needs the printed book [3] or Haile [9].

### 5.14 Sǫ' Doo Nidízídí - Morning Star, or the monthless star

- **Conflicting evidence. Confidence: low.**
  - The museum retelling lists Sǫ' Doo Ńdízídí, "the morning star", as one of the stars Coyote placed for himself, alongside Canopus [17].
  - Griffin-Pierce's catalogue lists Sǫ' Doo Nidizidi as "Morning Star", identified as Venus, citing *Navajo History* (Yazzie 1971, Navajo Community College Press) [5].
  - The same catalogue lists a "No-Month Star" from the Franciscan Fathers under a nearly identical spelling, and Haile's story uses "the monthless star" as the name of Coyote's southern star [5][10].
  - Separately, Sǫ'tsoh, "Big Star", is identified as Venus by the chanters Griffin-Pierce worked with [5].
- **Recommendation.** Present the name with both glosses and say that sources differ. Do not assert that it is Venus or that it is Canopus.

### 5.15 Others documented

- **Sǫ' Ahóts'i'í, Pinching Stars or Doubtful Stars**: the Hyades [1]; Aldebaran and the lower branch of the Hyades [5]. Placed by Black God in Haile's account [5]. No story found.
- **Tiníléí, Gila Monster**: Andromeda [1]. Stellarium's "Lizard" figure lies in the same region [13]; that the two are the same figure is my inference from position, not a sourced statement. Griffin-Pierce's catalogue lists a Lizard from Newcomb [5].
- **Month "feathers"**: in the account of Sandoval recorded by O'Bryan, constellations are the "feathers" of the months [5].

## 6. Constellations in ceremonial art and on star ceilings

| Medium | What is depicted | Source and reliability |
|---|---|---|
| Sandpaintings of the heavens (Father Sky) | The eight primary constellations (both Náhookǫs, Dilyéhé, Átsé Ets'ózí, Hastiin Sik'aí'ií, Átsé Etsoh, Gah Heet'e'ii, Yikáísdáhá) on the body of Father Sky; examples come from Shootingway, Big Starway, and Plumeway | Griffin-Pierce [5][8]; well supported |
| Sandpaintings | The Milky Way as a crosshatched line | Maryboy, Begay, Teren [1]; well supported |
| Sandpaintings | Sun and Moon with horns on Father Sky | [24] (tertiary) |
| Black God's mask (Nightway) | Dilyéhé on the left temple | Haile via Schulz [10]; well supported, ceremonial context |
| Gourd rattles; rock art panels in Largo Canyon and Chaco Canyon, New Mexico | The most important constellations, in the same style as in sandpaintings | Chamberlain 1983 as summarized by Griffin-Pierce [5][11]; not read directly |
| Enemyway rattle stick | A bowstring design that one chanter connected with Náhookǫs | [5]; ceremonial, mention only briefly if at all |
| Ceremonial basket | The North Star at the center | [1] |
| String figures (winter) | Dilyéhé and Átsé Ets'ózí | [5] |
| Contemporary basketry | "Placing the Stars" basket by Eleanor Rock, 1994 | [17] |
| **Painted star ceilings (Canyon de Chelly)** | According to Chamberlain, as summarized by Griffin-Pierce, the star patterns on Canyon de Chelly ceilings are random and do not show specific parts of the sky; this contradicts earlier claims by Britt (1975) and Grant (1978) that patterns can be identified there | [5] summarizing [11]; a search-engine summary of the ICOMOS-IAU case study [12] says the same. Neither [11] nor [12] was read directly. See the archaeology document for this topic |

**Implication for the website.** The scholarship I could reach does not support labeling particular painted ceiling stars as particular constellations. A defensible design is to present the star ceiling as a generic starry sky, and to present the named constellations in the "real sky" view, where the identifications given here apply.

## 7. The Navajo cosmos as it relates to the sky

**Well supported unless noted.**

- **Mother Earth and Father Sky.** Navajo astronomy is grounded in the relationship of Mother Earth and Father Sky, together with the four sacred mountains, the four directions, and their colors [1][2]. The sky is called the Upper Darkness in the placement narrative [1][10].
- **The four sacred mountains.** East, Sis Naajiní (Blanca Peak); south, Tsoodził (Mount Taylor); west, Dook'o'oosłííd (San Francisco Peaks); north, Dibé Nitsaa (Hesperus Peak) [19][7]. Griffin-Pierce gives them in that order, east first [7].
- **Directions, colors, and the Sun.** The colors of the four directions are white, blue, yellow, and black [1]. The direction words are Ha'a'aah (east), Shádi'ááh (south), E'e'aah (west), and Náhookǫs (north), and the guide explains each by a sky motion; north is named for the turning of the circumpolar constellations [1].
- **The hogan as a model of the cosmos.** Teachings about the night sky were traditionally shared inside the hogan, which is itself modeled and built in alignment with cosmic directions [1][2]. The Navajo Nation's tourism department describes the hogan as having a door facing east, an earth floor that represents Mother Earth, and a roof opening that represents the sky, in harmony with the sacred mountains under Mother Earth and Father Sky [25] (summary only). The museum source adds that the four mountains can be seen as forming a hogan that contains the Diné universe [19] (summary only). The NASA and Navajo Nation guide tells teachers to face the entrance of a classroom planetarium east, like a hogan [4].
- **Náhookǫs as a family around the fire.** Polaris is the central fire of the hogan; the Male and Female Revolving Ones circle it; the three are thought of as one complete constellation, not three star groups [1]. A chanter told Griffin-Pierce that the pair are a couple at home around their fire, with the teaching to stay at home, around your fire [5]. James: First Man and First Woman placed their patterns with their fire hearth between them, depicting the proper roles and responsibilities of families [4].
- **The basket.** The North Star is woven at the center of the ceremonial basket [1].
- **Order and balance.** The Navajo world view emphasizes order and balance; complementary pairs are halves of one whole [7]. This is the idea behind the male-female pairing of constellations [1][5].

## 8. Gaps, disagreements, and things to verify before publishing

1. **Read the book.** *Sharing the Skies* [3] should be consulted in print for exact spellings, the 32-star figure of Hastiin Sik'aí'ií, any star charts, and stories for Shash and Tł'iish Tsoh. This is the single most valuable next step.
2. **Stellarium figures are not authoritative.** They derive from Childrey's book [15], which was not read, and they contain faint filler stars. Treat them as one illustrator's rendering. Their GPL v2.0 license also carries obligations (section 2.2).
3. **Identification disagreements**: Náhookǫs Bi'áád (Cassiopeia or Ursa Minor), Hastiin Sik'aí'ií (Corvus or Orion), Gah Heet'e'ii (Scorpius tail or Canis Major), Ma'ii Bizǫ' (Canopus, disputed), Sǫ' Doo Nidízídí (Venus or Coyote's star), and who placed the stars (Black God, or First Man and First Woman). See sections 4 and 5.
4. **OCR-dependent statements** from [5] flagged "verify": Haile's placement order, the four age pairs, and the digging stick near Orion.
5. **Not verified**: the publication year of the Schulz case study [10] (digits are missing from the PDF text layer); the page range of [7]; authorship and wording of the ICOMOS-IAU case study [12]; publication details of Childrey [15]; anything in Haile [9], Griffin-Pierce 1992 [6], and Chamberlain 1983 [11] beyond what the citing sources report.
6. **Sources I could not open**: the Heard Museum Guild site (connection failure), a Raritan Valley copy of a "Guide to Navajo Astronomy" (page not found), the Clark Foundation pages (site offline), and the web archive (not reachable with the tools used).
7. **No Navajo Nation government or tribal college page** with constellation content was found. The closest official Navajo Nation source used is the Navajo Tourism Department page on the hogan [25]. The National Park Service item found is a recorded talk by Begay and Maryboy [27] (not watched).
8. **Seasonal statements labeled "general astronomy"** here and in the JSON are not from Navajo sources and should be checked in planetarium software for the latitude of the Navajo Nation.

## 9. Bibliography

"Read directly" means I opened the document itself and read the relevant text. "Summary only" means an automated page summary or a search result was all I saw. "Not read" means the work is cited only through another source, which is named.

1. **Maryboy, Nancy C., David H. Begay, and Ashley C. Teren. 2017.** *Navajo Skies: An Introductory Guide to the Navajo Skies Planetarium Show.* Indigenous Education Institute. https://www.eplanetarium.com/shows/other/iei/navajo_skies/pdf/Navajo_Skies_Guide_2017.pdf - Read directly (full PDF text; Navajo font converted by hand). Paintings in it by Melvin Bainbridge are copyrighted. JSON key: MBT2017.
2. **Indigenous Education Institute (Maryboy, Begay, and collaborators). 2021.** *Two-Eyed Seeing: Diné (Navajo) Astronomy* booklet, January 29, 2021. https://www.nativeskywatchers.com/articles/Two%20Eyed%20Seeing%20Dine%20Booklet-final-screen-version-linked.pdf - Read directly. JSON key: IEI2021.
3. **Maryboy, Nancy C., and David Begay. 2010.** *Sharing the Skies: Navajo Astronomy.* Tucson: Rio Nuevo Publishers. - **Not read.** Represented through [1] and [2] by the same authors. JSON key: MB2010.
4. **NASA Astrobiology Institute and ArtReach International, with the Navajo Nation Council, Office of the Speaker. c. 2006.** *Sǫ' Baa Hane' - Story of the Stars.* Contains an excerpt from "Sǫ' Diyin Dine'é", told by Irvin K. James, 2001, transcribed by Sylvia Jackson. https://astrobiology.nasa.gov/uploads/filer_public/d7/fd/d7fdeb5d-549c-4248-b219-02e3e125b56e/storystars-2.pdf - Read directly (relevant sections). Year approximate. Marked for non-commercial, educational use only. JSON key: NASA2006.
5. **Griffin-Pierce, Trudy. 1987.** *Power Through Order: Ethnoastronomy in Navajo Sandpaintings of the Heavens.* PhD dissertation, University of Arizona. http://hdl.handle.net/10150/184238 - Read directly, but only via the repository's OCR text, which is noisy. JSON key: GP1987.
6. **Griffin-Pierce, Trudy. 1992.** *Earth Is My Mother, Sky Is My Father: Space, Time, and Astronomy in Navajo Sandpainting.* Albuquerque: University of New Mexico Press. - **Not read.** Cited through [10]; [5] is its dissertation precursor. JSON key: GP1992.
7. **Griffin-Pierce, Trudy. 1997.** "'When I Am Lonely the Mountains Call Me': The Impact of Sacred Geography on Navajo Psychological Well Being." *American Indian and Alaska Native Mental Health Research* 7(3). https://coloradosph.cuanschutz.edu/docs/librariesprovider205/journal_files/vol7/7_3_1997_1_griffin-pierce.pdf - Read directly (opening sections). Page range not verified. JSON key: GP1997.
8. **Griffin-Pierce, Trudy. 1986.** "Ethnoastronomy in Navajo Sandpaintings of the Heavens." *Archaeoastronomy* 9(1-4): 62-69. - **Abstract only.** Source of the statement that the eight major constellations form four sequential age pairs.
9. **Haile, Berard. 1947.** *Starlore Among the Navaho.* Santa Fe: Museum of Navajo Ceremonial Art. (Reprinted 1977, Santa Fe: William Gannon.) - **Not read.** Quoted in [10] and summarized in [5]. JSON key: Haile1947.
10. **Schulz, Teresa M. (year not legible).** "Mask of the Black God: The Pleiades in Navajo Cosmology." National Center for Case Study Teaching in Science. https://static.nsta.org/case_study_docs/case_studies/pleiades.pdf - Read directly. Secondary; quotes [9] and cites [6]. JSON key: Schulz.
11. **Chamberlain, Von Del. 1983.** "Navajo Constellations in Literature, Art, Artifact and a New Mexico Rock Art Site." *Archaeoastronomy* 6(1-4): 45-58. - **Not read.** Content from the summary in [5]. JSON key: Chamberlain1983.
12. **ICOMOS-IAU Thematic Study on Astronomical Heritage, case study on Navajo star ceilings.** Portal page: https://web.astronomicalheritage.net/index.php/show-entity?identity=13&idsubentity=1 - **Summary only** (search-engine snippet; the document itself could not be opened). Authorship not verified.
13. **Stellarium contributors.** "Navajo" sky culture: `index.json` and `description.md`. https://github.com/Stellarium/stellarium-skycultures/tree/master/navajo - Read directly on 2026-12-01. License as stated in the file: GNU GPL v2.0. JSON key: Stellarium-SC.
14. **Stellarium contributors.** `skycultures/navajo` in the main Stellarium repository. https://github.com/Stellarium/stellarium/tree/master/skycultures/navajo - Read directly on 2026-12-01. Same license statement. JSON key: Stellarium-main.
15. **Childrey, Don.** *Star Trails - Navajo.* - **Not read**; named in [13] and [14] as the main basis of the Stellarium figures. Publication details not verified.
16. **Nash, David (astronexus).** HYG Database, version 3.8. https://github.com/astronexus/HYG-Database - Read directly; used only to convert HIP numbers to star names, constellations, and magnitudes. HIP 78727, missing from HYG, was checked in the Hipparcos main catalogue (VizieR catalogue I/239), which gives HD 144069, V = 4.16, RA 16h 04m 21.6s, Dec -11 deg 22 min: Xi Scorpii. JSON key: HYG.
17. **Natural History Museum of Utah. n.d.** "Placing the Stars" story page, *Navajo Basket Explorer.* https://baskets.nhmu.utah.edu/node/13 - Read directly. JSON key: NHMU-stars.
18. **Natural History Museum of Utah. n.d.** Rabbit symbolism page, *Navajo Basket Explorer.* https://baskets.nhmu.utah.edu/node/69 - Summary only. JSON key: NHMU-rabbit.
19. **Natural History Museum of Utah. n.d.** Four sacred mountains page, *Navajo Basket Explorer.* https://baskets.nhmu.utah.edu/node/16 - Summary only. JSON key: NHMU-mountains.
20. **Utah Division of Archives and Records Service. 2017 (December 13).** "Coyote Stories and Folk Tales" (San Juan School District materials). https://archives.utah.gov/2017/12/13/coyote-stories-folktales/ - Read directly. JSON key: UtahArchives2017.
21. **Benallie, Kalle. 2026 (January 12).** "Winter stories: 'Bring the tobacco, turn off the recorder'." *ICT News.* https://ictnews.org/?p=324312 - Summary only (automated page summary). JSON key: ICT2026.
22. **University of New Mexico Libraries, Tony Hillerman Portal. n.d.** Encyclopedia entry on night skies. https://ehillerman.unm.edu/3541 - Summary only; tertiary; cites [3]. JSON key: Hillerman-nightskies.
23. **University of New Mexico Libraries, Tony Hillerman Portal. n.d.** "Season when the Thunder Sleeps." https://ehillerman.unm.edu/2018 - Summary only; tertiary.
24. **University of New Mexico Libraries, Tony Hillerman Portal. n.d.** Entry on the Father Sky sandpainting. https://ehillerman.unm.edu/2316 - Summary only; tertiary; cites Lynch (2004).
25. **Navajo Tourism Department. n.d.** "Authentic Hogan Stays: A Cultural Experience to Remember." *Discover Navajo.* https://www.discovernavajo.com/stay-in-a-hogan/ - Summary only (automated page summary). Official Navajo Nation tourism site. JSON key: DiscoverNavajo.
26. **Indigenous Education Institute. n.d.** *Sharing the Skies* (website). https://www.sharingtheskies.com/ - Summary only. JSON key: STS-site.
27. **Begay, David, and Nancy Maryboy. 2021 (June 12).** "Seeing the Skies Through Navajo Eyes" (recorded talk, about 65 minutes). Grand Canyon National Park, National Park Service. - Page metadata only; talk not watched. Recommended viewing.
28. **Maryboy, Nancy C., and David H. Begay. 2026.** "Sitsoí yooí" (chapter). In *Naming and Being.* Routledge. DOI 10.4324/9781032629407-20. - Abstract only.
29. **NSF NOIRLab. n.d.** Constellation education page for Corvus. https://noirlab.edu/public/education/constellations/corvus/ - Read directly. Used for the general evening-sky season of a Western constellation. JSON key: NOIRLab-const.

Image sources and licenses are documented separately in `research/image-credits-sky.md`.
