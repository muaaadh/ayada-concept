/* Ayada Maldives, concept by Dheemi Studio.
   data.js: every fact and photo the site uses, in one place.
   Facts are copied from www.ayadamaldives.com (December 2026) and the client brief.
   Photos are Ayada's own, served from its Squarespace image host. */

export const IMG_BASE = 'https://images.squarespace-cdn.com/content/v1/5b4f0c8d89c17294e53d4ffc/';
export const BOOKING_URL = 'https://www.simplebooking.it/ibe2/hotel/5739';
export const LIVE = 'https://www.ayadamaldives.com';

/* Image helpers ----------------------------------------------------------- */
const SQS_SIZES = [100, 300, 500, 750, 1000, 1500, 2500];
const fmt = (w) => SQS_SIZES.find((s) => s >= w) || 2500;
export const src = (img, w = 1000) => {
  const path = typeof img === 'string' ? img : img.path;
  return `${IMG_BASE}${path}?format=${fmt(w)}w`;
};
/* srcset that never promises more pixels than the original has */
export const srcset = (img, widths = [500, 750, 1000, 1500]) => {
  const max = typeof img === 'string' ? 2500 : (img.w || 2500);
  const list = [];
  for (const w of widths) {
    if (w < max) list.push(`${src(img, w)} ${w}w`);
    else { list.push(`${src(img, w)} ${max}w`); break; }
  }
  return [...new Set(list)].join(', ');
};
const escAttr = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export function imgHTML(img, { sizes = '100vw', widths, eager = false, w = 1000, cls = '', alt } = {}) {
  if (!img) return '';
  const a = alt ?? img.alt ?? '';
  const ratioW = img.w || 1500, ratioH = img.h || 1000;
  return `<img src="${src(img, w)}" srcset="${srcset(img, widths)}" sizes="${escAttr(sizes)}" width="${ratioW}" height="${ratioH}" alt="${escAttr(a)}"${img.focal ? ` style="object-position: ${img.focal}"` : ''}${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"'}>`;
}

/* Photos: verified one by one (subject, crop, alt text) --------------------- */
export const PHOTOS = {
  // island, aerial, activities, spa, weddings, festive, offers, inspiration, gallery
  heroDrone: { path: '1534233330522-9Q3LCO5NWKGFZE6JX91U/DJI_0066.JPG', alt: 'Drone view of Ayada Maldives island and its water-villa loops on a pale turquoise reef under a hazy sky', focal: '40% 52%', w: 2500, h: 1406 },
  heroAlt: { path: '1534333683747-72ILPS1XOECPVVRSOCRW/Ayada+Mobile+fallback.jpg', alt: 'Aerial view of Ayada Maldives: a green island ringed by curved water-villa jetties on a turquoise reef in deep blue sea', focal: '52% 47%', w: 2500, h: 1408 },
  islandAerial: { path: '1532062553822-YS0LKWZ7P4LURNKVTXTM/Ayada.jpg', alt: 'Steep aerial of Ayada Maldives showing the palm-covered island, curved water-villa jetties and the reef ring in deep blue ocean', focal: '47% 48%', w: 1900, h: 1178 },
  excursions: { path: '1601714315629-6LKZE9RIH7NK4SAV9164/Dhoni_Island.jpg', alt: 'Aerial view of a dhoni anchored beside a coral reef off a small Maldivian island', focal: '55% 62%', w: 2500, h: 1666 },
  watersports: { path: '1581738431395-8YVI6BCH40SNC4CCCFXJ/_AGU1684.jpg', alt: 'Couple in life vests speeding across the lagoon on a jet ski', focal: '48% 55%', w: 2500, h: 1667 },
  diving: { path: '1537419032170-3BUHPZ30KOO4ZW97GUT5/nemo2.JPG', alt: 'Hawksbill turtle resting on the reef and looking straight at the camera', focal: '55% 35%', w: 1024, h: 768 },
  sports: { path: '1534331912296-CNGGAB6R1E5MZ0FD8CPD/150938220.jpg', alt: 'Fitness centre with bikes and treadmills facing glass walls and tropical greenery', focal: '50% 55%', w: 1280, h: 852 },
  secretGarden: { path: '1542625746194-QA8SRJKN5QEMKMNKU7C2/banana.jpg', alt: 'Bunch of green bananas ripening on the plant in the Secret Garden', focal: '35% 50%', w: 2000, h: 1333 },
  zuzuu: { path: '1652029822600-UZ80HPZQL88O6VOMIJWO/image2.jpg', alt: 'Children paddling yellow kayaks across the turquoise lagoon near the resort jetty', focal: '55% 55%', w: 1600, h: 1200 },
  environment: { path: '1556686017969-T9571U3PUW1DVJIH6OU8/286275_16101112270047612448.jpg', alt: 'Aerial view of Ayada Maldives island, its jungle, beach and house reef in a deep blue ocean', focal: '50% 55%', w: 2048, h: 1536 },
  animals: { path: '1557206516023-2S4I785WFBY8W0UWQ7E2/d1fe15db1ff38ec564191b8dfffa866c.jpg', alt: 'Blacktip reef shark gliding over pale sand, its shadow on the seabed', focal: '45% 25%', w: 1536, h: 2048 },
  clinic: { path: '1587578771056-VP4ZY0G64YK6RXCQAYIB/20191212145638_IMG_2384-01.jpg', alt: 'Smiling resort clinic medic in blue scrubs seated in a tropical garden', focal: '40% 35%', w: 2000, h: 2000 },
  spaArch: { path: '1561435577404-QWUO8ZTN7CGZZ625BLM8/ayada+maldives+spa.jpg', alt: 'AySpa relaxation courtyard at night, guest in a white robe walking toward a lit thatched gateway under palms', focal: '50% 60%', w: 1500, h: 1500 },
  spaTreatment: { path: '1561455006224-EM87D8J9SAE1FBN0Z7Q9/18666254-jpg-ayspa--v18666254-1800-d9487b6e4-w1800-h1200-q75.jpg', alt: 'AySpa treatment pavilion with a Vichy shower bed and massage table under a thatched roof, garden behind', focal: '40% 60%', w: 1200, h: 1200 },
  spaWide: { path: '1561440881384-97H8T15DQOVOZIUZ1L88/57396_ayada-maldives-12.jpg', alt: 'AySpa reception lounge with a vaulted white roof, sheer drapes, timber desk and rattan armchairs', focal: '50% 55%', w: 1920, h: 1080 },
  whiteRoom: { path: '1534223396643-915USJ4HJCO8SZKU8W7D/whiteroom.jpg', alt: 'White Room wedding chapel interior with chandelier, white drapes and a rose-petal aisle lined with red runners', focal: '50% 55%', w: 1600, h: 1067 },
  weddingBeach: { path: 'b365752e-6b3b-4bf7-a86c-38225ca97b42/486099711_18496215082005962_4229497201407224796_n.jpg', alt: 'Bride and groom walking a beach aisle lined with blue and white flowers by the turquoise sea', focal: '47% 58%', w: 1440, h: 1060 },
  festive: { path: '1696591021716-J8TBDUQVEN28DBY9DXIR/IMG-20231006-WA0011.jpg', alt: 'Gingerbread house centrepiece framed by palm-frond arches and white reindeer at the festive buffet', focal: '50% 55%', w: 1600, h: 1116 },
  offerHoneymoon: { path: '9c760947-3701-4cdf-ae5a-bc9f86054c82/Ayada-94.jpg', alt: 'A man kneels to propose on the beach at night under a lit palm-frond arch with sparklers behind', focal: '52% 60%', w: 1365, h: 1023 },
  offerTransfers: { path: '62033a3f-fd52-4084-bf85-10a3b8200de5/181216866_1173721419743161_8613094400411288341_n.jpeg', alt: 'Aerial view of a palm-lined white beach with a couple on the Ayada swing in the turquoise lagoon', focal: '55% 60%', w: 1080, h: 1068 },
  offerEarlyBird: { path: '1674465288779-7IVDDWJND1D4VK34LGZR/309584761_5657980724240754_3149297135188918146_n.jpg', alt: 'Couple in an overwater villa pool with a flower-decked floating breakfast and lagoon views', focal: '50% 65%', w: 1242, h: 1540 },
  offerNonRefundable: { path: '9f85654c-1e71-4528-8530-ce9a51aca07f/Sunset+Ocean+Suite.jpg', alt: 'Sunset Ocean Suite bedroom opening onto a deck with loungers, pool and ocean view', focal: '40% 50%', w: 2500, h: 1664 },
  offerFamily: { path: '05125938-a03b-4f9f-a5e7-bb329a3cfbf9/Fambike.jpeg', alt: 'Family of five on bicycles on a sandy path among palms beside a direction signpost', focal: '50% 60%', w: 960, h: 960 },
  inspiredSurf: { path: '69aed166-25cc-42d2-9503-72600205e010/surf.jpg', alt: 'Surfer in a yellow rash vest carving across a clear turquoise wave off a palm-lined island', focal: '50% 52%', w: 2000, h: 1334 },
  inspiredYear: { path: '1696591021857-J8V02HJB1GW6EV8HOAUY/IMG-20231006-WA0010.jpg', alt: 'Frangipani tree wrapped in fairy lights over a reflecting pond outside a restaurant at night', focal: '48% 45%', w: 1600, h: 1067 },
  inspiredMagu: { path: 'fe2e9cab-050a-4688-9f55-14a3280c7e3d/image00003.jpeg', alt: 'Magu restaurant buffet with chafing dishes and a cook under a high thatched roof hung with garlands', focal: '50% 60%', w: 2500, h: 1568 },
  inspiredYoga: { path: '1758004393905-QZF424KEXPVZSPMK9NH4/WhatsApp+Image+2025-09-12+at+15.54.45_b0cb5dca.jpg', alt: 'Yoga instructor and two guests meditating in a squat on purple mats beside a villa pool', focal: '50% 55%', w: 2500, h: 1667 },
  galleryHammock: { path: '1571636649739-GWIGEXTCELL6TJT6K9XH/4.jpeg', alt: 'Woman lounging in a rope hammock over shallow turquoise water, framed by palm fronds', focal: '50% 58%', w: 2500, h: 3125 },
  gallerySwings: { path: '1571636658729-47MF4EQGX0O5JGLGZDDR/5.jpg', alt: 'Couple on the Ayada lagoon swings in clear turquoise water as two baby reef sharks pass below', focal: '50% 50%', w: 1080, h: 1350 },
  galleryBreakfast: { path: '1571636423157-IX7VEVPXBL1SVAU40KR9/1.jpeg', alt: 'Floating breakfast tray in an infinity pool facing the sea at sunrise, a woman holding a cup beside it', focal: '52% 68%', w: 2500, h: 3125 },
  galleryRobe: { path: '1571636578781-JZBTHIWTCMPZOO4HP3W7/1.jpg', alt: 'Woman in a white robe beside a lit private plunge pool under palms at twilight', focal: '50% 65%', w: 2500, h: 3125 },
  galleryBath: { path: '1571636693434-DMM5J2E3ZGW8151NKQV7/2.jpeg', alt: 'Freestanding bathtub on a water-villa deck facing a golden sunset over the sea', focal: '45% 62%', w: 2500, h: 3125 },
  galleryLawn: { path: '82a0c8b1-6d8c-47cc-be0d-17c37ea768e5/DJI_0870.jpg', alt: 'Drone view over palms to the White Room pavilion lawn, with water-villa jetties curving across the lagoon behind', focal: '55% 45%', w: 2500, h: 1666 },
  galleryVillasTop: { path: '1560572719169-34WJRBA7I9SJ1NV3FBA9/Villa.jpg', alt: 'Top-down drone view of thatched water villas on boardwalks over a turquoise reef', focal: '55% 45%', w: 2500, h: 1404 },
  galleryPaddle: { path: '1583921079379-VY1ACFN2SEN0GJ2L2X6H/DJI_0956.jpg', alt: 'Two stand-up paddleboarders gliding over clear turquoise shallows beside a palm-fringed shore', focal: '50% 65%', w: 2500, h: 1665 },
  galleryZeroDusk: { path: '1532065631445-TRWYNSO28UBAKJN5JXXT/Ayada_Maldives113.jpg', alt: 'Teak deck with teal-cushioned chairs and a thatched bar beside an infinity pool at dusk, sea beyond', focal: '45% 55%', w: 2500, h: 1664 },

  // villas (hero = setting, second = interior or detail)
  royalHero: { path: '1748949151245-H9IU4A2GERX07BDBV3OT/IMG_4292.jpg', alt: 'Aerial view of the Royal Ocean Suite and its long private pool at the fork of the jetty, water villas lining the lagoon behind', focal: '52% 68%', w: 2500, h: 1545 },
  royalSecond: { path: '1533274181255-U37GR1PNTQ7FSAHUDSP4/Ayada+Maldives+Villas+ROYAL+OCEAN+SUITE+%286%29.jpg', alt: 'Royal Ocean Suite terrace at sunset with a teak dining table, orange-cushioned sofa and rope net over the open ocean', focal: '45% 55%', w: 2048, h: 1368 },
  sfosHero: { path: '1533275281058-VV218JBNHSPVPF73C3H7/Ayada+Maldives+villas+SUNSET+OCEAN+FAMILY+SUITE+%286%29.jpg', alt: 'Over-water deck at sunset with a rope net above the lagoon, a daybed with orange cushions and an infinity pool', focal: '55% 60%', w: 2500, h: 1664 },
  sfosSecond: { path: '1533275487164-TLN0MZC5SP90TLRDZYYS/Ayada+Maldives+villas+SUNSET+OCEAN+FAMILY+SUITE+%282%29.jpg', alt: 'Family suite master bedroom with sliding doors to a twin-bed second bedroom and a sunny deck over the lagoon', focal: '45% 45%', w: 2128, h: 1416 },
  sosHero: { path: '1533275638438-UBGTNUUSBGX41U5GN9W2/Ayada+Maldives+villas+SUNSET+OCEAN+SUITE+%281%29.jpg', alt: 'Thatched over-water suites at dusk with lit interiors, a glowing private infinity pool and a deck daybed above the lagoon', focal: '60% 65%', w: 2500, h: 1663 },
  sosSecond: { path: '1533275629506-W4UVASMFP83IH8GB85ND/Ayada+Maldives+villas+SUNSET+OCEAN+SUITE+%283%29.jpg', alt: 'Sunset Ocean Suite bedroom opening onto a deck with sun loungers, an infinity pool and turquoise ocean', focal: '35% 50%', w: 2500, h: 1664 },
  sflsHero: { path: '1614852992200-DJR7M9LI1CEN88WBFJVZ/Ayada_Maldives059.jpg', alt: 'Sunny over-water deck with an infinity pool, daybed and fruit platter under a parasol, facing the lagoon and distant islands', focal: '45% 70%', w: 2500, h: 1664 },
  sflsSecond: { path: '1760086934442-S7FB4ZP2LXMYVVF2XETX/Sunset+Family+Lagoon+Sutie+with+Pool+-+1.jpeg', alt: 'Bright suite bedroom with two single beds, an orange-cushioned sofa and a high white beamed ceiling by the terrace doors', focal: '60% 55%', w: 960, h: 1280 },
  slsHero: { path: '1533276224141-XNPEP2EQJH6H4TJSJWTJ/Ayada+Maldives+Sunset+Lagoon+Suite+Pool.jpg', alt: 'Sunset over a calm turquoise lagoon from the corner of an over-water deck with a plunge pool and ladder', focal: '65% 60%', w: 2500, h: 1666 },
  slsSecond: { path: '1533275941818-K7CI7DFL3EAP99UKCVRJ/Ayada+Maldives+villas+SUNSET+LAGOON+SUITE+%281%29.jpg', alt: 'Sunset Lagoon Suite bedroom with a canopy bed and sofa, doors open to a deck swing seat over the lagoon', focal: '55% 50%', w: 2500, h: 1663 },
  bfsHero: { path: '1748939626271-MAF99WQ1X8WI4ON70O0P/Ayada+Maldives+Villas+BEACH+SUITE+%281%29.jpg', alt: 'Thatched beach suite pavilion with a teak dining deck, private plunge pool and lounge in a walled tropical garden', focal: '60% 55%', w: 2500, h: 1664 },
  bfsSecond: { path: '1534935258602-B5QKG7F1TYECM2I6I6KD/Ayada+Maldives+Villas+BEACH+SUITE+%282%29.jpg', alt: 'Beach suite lounge with a champagne coffee table and armchairs, bedroom behind, doors open to a deck and plunge pool', focal: '40% 50%', w: 2000, h: 1330 },
  bsHero: { path: '1533282713836-BQ7JU7T2AT32W85JFOZQ/sbs1.jpg', alt: 'Private plunge pool in a sandy palm garden with loungers and a white daybed with orange cushions', focal: '60% 50%', w: 2500, h: 1664 },
  bsSecond: { path: '1534935258020-KA8SFV40EG1JHPQBR4G0/Ayada+Maldives+Villas+BEACH+SUITE+%283%29.jpg', alt: 'Beach suite bedroom with a canopy bed and armchair, doors open onto a teak deck with a dining table', focal: '50% 50%', w: 2000, h: 1331 },
  sbsHero: { path: '1533282498207-BX02S40S9F76XNHUWYZJ/sbs2.jpg', alt: 'Sunset Beach Suite deck with a dining table beside a private plunge pool, daybed and loungers in a palm garden', focal: '45% 60%', w: 2500, h: 1664 },
  sbsSecond: { path: '1533282363375-VBLFVYO1PKXVFL7OICJU/Ayada+Maldives+villas+SUNSET+BEACH+SUITE+%282%29.jpg', alt: 'Sunset Beach Suite living room with orange-cushioned sofas, doors open to a deck dining table and plunge pool', focal: '45% 50%', w: 2500, h: 1664 },
  ovHero: { path: '1533282066069-145RDAGJ0I93OL2TLZLM/Ayada+Maldives+villas+OCEAN+VILLA+%283%29.jpg', alt: 'Thatched over-water villa with a raised plunge pool, stairs down to the lagoon and deck loungers, palm island behind', focal: '50% 60%', w: 2500, h: 1664 },
  ovSecond: { path: '1533282064585-ULINSXG87E3D7UO8JD6F/Ayada+Maldives+villas+OCEAN+VILLA+bathroom.jpg', alt: 'Ocean Villa bathroom with a freestanding bathtub and double basins, doors open to deck loungers and the ocean', focal: '60% 55%', w: 2500, h: 1664 },
  bvHero: { path: '1532678097920-UBU3UWXGCMG3SVO79R7D/Ayada-Maldives-villas-BEACH-VILLA-1.jpg', alt: 'Beach Villa plunge pool in a walled tropical garden with a cushioned daybed, sun loungers and a parasol under palms', focal: '45% 70%', w: 2500, h: 1664 },
  bvSecond: { path: '1532678062056-MBU0DEZ6A5O7SJB6DTSC/beach-villas-img4.jpg', alt: 'Beach Villa bedroom with a canopy bed, ceiling fan and a cushioned daybed alcove under a vaulted white ceiling', focal: '45% 55%', w: 1680, h: 1050 },
  gvHero: { path: '1533284612030-82FMW3ZFNZ6TYYNDU7QN/bv2.jpg', alt: 'Garden Villa terrace with a curved wooden hammock, table and chairs before a white wall and dense tropical foliage', focal: '45% 50%', w: 2500, h: 1667 },
  gvSecond: { path: '1680344545031-LG6OKGX6EQNO33T96S7V/Garden+Villa+1.jpg', alt: 'Garden Villa bedroom under a vaulted white ceiling with fan, canopy bed and glass doors to a terrace hammock', focal: '50% 50%', w: 2500, h: 1669 },

  // dining
  magu: { path: '1532065448472-ZQTDZZAEDMB436F4K4B7/Ayada+Maldives+dining+Magu+Restaurant+%282%29.jpg', alt: "Magu restaurant's thatched pavilion lit at dusk, buffet counters glowing behind a reflecting pool framed by palm trees", focal: '50% 50%', w: 2500, h: 1664 },
  zeroDegree: { path: '1534307666329-RV2GPB0S5RK6UM026HDX/zd1.jpg', alt: "Zero Degree's poolside deck at dusk with teal-cushioned teak chairs, candlelit tables and a thatched bar beside the infinity pool", focal: '55% 60%', w: 1024, h: 681 },
  oceanBreeze: { path: '1745437848738-XXYA0WMKWGUA8AJ700Z8/Ocean+Breeze.jpg', alt: "A waiter sets a table on Ocean Breeze's over-water deck at golden hour, a white lantern in front and water villas across the lagoon", focal: '68% 45%', w: 2000, h: 1500 },
  ottoman: { path: '1534309268936-2NUU810UPP8V4HNZ5X51/ottoman1.jpg', alt: 'Ottoman Lounge at night with red Turkish sofas, carved wooden arches, tall metal ewers and a coloured-glass chandelier', focal: '55% 55%', w: 1440, h: 958 },
  ileDeJoie: { path: '6a6ccd2b-4d56-41a2-9ec7-bec950dd62cc/R5NI0309.jpg', alt: "Ile de Joie's over-water deck with boat-shaped benches, a cheese and fruit platter, rope canopy and lantern, water villas beyond", focal: '50% 55%', w: 2500, h: 3748 },
  seaSalt: { path: 'b617658c-af14-425b-8702-0c63d7dedfdc/Sea+salt+Dinner.JPG', alt: 'Sea Salt beach barbecue at dusk with grill and seafood stations under copper lamps on the sand, sunset over the ocean', focal: '45% 62%', w: 2500, h: 1667 },
  kai: { path: '1532065606851-MWZ1C9IDU28MFPFK7PGQ/Ayada+Maldives+dining+Kai+restaurant+%283%29.jpg', alt: "Kai restaurant's dark-wood dining room with black lacquer vases and lantern lamps framing a chef at the open kitchen", focal: '50% 55%', w: 2500, h: 1664 },
  mizu: { path: '1538564269397-OPQ7GEPNQGH9SKZEQZMN/Mizu+Restaurant+2.jpg', alt: 'Mizu teppanyaki chef in a red Ayada hat plating grilled lobster and fried rice at the beachside grill', focal: '50% 50%', w: 1600, h: 1068 },
  privateDining: { path: '1568693753965-YSSTNNHWV1Y2GTEZRX8B/spa-ayada-maldives-private-dining_1017.jpg', alt: 'Couple silhouetted at a private dinner table under a wrought-iron canopy on a deck over the sea at sunset', focal: '50% 55%', w: 725, h: 545 },
  inVilla: { path: '1627721582653-EDNVJS44FTJ97D1HDMCQ/Maldivian+lobster+simply+grilled.jpg', alt: 'Grilled Maldivian lobster with rice, lime, salad and butter sauce on a white plate, from the In-Villa Dining menu', focal: '50% 50%', w: 2500, h: 2092 },
  allInclusive: { path: 'f3692870-1cd9-4a69-81df-3dfec9e03dd7/image00002.jpeg', alt: 'Table by the lagoon with grilled lobster, an Ayada water bottle, cocktails and a burger as a server brings a fruit platter', focal: '45% 62%', w: 1242, h: 829 },
  crystalCard: { path: '1534310181000-02R3TR8ENEP4X0DTY16F/ob2.jpg', alt: "Ocean Breeze's over-water deck by day with a thatched pavilion, white wrought-iron chairs and a turquoise lagoon", focal: '40% 60%', w: 2500, h: 1664 },

  // surf
  surfIntro: { path: '16e6b9cf-fbb8-4b5a-b5b5-c660894a0832/SurfBreaksIntroImage.jpg', alt: 'Empty turquoise wave curling into a hollow barrel under a pale blue sky', focal: '45% 50%', w: 2000, h: 1333 },
  twoWays: { path: '1733743174239-ERYPX53PJIUNC6VXXKGR/SurfBreaksTwoWays.JPG', alt: 'Surfer riding a peeling wave at the Two Ways reef break as another paddles out', focal: '55% 45%', w: 2000, h: 1333 },
  loveCharms: { path: '1733742421018-B4IK3QI9RP92IENVEXT8/GeneralLoveCharms.jpg', alt: 'Surfer in a white rash vest and bucket hat riding a clean blue wave at Love Charms', focal: '52% 58%', w: 2500, h: 1667 },
  tigerStripes: { path: '1733743185341-9O8JO4RGMWR9ZSPD8Z1K/SurfBreaksTigerStripes.jpg', alt: 'Surfer gliding along a wave at Tiger Stripes under pastel sunset clouds', focal: '48% 56%', w: 2000, h: 1333 },
  fiveIslands: { path: '1733743207145-44TLZ0M13OQ1EFBRKJM7/SurfBreaksFiveIslands.jpg', alt: 'Surfer racing beneath a heavy pitching lip at the Five Islands reef break', focal: '57% 60%', w: 1080, h: 718 },
  blueBowls: { path: '1733743208929-B8GDYWF5D52C7WKTJPEC/SurfBreaksBlueBowls.jpg', alt: 'Surfer crouching low on a powerful bowling wave at Blue Bowls', focal: '62% 55%', w: 1080, h: 1080 },
  quiver: { path: 'ba0ab3c8-c48b-4052-b1a3-9bc01e45c2ea/SurfboardQuiver.jpeg', alt: 'Row of rental surfboards leaning against a wall under a thatched roof', focal: '45% 60%', w: 2500, h: 1875 },
  // the same photo is also uploaded as the surf article's cover (inspiredSurf): use one or the other per page
  surfAction: { path: '1733742391163-BRJDCB65GSB194NID4SZ/GeneralBlueBowls.JPG', alt: 'Surfer in a yellow rash vest riding beneath a curling turquoise wave, palm island behind', focal: '45% 50%', w: 2000, h: 1334 },
  surfLineup: { path: '1733742539664-C3TUKTJTYUP1NWRZQR6L/GeneralLoveCharms3.jpg', alt: 'Aerial view of three surfers waiting over a clear turquoise reef as swell lines roll in', focal: '52% 55%', w: 2500, h: 1666 },
  surfBikes: { path: '1733742427083-NZN0AMIPE2S3R5G6DIT4/GeneralBiking+1.jpg', alt: 'Two surfers cycling along a palm-lined island path with boards under their arms', focal: '50% 55%', w: 2500, h: 1667 },
};

/* Getting here ------------------------------------------------------------ */
export const journey = {
  steps: [
    { id: 'velana', label: 'Velana, met by our team', detail: 'Greeted at Velana International Airport (MLE) and escorted to the domestic lounge.' },
    { id: 'flight', label: '55 min flight south', detail: 'A 55-minute domestic flight from Malé.' },
    { id: 'boat', label: '25 to 50 min speedboat', detail: 'A 25 to 50 minute speedboat ride from the local airport in Huvadhoo Atoll.' },
  ],
  note: 'All domestic transfers are arranged and booked by our reservations team.',
};

/* Villas & Suites ------------------------------------------------------------
   wake: where you wake up (finder): water | beach | garden
   tags: booking filters: Ocean | Lagoon | Beach | Family | Garden
   pool: 'pool' (private pool), 'plunge' (private plunge pool), false (none) */
export const villas = [
  {
    id: 'ayada-royal-ocean-suite', name: 'Ayada Royal Ocean Suite', short: 'Royal Ocean Suite',
    sqm: '318 sqm', bedrooms: 2, floors: 2, wake: 'water', pool: 'pool', tags: ['Ocean'],
    line: 'Two floors at the far end of the jetty, glass floors underfoot and a terrace that takes in 180 degrees of ocean.',
    features: ['Two floors, two bedrooms', 'Glass floor panels', 'Upper terrace, 180 degree view', 'Private pool and hammock', 'Direct lagoon access'],
    hero: PHOTOS.royalHero, second: PHOTOS.royalSecond, liveUrl: `${LIVE}/ayada-royal-ocean-suite`,
  },
  {
    id: 'sunset-family-ocean-suite', name: 'Sunset Family Ocean Suite', short: 'Sunset Family Ocean Suite',
    sqm: '172 sqm', bedrooms: 2, wake: 'water', pool: 'pool', tags: ['Ocean', 'Family'],
    line: 'Two bedrooms over the water, facing west, with steps from the deck straight into the lagoon.',
    features: ['Two bedrooms, two bathrooms', 'Glass floor panel', 'Private pool and three hammocks', 'Direct lagoon access'],
    hero: PHOTOS.sfosHero, second: PHOTOS.sfosSecond, liveUrl: `${LIVE}/sunset-ocean-family-suite`,
  },
  {
    id: 'sunset-ocean-suite', name: 'Sunset Ocean Suite', short: 'Sunset Ocean Suite',
    sqm: '172 sqm', bedrooms: 1, wake: 'water', pool: 'pool', tags: ['Ocean'],
    line: 'A glass floor in the living room, hammocks over the ocean and the horizon straight ahead.',
    features: ['One bedroom, one living room', 'Glass floor panel', 'Private pool and three hammocks', 'Direct lagoon access'],
    hero: PHOTOS.sosHero, second: PHOTOS.sosSecond, liveUrl: `${LIVE}/sunset-ocean-suite`,
  },
  {
    id: 'sunset-family-lagoon-suite', name: 'Sunset Family Lagoon Suite', short: 'Sunset Family Lagoon Suite',
    sqm: '156 sqm', bedrooms: 1, wake: 'water', pool: 'pool', tags: ['Lagoon', 'Family'],
    line: 'On the land with its terrace over the lagoon, and two extra single beds for the children.',
    features: ['One bedroom, king bed and two single beds', 'Private pool and hammock', 'Bathroom open to the garden', 'Direct lagoon access'],
    hero: PHOTOS.sflsHero, second: PHOTOS.sflsSecond, liveUrl: `${LIVE}/sunset-family-lagoon-suite`,
  },
  {
    id: 'sunset-lagoon-suite', name: 'Sunset Lagoon Suite', short: 'Sunset Lagoon Suite',
    sqm: '156 sqm', bedrooms: 1, wake: 'water', pool: 'pool', tags: ['Lagoon'],
    line: 'A garden behind, the lagoon in front, and a swing sofa somewhere in between.',
    features: ['One bedroom', 'Private pool and hammock', 'Bathroom open to the garden', 'Direct lagoon access'],
    hero: PHOTOS.slsHero, second: PHOTOS.slsSecond, liveUrl: `${LIVE}/sunset-lagoon-suite`,
  },
  {
    id: 'beach-family-suite', name: 'Beach Family Suite', short: 'Beach Family Suite',
    sqm: '115 + 103 sqm', bedrooms: 2, wake: 'beach', pool: 'plunge', tags: ['Beach', 'Family'],
    line: 'A Beach Suite and a Beach Villa joined by a door, so everyone has privacy and no one is far.',
    features: ['Two bedrooms', 'Two private gardens', 'Two plunge pools', 'Direct beach access'],
    hero: PHOTOS.bfsHero, second: PHOTOS.bfsSecond, liveUrl: `${LIVE}/beach-family-suite`,
  },
  {
    id: 'sunset-beach-suite', name: 'Sunset Beach Suite', short: 'Sunset Beach Suite',
    sqm: '137 sqm', bedrooms: 1, wake: 'beach', pool: 'plunge', tags: ['Beach'],
    line: 'On the side of the island where the sunsets are at their best.',
    features: ['One bedroom, large veranda', 'Private garden with plunge pool', 'Indoor and outdoor showers', 'Direct beach access'],
    hero: PHOTOS.sbsHero, second: PHOTOS.sbsSecond, liveUrl: `${LIVE}/sunset-beach-suite`,
  },
  {
    id: 'beach-suite', name: 'Beach Suite', short: 'Beach Suite',
    sqm: '115 sqm', bedrooms: 1, wake: 'beach', pool: 'plunge', tags: ['Beach'],
    line: 'White sand at the door, a plunge pool in the garden and a shower under the sky.',
    features: ['One bedroom, large veranda', 'Private garden with plunge pool', 'Courtyard with outdoor shower', 'Direct beach access'],
    hero: PHOTOS.bsHero, second: PHOTOS.bsSecond, liveUrl: `${LIVE}/beach-suite`,
  },
  {
    id: 'ocean-villa', name: 'Ocean Villa', short: 'Ocean Villa',
    sqm: '108 sqm', bedrooms: 1, wake: 'water', pool: 'pool', tags: ['Ocean'],
    line: 'Poised over the lagoon, a hammock above the water and nothing between you and the horizon.',
    features: ['One bedroom', 'Private pool and ocean hammocks', 'Uninterrupted horizon', 'Direct lagoon access'],
    hero: PHOTOS.ovHero, second: PHOTOS.ovSecond, liveUrl: `${LIVE}/ocean-villa`,
  },
  {
    id: 'beach-villa', name: 'Beach Villa', short: 'Beach Villa',
    sqm: '103 sqm', bedrooms: 1, wake: 'beach', pool: 'pool', tags: ['Beach'],
    line: 'A secluded garden and its own pool, a few steps from the sand.',
    features: ['One bedroom, large veranda', 'Secluded garden with private pool', 'Direct beach access'],
    hero: PHOTOS.bvHero, second: PHOTOS.bvSecond, liveUrl: `${LIVE}/beach-villa`,
  },
  {
    id: 'garden-villa', name: 'Garden Villa', short: 'Garden Villa',
    sqm: '101 sqm', bedrooms: 1, wake: 'garden', pool: false, tags: ['Garden'],
    line: 'Tucked into the green, only steps from everything on the island.',
    features: ['One bedroom', 'Private garden and terrace', 'Steps from all resort facilities'],
    hero: PHOTOS.gvHero, second: PHOTOS.gvSecond, liveUrl: `${LIVE}/garden-villa`,
  },
];
export const villaById = Object.fromEntries(villas.map((v) => [v.id, v]));
export const poolLabel = (v) => (v.pool === 'pool' ? 'Private pool' : v.pool === 'plunge' ? 'Plunge pool' : 'No pool');
export const bedroomLabel = (n) => (n === 1 ? 'One bedroom' : n === 2 ? 'Two bedrooms' : `${n} bedrooms`);

/* Dining ------------------------------------------------------------------ */
export const venues = [
  { id: 'magu', name: 'Magu', kind: 'Main restaurant', when: 'Breakfast 7:00 to 10:30, dinner 19:00 to 22:00', whenShort: 'Breakfast and dinner',
    line: 'A generous international buffet with a different theme every night.', dress: 'Smart casual', image: PHOTOS.magu, liveUrl: `${LIVE}/magu`,
    themes: ['Monday: International', 'Tuesday: Italian', 'Wednesday: Maldivian', 'Thursday: Turkish & Middle Eastern', 'Friday: Latino', 'Saturday: Asian', 'Sunday: Roast'] },
  { id: 'zero-degree', name: 'Zero Degree', kind: 'Poolside restaurant and bar', when: 'Open 12:00 till late, lunch 12:00 to 18:00', whenShort: 'From noon till late',
    line: 'Dine barefoot in the water. At night the pool lights up like the sky.', dress: 'Resort casual', image: PHOTOS.zeroDegree, liveUrl: `${LIVE}/zero-degree` },
  { id: 'ocean-breeze', name: 'Ocean Breeze', kind: 'Over-water restaurant and bar', when: 'Lunch 12:00 to 15:00, dinner 19:00 to 22:00', whenShort: 'Lunch and dinner',
    line: 'Modern European over the water, where the sun is tempered by the breeze.', dress: 'Smart casual', image: PHOTOS.oceanBreeze, liveUrl: `${LIVE}/ocean-breeze` },
  { id: 'ottoman-lounge', name: 'Ottoman Lounge', kind: 'Turkish café and shisha', when: 'Open 18:00 to 22:00', whenShort: 'Evenings',
    line: 'Turkish coffee and teas in filigree silver, and narghile in the evening.', dress: 'Smart casual', image: PHOTOS.ottoman, liveUrl: `${LIVE}/ottoman-lounge` },
  { id: 'ile-de-joie', name: 'Ile de Joie', kind: 'Wine and cheese over the lagoon', when: 'Open 18:00 to 23:00', whenShort: 'Evenings',
    line: 'The island’s wine cellar, hand-selected cheeses and a well-stocked humidor.', dress: 'Smart casual', image: PHOTOS.ileDeJoie, liveUrl: `${LIVE}/ile-de-joie` },
  { id: 'sea-salt', name: 'Sea Salt', kind: 'Beach barbecue', when: 'Tuesdays and Fridays, 19:00 to 21:00', whenShort: 'Tuesday and Friday',
    line: 'Grilled meat and seafood on the sand, under a carpet of stars.', dress: 'Smart casual', image: PHOTOS.seaSalt, liveUrl: `${LIVE}/sea-salt` },
  { id: 'kai', name: 'Kai', kind: 'Far-eastern and Asian', when: 'Dinner 19:00 to 22:00', whenShort: 'Dinner',
    line: 'Sushi, sashimi and the kitchens of China, Japan, Indonesia, Thailand and Vietnam.', dress: 'Smart casual', image: PHOTOS.kai, liveUrl: `${LIVE}/kai` },
  { id: 'mizu', name: 'Mizu', kind: 'Japanese teppanyaki', when: 'Booking required', whenShort: 'By booking',
    line: 'Fish, meat and vegetables cooked on the iron plate in front of you.', dress: 'Smart casual', image: PHOTOS.mizu, liveUrl: `${LIVE}/mizu` },
  { id: 'private-dining', name: 'Private dining', kind: 'Private dining and celebrations', when: 'From 19:00 every day, booking required', whenShort: 'Every evening',
    line: 'A private chef and waiter, on the beach, on the pagoda or on your own deck.', dress: null, image: PHOTOS.privateDining, liveUrl: `${LIVE}/private-dining` },
  { id: 'in-villa-dining', name: 'In-Villa Dining', kind: 'In-villa dining', when: 'Day and night, 24/7', whenShort: '24/7',
    line: 'Order through the Ayada app, or dial 0 from your villa.', dress: null, image: PHOTOS.inVilla, liveUrl: `${LIVE}/ivd` },
];

/* All-Inclusive: summarised only from the resort's two plan sheets ---------- */
export const plans = {
  intro: 'Both plans add dining, bar and lounge experiences to your stay.',
  url: `${LIVE}/all-inclusive`,
  supplementNote: 'A supplement applies on selected menu items.',
  crystal: {
    id: 'crystal', name: 'Crystal All-Inclusive', short: 'Crystal',
    lines: [
      'Breakfast and dinner at Magu, lunch at Ocean Breeze or Zero Degree',
      'Ayada signature drinks in every outlet until midnight',
      'Snorkelling gear, kayaks, bicycles and daily entertainment',
    ],
    more: ['Up to USD 50 off per adult for dinner at any other restaurant', 'Meet and assist at the airport, domestic lounge on arrival', 'Wifi in the villa and around the private pool', 'Zuzuu Kids Club for the children'],
    minNights: null,
    pdf: `${LIVE}/s/Crystal-All-Inclusive-crba.pdf`,
    image: PHOTOS.crystalCard,
  },
  diamond: {
    id: 'diamond', name: 'Diamond All-Inclusive', short: 'Diamond',
    lines: [
      'Lunch and dinner at Ocean Breeze, dinner at Kai, Mizu once',
      'A 60-minute AySpa massage and two excursions each',
      'Afternoon tea, cheese and wine at Ile de Joie, evening shisha',
    ],
    more: ['Early check-in and late check-out, subject to availability', 'Diamond minibar and laundry', 'Sea Salt barbecue with a USD 50 food credit per adult', 'Zuzuu Kids Club for the children'],
    minNights: 7,
    minNote: 'Minimum seven nights',
    pdf: `${LIVE}/s/Diamond-All-Inclusive-24ys.pdf`,
    image: PHOTOS.allInclusive,
  },
};

/* Surf -------------------------------------------------------------------- */
export const surf = {
  url: `${LIVE}/surf`,
  intro: 'Exceptional reef breaks close by, and a general lack of crowds.',
  report: { handle: '@ayadamaldivessurf', url: 'https://www.instagram.com/ayadamaldivessurf/', note: 'Surf updates on Instagram @ayadamaldivessurf' },
  boards: ['Soft-tops', 'Shortboards', 'Mid-lengths', 'Longboards'],
  rental: [{ label: 'Per surf session', value: 'USD 20++' }, { label: 'Per day', value: 'USD 35++' }, { label: 'Per week', value: 'USD 200++' }],
  travel: [
    'Boards over 7 feet are not allowed on domestic flights, because of luggage size restrictions.',
    'Surfboards on domestic flights incur additional costs.',
    'Let us know if you plan to bring your board.',
  ],
  priceList: `${LIVE}/s/SURF-PRICE-LIST-2026.pdf`,
};
export const breaks = [
  { id: 'two-ways', name: 'Two Ways', direction: 'Left and right', wind: 'West, north-west', swell: 'South-east', level: 'Beginner', line: 'An A-frame that needs a large swell, then peels both ways.', image: PHOTOS.twoWays },
  { id: 'love-charms', name: 'Love Charms', direction: 'Left', wind: 'North, north-east', swell: 'South', level: 'Intermediate to advanced', line: 'One of the most reliable waves here. On a higher tide the sections link up.', image: PHOTOS.loveCharms },
  { id: 'tiger-stripes', name: 'Tiger Stripes', direction: 'Left', wind: 'North-east', swell: 'South', level: 'Intermediate', line: 'A very consistent long left with walls for turns.', image: PHOTOS.tigerStripes },
  { id: 'five-islands', name: 'Five Islands', direction: 'Right', wind: 'West, south-west', swell: 'South, south-east', level: 'Advanced', line: 'A fast right over shallow reef that consistently barrels.', image: PHOTOS.fiveIslands },
  { id: 'blue-bowls', name: 'Blue Bowls', direction: 'Right', wind: 'West, south-west', swell: 'South, south-east', level: null, line: 'A long right that bowls up as it bends around the reef.', image: PHOTOS.blueBowls },
];
/* The live site's four seasons. wave: amplitude 0..1, period (relative), chop 0..1 for the drawn line */
export const seasons = [
  { id: 'feb-jun', label: 'February to mid-June', months: [2, 3, 4, 5, 6], size: 'Clean head-high days, the occasional bigger one', wind: 'Clean offshore conditions', level: 'Higher intermediate to advanced', wave: { amp: 0.66, period: 1.0, chop: 0.12 } },
  { id: 'jun-aug', label: 'Mid-June to late August', months: [6, 7, 8], size: 'Large swells, strong winds, more stormy days', wind: 'Strong winds, frequent rain', level: 'Surfable, but more challenging', wave: { amp: 0.95, period: 0.72, chop: 0.55 } },
  { id: 'sep-nov', label: 'September to mid-November', months: [9, 10, 11], size: 'Clean head-high days, bigger ones still about', wind: 'Winds settle, waves clean up', level: 'Higher intermediate to advanced', wave: { amp: 0.6, period: 1.05, chop: 0.18 } },
  { id: 'nov-feb', label: 'Mid-November to mid-February', months: [11, 12, 1, 2], size: 'Usually chest high, occasionally head high', wind: 'Calmer winds, steady weather', level: 'Beginner to intermediate', wave: { amp: 0.34, period: 1.35, chop: 0.05 } },
];
/* which season are we in? (mid-month boundaries as the site states them) */
export function currentSeason(date = new Date()) {
  const m = date.getMonth() + 1, d = date.getDate();
  const v = m + (d >= 15 ? 0.5 : 0);
  if (v >= 11.5 || v < 2.5) return 'nov-feb';
  if (v < 6.5) return 'feb-jun';
  if (v < 9) return 'jun-aug';
  return 'sep-nov';
}

/* Activities (live nav names) --------------------------------------------- */
export const activities = [
  { id: 'excursions', name: 'Excursions', image: PHOTOS.excursions, lines: ['House reef snorkelling, sunset fishing, a glass-bottomed boat, a deserted island picnic and dolphin spotting.', 'Book through the Ayada app or your butler.'], hours: [], liveUrl: `${LIVE}/excursions` },
  { id: 'watersports', name: 'Watersports', image: PHOTOS.watersports, lines: ['E-foil, parasailing, jet ski, wakeboarding and the sunset cruise.', 'Beginner, experienced and three-day courses.'], hours: [{ label: 'Water sports centre', value: 'Every day, 8:30 to 18:00' }, { label: 'Sunset cruise', value: 'Wednesday, Thursday, Saturday and Sunday' }], liveUrl: `${LIVE}/watersports` },
  { id: 'diving', name: 'Diving', image: PHOTOS.diving, lines: ['Dive Kingdom, a PADI 5 Star dive centre, in the isolated waters of Gaafu Dhaalu.', 'Discover scuba from 10 years, Bubblemaker for ages 8 to 9.'], hours: [], liveUrl: `${LIVE}/dive-kingdom` },
  { id: 'sports-recreation', name: 'Sports & recreation', image: PHOTOS.sports, lines: ['AyClub, at the heart of the island: a gym, a floodlit tennis court and a games hall.', 'Three jogging tracks of 900, 1,200 and 1,600 metres.'], hours: [{ label: 'Fitness centre', value: '8:00 to 23:00' }, { label: 'Floodlit tennis', value: '8:00 to 22:00' }], liveUrl: `${LIVE}/gym-and-pilates` },
  { id: 'secret-garden', name: 'Secret Garden', image: PHOTOS.secretGarden, lines: ['Organic vegetables, herbs and fruit, grown in the heart of the island.', 'From the garden to the chef, zero kilometres.'], hours: [], liveUrl: `${LIVE}/secret-garden` },
  { id: 'zuzuu-kids-club', name: 'Zuzuu Kids Club', image: PHOTOS.zuzuu, lines: ['Its own pool, a jungle gym and an outdoor playground.', 'For children aged four and above. Younger children are welcome, babysitting charges apply.'], hours: [{ label: 'Open', value: '9:00 to 18:00' }], liveUrl: `${LIVE}/zuzuu-kids-club` },
  { id: 'environment', name: 'Environmental initiatives', image: PHOTOS.environment, lines: ['The first ever recipient of the Green Star Diamond Award.', 'Water bottled on the island in glass, and coral regeneration with Seamarc.'], hours: [], liveUrl: `${LIVE}/environment` },
  { id: 'exotic-animals', name: 'Exotic animals', image: PHOTOS.animals, lines: ['Reef sharks, turtles, stingrays, fruit bats and land crabs.', 'None of them are aggressive if you leave them be.'], hours: [], liveUrl: `${LIVE}/animals` },
  { id: 'resort-clinic', name: 'Resort Clinic', image: PHOTOS.clinic, lines: ['A fully equipped clinic with medical staff on the island.', 'For first aid and minor injuries, complimentary.'], hours: [{ label: 'Clinic', value: '9:00 to 18:00 every day' }, { label: 'On call', value: '24/7' }], liveUrl: `${LIVE}/clinic` },
];

/* AySpa -------------------------------------------------------------------- */
export const spa = {
  url: `${LIVE}/spa`,
  facts: [{ value: '3,500 sqm', label: 'AySpa' }, { value: '8', label: 'Treatment villas' }, { value: '1', label: 'Private Turkish hammam' }],
  line: 'The Maldives’ first vichy shower room.',
  relax: 'Heated and cold plunge pools, steam rooms and saunas, separate for women and men.',
  hours: 'Treatments daily, 9:00 to 21:00',
  menu: `${LIVE}/s/AySpa-Treatment-Menu-2026.pdf`,
  image: PHOTOS.spaArch, treatment: PHOTOS.spaTreatment, wide: PHOTOS.spaWide,
};

/* Weddings ------------------------------------------------------------------ */
export const weddings = {
  url: `${LIVE}/wedding`,
  settings: [
    { id: 'chapel', name: 'The White Room', line: 'A chapel at the heart of the island, on a lush lawn. Guests are welcome to witness.', image: PHOTOS.whiteRoom },
    { id: 'beach', name: 'The beach', line: 'White sand, with the turquoise ocean behind you.', image: PHOTOS.weddingBeach },
    { id: 'dhoni', name: 'A dhoni', line: 'A traditional Maldivian boat, sailing out to celebrate on the water.', image: PHOTOS.excursions },
  ],
  packages: ['Romance', 'Bronze', 'Silver', 'Gold'],
  planner: 'A dedicated wedding planner takes care of every arrangement.',
  pdf: `${LIVE}/s/Ayada-Maldives-Wedding-Package-2024.pdf`,
};

/* Festive 2026–27 ----------------------------------------------------------- */
export const festive = {
  title: 'Festive 2026–27',
  dates: '18 December 2026 to 7 January 2027',
  lines: ['Christmas Eve market stalls in and around Magu', 'A New Year’s Eve gala dinner, then fire and entertainment', 'Festive days for children at Zuzuu Kids Club'],
  brochure: 'https://heyzine.com/flip-book/2f2769677e.html',
  url: `${LIVE}/festive`,
  image: PHOTOS.festive,
};

/* Offers (the five on the live site) ----------------------------------------- */
export const offers = [
  { id: 'transfers', name: 'Complimentary domestic transfers', condition: 'Five nights or more', line: 'Domestic transfers for up to two adults when you stay five nights or more.', code: 'Complimentary domestic transfers (5+ nights)', image: PHOTOS.offerTransfers, liveUrl: `${LIVE}/exclusive-offers/2026/11/16/complimentary-domestic-transfers-5-nights-or-more` },
  { id: 'early-bird', name: '20% special discount and early bird', condition: 'Flexible conditions', line: 'Twenty per cent off, with flexible booking conditions.', code: '20% special discount and early bird', image: PHOTOS.offerEarlyBird, liveUrl: `${LIVE}/exclusive-offers/transfer50-znxhz-5cbl7-5ljel-7974f` },
  { id: 'non-refundable', name: 'Non-refundable rate', condition: 'The lowest rate', line: 'Twenty-five per cent off or more, for guests who are sure.', code: 'Non-refundable rate', image: PHOTOS.offerNonRefundable, liveUrl: `${LIVE}/exclusive-offers/transfer50-znxhz-5cbl7-5ljel` },
  { id: 'honeymoon', name: 'Honeymoon benefits', condition: 'Four nights or more', line: 'Sparkling wine on arrival, breakfast in the villa once, and a honeymoon dinner at Kai or Ocean Breeze.', code: 'Honeymoon benefits (4+ nights)', image: PHOTOS.offerHoneymoon, liveUrl: `${LIVE}/exclusive-offers/transfer50-znxhz-5cbl7` },
  { id: 'family', name: 'Family offer', condition: 'Children up to 15', line: 'Up to two children aged 15 and under stay and eat free when sharing with paying adults.', code: 'Family offer', image: PHOTOS.offerFamily, liveUrl: `${LIVE}/exclusive-offers/transfer50-znxhz` },
];
export const offerById = Object.fromEntries(offers.map((o) => [o.id, o]));

/* Booking extras (no prices) ------------------------------------------------ */
export const extras = [
  { id: 'private-dining', label: 'Private dining', phrase: 'private dining' },
  { id: 'spa', label: 'AySpa treatment', phrase: 'an AySpa treatment' },
  { id: 'surfboard', label: 'Surfboard rental', phrase: 'a surfboard' },
  { id: 'sunset-fishing', label: 'Sunset fishing', phrase: 'sunset fishing' },
  { id: 'celebration', label: 'A celebration', phrase: 'a celebration' },
];

/* Contact ------------------------------------------------------------------ */
export const contact = {
  phone: '+960 684 4444', tel: '+9606844444',
  fax: '+960 684 5555',
  email: 'info@ayadamaldives.com',
  mediaEmail: 'dmm@ayadamaldives.com',
  resort: ['Magudhuva Island', 'Gaafu Dhaalu Atoll', 'Republic of Maldives'],
  male: ['H. Aagadhage, 4th Floor', 'Boduthakurufaanu Magu', 'Malé 20066, Kaafu Atoll', 'Republic of Maldives'],
  turkey: { label: 'Turkey communication office', phone: '444 6 200', tel: '4446200' },
};

/* Links ---------------------------------------------------------------------- */
export const links = {
  booking: BOOKING_URL,
  resortMap: `${LIVE}/resort-map`,
  safety: `${LIVE}/s/Safety-Information.pdf`,
  terms: `${LIVE}/terms-conditions`,
  privacy: `${LIVE}/privacy-policy`,
  careers: `${LIVE}/careers`,
  media: `${LIVE}/amp`,
  ambassador: `${LIVE}/brandambassador`,
  agents: `${LIVE}/travel-agent-partners`,
  getInspired: `${LIVE}/get-inspired`,
  instagram: 'https://www.instagram.com/ayadamaldivesresort/',
  instagramSurf: 'https://www.instagram.com/ayadamaldivessurf/',
  facebook: 'https://www.facebook.com/ayada',
  x: 'https://x.com/ayadamaldives',
  ios: 'https://apps.apple.com/tr/app/ayada-maldives/id1457200466',
  android: 'https://play.google.com/store/apps/details?id=com.ayada.hotelapp',
};

/* Get Inspired: the four posts on the live site ------------------------------- */
export const inspired = [
  { title: 'Riding the Perfect Waves of the Southern Maldives: Surfing at Ayada Maldives', date: '11 September 2026', url: `${LIVE}/new-blog/2026/9/11/riding-the-perfect-waves-of-the-southern-maldives-surfing-at-ayada-maldives`, image: PHOTOS.inspiredSurf },
  { title: 'A Year to Remember: Ayada Maldives Wraps Up an Exceptional 2025', date: '5 January 2026', url: `${LIVE}/new-blog/2026/1/5/a-year-to-remember-ayada-maldives-wraps-up-an-exceptional-2025`, image: PHOTOS.inspiredYear },
  { title: 'Every Night a Different Theme at Magu', date: '16 September 2025', url: `${LIVE}/new-blog/2025/9/16/every-night-a-different-theme-at-magu-ayada-maldives-signature-dining-experience`, image: PHOTOS.inspiredMagu },
  { title: 'Yoga and Wellness Journeys at Ayada Maldives', date: '16 September 2025', url: `${LIVE}/new-blog/2025/9/16/yoga-and-wellness-journeys-at-ayada-maldives`, image: PHOTOS.inspiredYoga },
];

/* Gallery: Ayada's own photos, mixed orientations ------------------------------ */
export const gallery = [
  PHOTOS.galleryVillasTop, PHOTOS.galleryHammock, PHOTOS.galleryLawn, PHOTOS.galleryBreakfast,
  PHOTOS.galleryZeroDusk, PHOTOS.gallerySwings, PHOTOS.galleryPaddle, PHOTOS.galleryRobe,
  PHOTOS.surfBikes, PHOTOS.galleryBath, PHOTOS.surfLineup, PHOTOS.spaWide,
];

/* Welcome, review scores and book-direct benefits, as the live site states them */
export const welcome = {
  eyebrow: 'Welcome to Ayada Maldives',
  title: 'A private island in the far south of the Maldives.',
  text: 'Pristine beaches and lush tropical greenery, with a genuine Maldivian style. Large villas with private pools, a wide range of restaurants and a multiple award-winning spa.',
};
export const heroVideo = { vimeo: '1227845452', poster: null };
export const ratings = [
  { site: 'Tripadvisor', score: '5.0', word: 'Excellent' },
  { site: 'Booking.com', score: '9.5', word: 'Exceptional' },
  { site: 'Expedia', score: '9.6', word: 'Exceptional' },
  { site: 'Google', score: '4.8', word: 'Excellent' },
  { site: 'Hotels.com', score: '9.6', word: 'Exceptional' },
];
export const awardsImage = { path: '4f5b8867-663c-4d40-9b57-69f106c3aa92/thumbnail_Awards+Ayada+Maldives.PNG', alt: 'Award badges: Tripadvisor Travelers’ Choice 2019 to 2025, Best of the Best 2024 and 2025, TTM Awards 2024 and Haute Grandeur winner 2022', w: 677, h: 274 };
export const directBenefits = [
  'Guaranteed best rate',
  'A spa credit of USD 50 per adult, per stay',
  'Sparkling wine or soft drinks, once during your stay',
  'Bed decoration on arrival',
  'Kayaks and paddleboards, subject to availability',
  'Priority check-in and late check-out, subject to availability',
];

/* Recognition, as the live site shows it ---------------------------------------- */
export const awards = [
  { name: 'Tripadvisor Travelers’ Choice', years: '2019 to 2025' },
  { name: 'Tripadvisor Travelers’ Choice Best of the Best', years: '2024 and 2025' },
  { name: 'TTM Awards, winner', years: '2024' },
  { name: 'Haute Grandeur, winner', years: '2022' },
  { name: 'Green Star Diamond Award, its first recipient', years: null },
];
