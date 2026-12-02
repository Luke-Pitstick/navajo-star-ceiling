/**
 * Shared contract between the 3D scene (src/scene), the UI overlay (src/ui),
 * and the content data (src/data/content.js). This file contains only JSDoc
 * types; it is the single source of truth for how the modules talk.
 *
 * Wiring (see src/main.js):
 *   const experience = createExperience({ canvas, labelLayer, content, starCatalog });
 *   createUI({ root, experience, content });
 *
 * ---------------------------------------------------------------------------
 * CONTENT
 * ---------------------------------------------------------------------------
 *
 * @typedef {Object} ImageRef
 * @property {string} src        Path relative to the site root, e.g. "images/sky/pleiades.jpg".
 *                               Resolve with import.meta.env.BASE_URL + src.
 * @property {string} alt
 * @property {string} caption    One line shown under the picture.
 * @property {string} credit     Author / institution.
 * @property {string} license    e.g. "CC BY-SA 4.0", "Public domain".
 * @property {string} sourceUrl  Page the image came from.
 *
 * @typedef {Object} Poi  A clickable point of interest.
 * @property {string} id
 * @property {'sky'|'ceiling'|'ground'} layer
 *   sky     - a constellation / star / sky feature on the celestial sphere
 *   ceiling - a feature of the painted rock ceiling
 *   ground  - a feature of the shelter floor (currently only the fire)
 * @property {'constellation'|'star'|'skyFeature'|'ceilingFeature'|'groundFeature'} kind
 * @property {string} navajoName      Dine Bizaad name with diacritics ("" if none).
 * @property {string} englishName     English gloss or plain title.
 * @property {string} [westernName]   Western equivalent, e.g. "Big Dipper (Ursa Major)".
 * @property {number[]} [stars]       sky: Hipparcos numbers of the member stars.
 * @property {[number, number][]} [lines]  sky: line segments as pairs of HIP numbers.
 * @property {{raDeg:number, decDeg:number}} [anchor]
 *   sky: explicit label/focus position (J2000). Defaults to the centroid of `stars`.
 *   Required for sky POIs with no stars (e.g. the Milky Way).
 * @property {number} [extentDeg]     sky: approximate angular diameter, used to pick the zoom.
 *                                    Defaults to the computed extent of `stars`.
 * @property {string} [bestTime]      sky: ISO 8601 local date-time with offset at which the
 *                                    object is well placed from the site, e.g.
 *                                    "2026-12-01T21:00:00-07:00". focusPoi() turns the sky to this.
 * @property {{x:number, y:number}} [ceilingPosition]
 *   ceiling: position on the ceiling plan, each in -1..1 (x = east, y = north, 0,0 = zenith
 *   of the shelter dome). Points outside the unit circle are clamped.
 * @property {'fire'} [groundAnchor]  ground: named anchor in the scene.
 * @property {string} summary         2-3 sentence popup text.
 * @property {boolean} [seasonal]     True when summary/story carry sky teachings that Dine
 *                                    tradition shares only in winter (see meta.storySeason).
 *                                    Outside the season the UI shows offSeasonSummary and the
 *                                    season notice instead of summary and story.
 * @property {string} [offSeasonSummary]  Plain astronomical description used outside the season.
 * @property {string[]} [story]       Longer text, one string per paragraph.
 * @property {{label:string, value:string}[]} [facts]  Short key/value facts.
 * @property {ImageRef|null} image    "The picture it was based on".
 * @property {string[]} sources       Keys into content.sources.
 * @property {{label:string, url:string}[]} [links]
 *   Outbound "see for yourself" links, e.g. archive photographs that are in copyright and so
 *   cannot be embedded. Rendered as a short list of external links in the popup.
 * @property {string[]} [related]     Ids of related POIs.
 *
 * @typedef {Object} PaintedStar  One painted cross on the rock ceiling.
 * @property {number} x   -1..1, east positive (ceiling plan, same frame as ceilingPosition)
 * @property {number} y   -1..1, north positive
 * @property {'black'|'red'|'white'|'yellow'} color
 * @property {number} size         Relative size, 1 = typical.
 * @property {number} rotationDeg  Rotation of the cross in the ceiling plane.
 *
 * @typedef {Object} TourStep
 * @property {string} id
 * @property {string} title
 * @property {string[]} body          Paragraphs.
 * @property {string[]} [offSeasonBody]  Used in place of body outside the winter story season.
 * @property {string} [poiId]         If set, the step focuses this POI (popup stays closed
 *                                    unless openPopup is true).
 * @property {boolean} [openPopup]
 * @property {{azimuthDeg:number, altitudeDeg:number, fovDeg:number}} [view]
 *   Camera direction for steps without a poiId. Azimuth: 0 = north, 90 = east.
 * @property {number} [ceiling]       Target ceiling visibility for the step (0 = open sky, 1 = rock).
 * @property {string} [time]          ISO local date-time to turn the sky to.
 * @property {string[]} [highlight]   POI ids to emphasise during the step.
 * @property {string} [waitForPoi]    If set, "Next" is replaced by a prompt and the step
 *                                    advances when the user clicks this POI in the scene.
 * @property {string} [prompt]        Instruction shown for interactive steps.
 *
 * @typedef {Object} Source
 * @property {string} citation   Full formatted citation.
 * @property {string} [url]
 *
 * @typedef {Object} Content
 * @property {{title:string, subtitle:string, claim:string[], acknowledgment:string[], about:string[],
 *   storySeason:{start:{month:number, day:number}, end:{month:number, day:number}, notice:string[]}}} meta
 *   storySeason: the winter storytelling season (inclusive, wraps the new year, judged by the
 *   visitor's real local date, not the simulated sky time). Months are 1-12.
 * @property {{name:string, latitudeDeg:number, longitudeDeg:number, initialTime:string}} site
 * @property {{name:string, note:string, paintedStars:PaintedStar[],
 *   sootPatches:{x:number, y:number, radius:number}[]}} ceiling
 *   sootPatches: smoke-blackened areas of the rock ceiling, as circles in ceiling plan
 *   coordinates (same frame as PaintedStar). The scene darkens the sandstone inside them to a
 *   matte soot black with a soft, irregular (noisy) edge. White stars sit on soot, black stars
 *   on bare rock; the data already assigns the colors, the scene only draws the soot.
 * @property {Poi[]} pois
 * @property {TourStep[]} tour
 * @property {Record<string, Source>} sources
 * @property {ImageRef[]} extraCredits  Credits for imagery/data not attached to a POI.
 *
 * ---------------------------------------------------------------------------
 * STAR CATALOG (src/data/stars.json)
 * ---------------------------------------------------------------------------
 * { meta, stars } where each star is [hip, raDeg, decDeg, mag, colorIndex, properName],
 * J2000, sorted brightest first, magnitude <= 6.5. hip is 0 if the star has none.
 *
 * ---------------------------------------------------------------------------
 * EXPERIENCE (implemented by src/scene/index.js)
 * ---------------------------------------------------------------------------
 *
 * @typedef {Object} ExperienceOptions
 * @property {HTMLCanvasElement} canvas   Full-viewport canvas the scene renders into.
 * @property {HTMLElement} labelLayer     Full-viewport element (pointer-events: none) that the
 *                                        scene fills with POI labels (see LABEL DOM below).
 * @property {Content} content
 * @property {{meta:Object, stars:Array}} starCatalog
 *
 * @typedef {Object} PoiState
 * @property {boolean} aboveHorizon   sky POIs: anchor altitude > 0 at the current time. Always true otherwise.
 * @property {number} altitudeDeg
 * @property {number} azimuthDeg
 * @property {boolean} onScreen
 * @property {{x:number, y:number}} screen   CSS pixels, relative to the canvas.
 *
 * @typedef {Object} Experience
 * @property {Promise<void>} ready
 *   Resolves once assets are loaded and the first frame has rendered.
 * @property {(event: ExperienceEvent, handler: (payload:any) => void) => (() => void)} on
 *   Subscribe; returns an unsubscribe function.
 * @property {(id:string, opts?:{durationMs?:number}) => Promise<void>} focusPoi
 *   Fly to a POI: sets the ceiling visibility appropriate to its layer (sky -> 0, ceiling -> 1,
 *   ground -> unchanged), turns the sky to poi.bestTime if the POI is a sky POI that is below
 *   or near the horizon, then rotates/zooms the camera so the POI sits at the current framing
 *   point. Emits 'focus:change'. Resolves when the motion finishes (or is interrupted).
 * @property {(opts?:{durationMs?:number}) => Promise<void>} clearFocus
 *   Zoom back out to the default field of view, keeping the current direction. Emits 'focus:change' {id:null}.
 * @property {(framing:{x:number, y:number}) => void} setFraming
 *   Normalized screen position (0..1, origin top-left) where a focused POI should sit.
 *   Default {x:0.5, y:0.5}. The UI sets e.g. {x:0.68, y:0.5} on desktop so the popup fits
 *   to the LEFT of the POI. If a POI is focused the camera re-frames smoothly.
 * @property {(view:{azimuthDeg:number, altitudeDeg:number, fovDeg?:number}, opts?:{durationMs?:number}) => Promise<void>} lookAt
 *   Turn the camera so the given direction lands on the framing point (see setFraming; screen
 *   centre by default). This releases any focused POI: emits 'focus:change' {id:null}.
 * @property {(visibility:number, opts?:{durationMs?:number}) => Promise<void>} setCeilingVisibility
 *   1 = the painted rock ceiling arches overhead; 0 = the rock has dissolved to open sky.
 * @property {() => number} getCeilingVisibility
 * @property {(date:Date|string, opts?:{durationMs?:number}) => Promise<void>} setTime
 *   Turn the sky to a date/time (animated by sweeping the stars around the pole).
 * @property {() => Date} getTime
 * @property {(rate:number) => void} setTimeRate
 *   Simulated seconds per real second. 1 = real time (default), 0 = frozen, 600 = time-lapse.
 * @property {(ids:string[]|null) => void} setHighlighted
 *   Emphasise these POIs (brighter figure, pulsing marker) and dim the others; null clears.
 * @property {(visible:boolean) => void} setLabelsVisible
 * @property {(enabled:boolean) => void} setInputEnabled
 *   Enable/disable pointer look, zoom, hover and click picking (disabled behind modals).
 * @property {(id:string) => PoiState|null} getPoiState
 * @property {() => string|null} getFocusedPoi
 * @property {() => void} dispose
 *
 * @typedef {'progress'|'poi:hover'|'poi:click'|'background:click'|'time:change'|'ceiling:change'|'focus:change'|'user:look'} ExperienceEvent
 *   'progress'          {loaded:number}  0..1 while loading
 *   'poi:hover'         {id:string|null}
 *   'poi:click'         {id:string}  The scene does NOT focus by itself; the UI decides.
 *   'background:click'  {}           Click/tap that hit no POI (not fired after a drag).
 *   'time:change'       {date:Date}  Throttled to ~10/s while animating.
 *   'ceiling:change'    {visibility:number}
 *   'focus:change'      {id:string|null}
 *   'user:look'         {}           The user dragged or zoomed the view (throttled).
 *
 * ---------------------------------------------------------------------------
 * LABEL DOM (created by the scene inside labelLayer, styled by the UI's CSS)
 * ---------------------------------------------------------------------------
 *   <button class="poi-label poi-label--{layer}" data-poi="{id}" type="button">
 *     <span class="poi-label__navajo">Dilyehe</span>
 *     <span class="poi-label__english">Pleiades</span>
 *   </button>
 * State classes toggled by the scene: is-hover, is-active (focused), is-highlighted,
 * is-dimmed, is-hidden (below horizon / behind rock / off-screen).
 * The scene positions each label with a CSS transform and sets pointer-events:auto on the
 * button; clicking a label emits 'poi:click'. All visual styling belongs to the UI CSS.
 */
export {};
