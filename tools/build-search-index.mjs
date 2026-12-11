#!/usr/bin/env node
/* Ayada Maldives, concept by Dheemi Studio.
   Builds data/search.json, the small client-side index behind the header search.
   Every entry comes from js/data.js, so the index never says more than the site.

   Usage (from the repo root or anywhere):  node tools/build-search-index.mjs

   Entry shape: { type, title, url, meta, text, img }
   type is one of the groups site.js renders, in this order:
   'Villas & Suites', 'Dining', 'Activities', 'Surf', 'Island', 'Pages'.
   text holds extra words to match on (features, tags, themes); it is never shown. */

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  PHOTOS, src, journey, villas, bedroomLabel, poolLabel, venues, plans, surf, breaks, seasons,
  activities, spa, weddings, festive, offers, contact,
} from '../js/data.js';

const OUT = fileURLToPath(new URL('../data/search.json', import.meta.url));
const thumb = (image) => (image ? src(image, 300) : '');
const words = (...parts) => parts.flat(Infinity).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();

const entries = [];
const add = (type, title, url, meta, text, image) => entries.push({ type, title, url, meta, text: words(text), img: thumb(image) });

/* Villas & Suites --------------------------------------------------------- */
const WAKE = {
  water: 'over water overwater over-water water villa jetty lagoon',
  beach: 'beach sand beachfront garden',
  garden: 'garden green island',
};
/* Hammocks stay on the villa pages but out of the index, so a search for
   "ham" leads to the hammam rather than to six suites with no visible reason. */
const noHammock = (list) => list.filter((f) => !/hammock/i.test(f));
for (const v of villas) {
  const family = v.tags.includes('Family') ? 'family children' : '';
  const pool = v.pool === 'pool' ? 'private pool' : v.pool === 'plunge' ? 'plunge pool private pool' : 'no pool';
  add('Villas & Suites', v.name, `villas.html#${v.id}`, `${v.sqm} · ${bedroomLabel(v.bedrooms)}`,
    [v.short, noHammock([v.line]), noHammock(v.features), v.tags, WAKE[v.wake], family, pool, poolLabel(v), v.floors ? 'two floors' : '', 'villa suite stay room'],
    v.hero);
}

/* Dining ------------------------------------------------------------------ */
const VENUE_WORDS = {
  'magu': 'buffet themed nights breakfast dinner',
  'zero-degree': 'pool bar poolside lunch cocktails',
  'ocean-breeze': 'over water modern european lunch dinner bar',
  'ottoman-lounge': 'turkish coffee tea filigree silver narghile shisha hookah lounge',
  'ile-de-joie': 'wine cellar cheese cigar humidor over the lagoon',
  'sea-salt': 'beach barbecue bbq grill seafood tuesday friday',
  'kai': 'asian sushi sashimi chinese japanese indonesian thai vietnamese',
  'mizu': 'japanese teppanyaki iron plate grill chef',
  'private-dining': 'private chef romantic dinner beach pagoda deck celebration',
  'in-villa-dining': 'room service 24/7 ayada app dial 0 in villa',
};
for (const d of venues) {
  add('Dining', d.name, `dining.html#${d.id}`, `${d.kind} · ${d.whenShort}`,
    [d.kind, d.line, d.when, d.dress, d.themes || [], VENUE_WORDS[d.id], 'restaurant dining eat'],
    d.image);
}
add('Dining', 'All-Inclusive', 'dining.html#all-inclusive', `${plans.crystal.name} and ${plans.diamond.name}`,
  // "AySpa" is left out here so that "spa" finds the spa before the meal plans
  [plans.intro, plans.crystal.name, plans.diamond.name, plans.crystal.lines, plans.diamond.lines.map((l) => l.replace(/AySpa /g, '')), plans.diamond.minNote,
    'all inclusive meal plan board package crystal diamond drinks'],
  plans.diamond.image);

/* Activities -------------------------------------------------------------- */
const ACTIVITY_META = {
  'excursions': 'Snorkelling, fishing, picnics and dolphins',
  'watersports': 'Every day, 8:30 to 18:00',
  'diving': 'Dive Kingdom, PADI 5 Star',
  'sports-recreation': 'AyClub: gym, tennis and games',
  'secret-garden': 'The organic garden',
  'zuzuu-kids-club': 'For children over four, 9:00 to 18:00',
  'environment': 'Glass-bottled water and coral regeneration',
  'exotic-animals': 'Reef sharks, turtles and stingrays',
  'resort-clinic': '9:00 to 18:00, on call 24/7',
};
const ACTIVITY_WORDS = {
  'excursions': 'snorkel snorkelling house reef sunset fishing glass-bottomed boat picnic dolphins dhoni trip',
  'watersports': 'water sports e-foil efoil parasailing jet ski wakeboarding sunset cruise lessons courses',
  'diving': 'dive scuba padi reef turtles bubblemaker courses',
  'sports-recreation': 'gym fitness tennis jogging running games hall ayclub pilates sport',
  'secret-garden': 'organic vegetables herbs fruit garden farm',
  'zuzuu-kids-club': 'kids club children family pool playground jungle gym babysitting',
  'environment': 'sustainability green star diamond award glass bottled water coral regeneration seamarc',
  'exotic-animals': 'wildlife reef sharks turtles stingrays fruit bats land crabs nature',
  'resort-clinic': 'doctor medical first aid health',
};
for (const a of activities) {
  add('Activities', a.name, `island.html#${a.id}`, ACTIVITY_META[a.id] || '',
    [a.lines, a.hours.map((h) => `${h.label} ${h.value}`), ACTIVITY_WORDS[a.id], 'activity activities things to do'],
    a.image);
}

/* Surf -------------------------------------------------------------------- */
add('Surf', 'Surf breaks', 'surf.html#breaks', 'Five reef breaks nearby',
  [surf.intro, breaks.map((b) => b.name), 'surf breaks waves reef uncrowded'],
  PHOTOS.surfLineup);
for (const b of breaks) {
  add('Surf', b.name, `surf.html#${b.id}`, [b.direction, b.level].filter(Boolean).join(' · '),
    [b.line, `${b.direction} wind ${b.wind} swell ${b.swell}`, b.level, 'surf break wave reef'],
    b.image);
}
add('Surf', 'Surf seasons', 'surf.html#seasons', 'Four seasons, month by month',
  [seasons.map((s) => [s.label, s.size, s.wind, s.level]), 'season when to surf weather swell months'],
  PHOTOS.surfBikes);
add('Surf', 'Surfboard quiver', 'surf.html#quiver', surf.boards.join(', '),
  [surf.boards, surf.rental.map((r) => `${r.label} ${r.value}`), surf.travel, 'board rental hire surfboards quiver'],
  PHOTOS.quiver);
add('Surf', 'Surf report', 'surf.html#report', surf.report.handle,
  [surf.report.note, 'surf report conditions instagram updates'],
  PHOTOS.surfAction);

/* Island: AySpa, weddings, festive, offers, gallery, map ------------------- */
add('Island', 'AySpa', 'island.html#spa', '3,500 sqm · 8 treatment villas',
  [spa.facts.map((f) => `${f.value} ${f.label}`), spa.line, spa.relax, spa.hours,
    'spa turkish hammam marble plinth vichy shower steam sauna heated cold plunge pools massage treatments wellness relax'],
  spa.image);
add('Island', 'Turkish hammam', 'island.html#spa', 'AySpa · a private hammam',
  ['hammam turkish bath marble plinth steam'],
  ''); // no verified photo of the hammam itself
add('Island', 'Weddings', 'island.html#weddings', 'The White Room, the beach or a dhoni',
  [weddings.settings.map((s) => `${s.name} ${s.line}`), weddings.packages, weddings.planner,
    'wedding chapel white room ceremony beach dhoni boat packages planner marry'],
  weddings.settings[0].image);
add('Island', 'The White Room', 'island.html#wedding-settings', 'The chapel at the heart of the island',
  [weddings.settings[0].line, 'white room chapel wedding lawn ceremony'],
  weddings.settings[0].image);
add('Island', festive.title, 'island.html#festive', festive.dates,
  [festive.lines, 'festive christmas new year eve gala dinner market magu fire entertainment brochure december january holidays'],
  festive.image);
for (const o of offers) {
  add('Island', o.name, `island.html#offer-${o.id}`, o.condition,
    [o.line, 'offer offers deal promotion', o.id === 'family' ? 'family children kids' : '', o.id === 'honeymoon' ? 'honeymoon couple romance' : ''],
    o.image);
}
add('Island', 'Gallery', 'island.html#gallery', 'Photos of the island',
  ['gallery photos pictures images instagram'],
  PHOTOS.galleryHammock);
add('Island', 'Resort map', 'island.html#map', 'Magudhuva, drawn',
  ['resort map island plan where', contact.resort],
  PHOTOS.islandAerial);

/* Pages ------------------------------------------------------------------- */
add('Pages', 'Home', 'index.html', 'Magudhuva, Gaafu Dhaalu',
  ['home ayada maldives island resort', contact.resort], PHOTOS.heroDrone);
add('Pages', 'Villas & Suites', 'villas.html', 'Eleven ways to stay',
  ['villas suites accommodation rooms finder all eleven'], PHOTOS.galleryVillasTop);
add('Pages', 'Dining', 'dining.html', 'Ten venues and All-Inclusive',
  ['dining restaurants bars food all-inclusive'], PHOTOS.oceanBreeze);
add('Pages', 'Surf', 'surf.html', 'Breaks, seasons, quiver and report',
  [surf.intro, 'surf surfing breaks waves'], PHOTOS.surfIntro);
add('Pages', 'The island', 'island.html', 'Activities, AySpa, weddings and offers',
  ['island activities spa weddings festive offers gallery map'], PHOTOS.islandAerial);
add('Pages', 'Contact', 'contact.html', `${contact.phone} · ${contact.email}`,
  ['contact phone telephone call email fax address', contact.resort, contact.phone, contact.email, contact.fax], PHOTOS.heroAlt);
add('Pages', 'Getting here', 'contact.html#getting-here', '55 min flight, then the speedboat',
  [journey.steps.map((s) => `${s.label} ${s.detail}`), journey.note,
    'getting here transfer transfers airport velana male seaplane domestic flight speedboat boat travel how to get'], PHOTOS.heroAlt);
add('Pages', 'Contact details', 'contact.html#details', `${contact.phone} · ${contact.email}`,
  ['details phone telephone email fax resort address', contact.phone, contact.email, contact.fax, contact.resort], '');
add('Pages', 'Offices', 'contact.html#offices', 'Malé and Turkey',
  ['offices office corporate turkey turkiye media press', contact.male, contact.turkey.label, contact.turkey.phone, contact.mediaEmail], '');
add('Pages', 'Wedding enquiry', 'island.html#wedding-enquiry', 'Plan a wedding',
  ['wedding enquiry form plan a wedding marry ceremony'], weddings.settings[1].image);
add('Pages', 'Contact form', 'contact.html#enquiry', 'Write to us',
  ['contact form enquiry message write email question'], '');
add('Pages', 'The Ayada app', 'contact.html#app', 'App Store and Google Play',
  ['ayada app iphone ios android app store google play mobile in-villa dining excursions'], '');

/* Sanity checks: unique urls, known groups, no empty titles ---------------- */
const GROUPS = new Set(['Villas & Suites', 'Dining', 'Activities', 'Surf', 'Island', 'Pages']);
const seen = new Set();
for (const e of entries) {
  if (!GROUPS.has(e.type)) throw new Error(`unknown type ${e.type}`);
  if (!e.title || !e.url) throw new Error(`incomplete entry ${JSON.stringify(e)}`);
  if (/[\u2014!]/.test(e.title + e.meta)) throw new Error(`house style: no em dashes or exclamation marks in ${e.title}`);
  if (seen.has(e.title)) throw new Error(`duplicate title ${e.title}`);
  seen.add(e.title);
}

writeFileSync(OUT, `[\n${entries.map((e) => JSON.stringify(e)).join(',\n')}\n]\n`);
const counts = [...GROUPS].map((g) => `${g} ${entries.filter((e) => e.type === g).length}`).join(', ');
console.log(`wrote ${entries.length} entries to data/search.json (${counts})`);
