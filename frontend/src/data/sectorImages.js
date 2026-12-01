// Photographs used on the sector home and the Mining dashboard.
// All come from Wikimedia Commons under the licence shown. CC BY / CC BY-SA
// images must keep their credit visible (ImageCredit renders it).
// Wikimedia only serves fixed thumbnail widths (e.g. 330, 500, 960, 1280).
// The files are downloaded into public/images/commons/ (scripts/download-commons-images.mjs)
// so pages load them from our own server; path is the Commons upload folder, kept for the script.
import { commonsLocalName } from './commonsLocal';

// eslint-disable-next-line no-unused-vars
const commons = (path, file, width = 960) => `/images/commons/${commonsLocalName(file, width)}`;

export const IMAGES = {
  // Sector home
  tourismLakeKivu: {
    src: commons('8/8a', 'Lake_Kivu_at_dawn.jpg'),
    alt: 'Lake Kivu at dawn, with hills along the western shore of Rwanda',
    credit: 'Kisambira', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Lake_Kivu_at_dawn.jpg',
  },
  miningSite: {
    src: commons('d/d4', 'At_the_New_Bugarama_mine_site_%2827609909941%29.jpg'),
    alt: 'Workers at the New Bugarama mine site in Rwanda',
    credit: 'Fairphone', license: 'CC BY-SA 2.0',
    page: 'https://commons.wikimedia.org/wiki/File:At_the_New_Bugarama_mine_site_(27609909941).jpg',
  },

  // Mining dashboard: landscape and geological regions
  hillsAerial: {
    src: commons('e/e9', 'Sky_view_of_hills_of_Rwanda.jpg', 1280),
    alt: 'Aerial view of Rwanda’s terraced hills and valleys',
    credit: 'Peace Batuma', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Sky_view_of_hills_of_Rwanda.jpg',
  },
  hillsNyamagabe: {
    src: commons('c/c6', 'Hills_of_Nyamagabe_in_Rwanda.jpg'),
    alt: 'Ridges and valleys of Nyamagabe District, southern Rwanda',
    credit: 'Ericnkurunziza', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Hills_of_Nyamagabe_in_Rwanda.jpg',
  },
  virunga: {
    src: commons('3/35', 'Mount_Mikeno_%28DR_Congo%29_and_Mount_Karisimbi_%28Rwanda%29%2C_two_extinct_volcanoes_in_the_Virunga_mountain_range._%2819556231290%29.jpg'),
    alt: 'Mount Mikeno and Mount Karisimbi, volcanoes of the Virunga range',
    credit: 'MONUSCO Photos', license: 'CC BY-SA 2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Mount_Mikeno_(DR_Congo)_and_Mount_Karisimbi_(Rwanda),_two_extinct_volcanoes_in_the_Virunga_mountain_range._(19556231290).jpg',
  },
  lakeKivu: {
    src: commons('5/52', 'Lake_Kivu_%2820439784294%29.jpg'),
    alt: 'Lake Kivu, which fills part of the Western Rift valley',
    credit: 'MONUSCO Photos', license: 'CC BY-SA 2.0',
    page: 'https://commons.wikimedia.org/wiki/File:Lake_Kivu_(20439784294).jpg',
  },

  // Mineral specimens (not from Rwanda; they show what the mineral looks like)
  cassiterite: {
    src: commons('b/b3', 'Cassiterite_%28GeoDIL_number_-_37%29.jpg'),
    alt: 'Cassiterite specimen, dark brown to black crystals',
    credit: 'Shannon Heinle', license: 'CC0',
    page: 'https://commons.wikimedia.org/wiki/File:Cassiterite_(GeoDIL_number_-_37).jpg',
  },
  wolframite: {
    src: commons('9/94', 'Wolframite_%28GeoDIL_number_-_193%29.jpg'),
    alt: 'Wolframite specimen, dark bladed crystals',
    credit: 'Darla Sondrol', license: 'CC0',
    page: 'https://commons.wikimedia.org/wiki/File:Wolframite_(GeoDIL_number_-_193).jpg',
  },
  spodumene: {
    src: commons('a/a0', 'Spodumene_%28GeoDIL_number_-_400%29.jpg'),
    alt: 'Spodumene specimen, a pale lithium-bearing mineral',
    credit: 'Shannon Heinle', license: 'CC0',
    page: 'https://commons.wikimedia.org/wiki/File:Spodumene_(GeoDIL_number_-_400).jpg',
  },
  tourmaline: {
    src: commons('f/f4', 'Pale_watermelon_tourmaline_crystal_1.jpg'),
    alt: 'Pink and green tourmaline crystal',
    credit: 'W.carter', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Pale_watermelon_tourmaline_crystal_1.jpg',
  },

  // Exploration, operations, processing
  pegmatiteOutcrop: {
    src: commons('7/72', 'Pegmatite_Outcrop_in_Nashua%2C_New_Hampshire_%2855389728596%29.jpg'),
    alt: 'Pegmatite outcrop with coarse light-coloured crystals (New Hampshire, USA)',
    credit: 'Kevin M. Gill', license: 'CC BY 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Pegmatite_Outcrop_in_Nashua,_New_Hampshire_(55389728596).jpg',
  },
  bugaramaMine: {
    src: commons('5/52', 'At_the_New_Bugarama_mine_%2827072015004%29.jpg'),
    alt: 'Miners at the New Bugarama tin mine, Rwanda',
    credit: 'Fairphone', license: 'CC BY-SA 2.0',
    page: 'https://commons.wikimedia.org/wiki/File:At_the_New_Bugarama_mine_(27072015004).jpg',
  },
  taggedOre: {
    src: commons('1/19', 'Figure_7-_A_Bag_of_Tin_Ore_at_a_Rwandan_Mine_Tagged_for_Export_%2821587497342%29.jpg'),
    alt: 'A bag of tin ore at a Rwandan mine, sealed with a traceability tag for export',
    credit: 'U.S. Government Accountability Office', license: 'Public domain',
    page: 'https://commons.wikimedia.org/wiki/File:Figure_7-_A_Bag_of_Tin_Ore_at_a_Rwandan_Mine_Tagged_for_Export_(21587497342).jpg',
  },

  // Sustainability, research
  treePlanting: {
    src: commons('e/e4', 'Tree_planting_in_Rwanda.jpg'),
    alt: 'Students planting tree seedlings in Rwanda',
    credit: 'Germain92', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Tree_planting_in_Rwanda.jpg',
  },
  wetlands: {
    src: commons('9/9e', 'Wetlands_in_Rwanda.jpg'),
    alt: 'Wetland restoration work in Rwanda',
    credit: 'Germain92', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Wetlands_in_Rwanda.jpg',
  },
  drillCore: {
    src: commons('d/db', 'Drill_core_repository_-_Geological_and_Mining_Institute_of_Spain_03.JPG'),
    alt: 'Drill core samples stored in a geological survey core repository',
    credit: 'PePeEfe', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Drill_core_repository_-_Geological_and_Mining_Institute_of_Spain_03.JPG',
  },
  thinSections: {
    src: commons('5/5d', 'Thin_sections_collection_-_IGME_core_repository.JPG'),
    alt: 'A reference collection of rock thin sections used for microscope study',
    credit: 'PePeEfe', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Thin_sections_collection_-_IGME_core_repository.JPG',
  },
};

// Tourism dashboard and destinations
export const TOURISM_IMAGES = {
  hero: {
    src: commons('b/b7', 'Holly_Rwanda_Landscape_Image_hills_of_Rwanda.jpg', 1280),
    alt: 'Green hills and valleys of rural Rwanda',
    credit: 'Emile Maurice', license: 'CC BY 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Holly_Rwanda_Landscape_Image_hills_of_Rwanda.jpg',
  },
  'kandt-house': {
    src: commons('c/c5', 'Kandt_House_Museum_%286%29.jpg'),
    alt: 'The Kandt House Museum in Kigali: pink walls, red tiled roofs and teal-framed windows',
    credit: 'Adygrafix250', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Kandt_House_Museum_(6).jpg',
  },
  'kings-palace-nyanza': {
    src: commons('6/6c', 'King%27s_Palace_Museum_2022-1.jpg'),
    alt: 'The reconstructed royal hut at the King’s Palace Museum in Nyanza, with its domed thatched roof',
    credit: 'Yakov Fedorov', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:King%27s_Palace_Museum_2022-1.jpg',
  },
  'ethnographic-museum-huye': {
    src: commons('4/47', 'RwandaNationalMuseum.jpg'),
    alt: 'The brick buildings and courtyard of the Ethnographic Museum in Huye',
    credit: 'Amakuru', license: 'CC BY-SA 3.0',
    page: 'https://commons.wikimedia.org/wiki/File:RwandaNationalMuseum.jpg',
  },
  'volcanoes-national-park': {
    src: commons('4/43', 'Mountain_gorilla_%28Gorilla_beringei_beringei%29_female_with_baby.jpg'),
    alt: 'A mountain gorilla mother with her baby',
    credit: 'Charles J. Sharp', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Mountain_gorilla_(Gorilla_beringei_beringei)_female_with_baby.jpg',
  },
  'nyungwe-national-park': {
    src: commons('e/eb', 'Nyungwe_Canopy_Walk.jpg'),
    alt: 'The canopy walkway above the Nyungwe rainforest',
    credit: 'Alex Niragira', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Nyungwe_Canopy_Walk.jpg',
  },
  'akagera-national-park': {
    src: commons('8/83', 'Akagera_National_Park_Giraffes.jpg'),
    alt: 'Giraffes on the savanna of Akagera National Park',
    credit: 'Alex shema', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Akagera_National_Park_Giraffes.jpg',
  },
  'lake-kivu': {
    src: commons('1/10', 'Along_Lake_Kivu.jpg'),
    alt: 'The shore of Lake Kivu with hills beyond',
    credit: 'Adebola Falade', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Along_Lake_Kivu.jpg',
  },
};

// Mineral slug (from /api/mining/minerals) -> specimen photo.
// Specimen photos for minerals and rocks without a photo of their own (mostly CC0 GeoDIL museum photos).
export const SPECIMENS = {
  coltan: {
    src: commons('e/e3', 'Tantalite_pegmatite_(GeoDIL_number_-_43).jpg'),
    alt: "Tantalite crystals in pegmatite (columbite–tantalite group)",
    credit: "Shannon Heinle", license: "CC0",
    page: "https://commons.wikimedia.org/wiki/File:Tantalite_pegmatite_(GeoDIL_number_-_43).jpg",
  },
  gold: {
    src: commons('6/6d', 'Gold_nugget_(placer_gold)_(Pennsylvania_Mountain%2C_Alma_Mining_District%2C_Park_County%2C_Colorado%2C_USA)_1_(17064000675).jpg'),
    alt: "A nugget of native gold",
    credit: "James St. John", license: "CC BY 2.0",
    page: "https://commons.wikimedia.org/wiki/File:Gold_nugget_(placer_gold)_(Pennsylvania_Mountain,_Alma_Mining_District,_Park_County,_Colorado,_USA)_1_(17064000675).jpg",
  },
  beryl: {
    src: commons('6/66', 'Beryl-erongoberylbicolor1.jpg'),
    alt: "A beryl crystal specimen",
    credit: "Robert M. Lavinsky", license: "CC BY-SA 3.0",
    page: "https://commons.wikimedia.org/wiki/File:Beryl-erongoberylbicolor1.jpg",
  },
  quartz: {
    src: commons('5/51', 'Quartz_(GeoDIL_number_-_935).jpg'),
    alt: "Quartz crystals",
    credit: "Twyla Baker", license: "CC0",
    page: "https://commons.wikimedia.org/wiki/File:Quartz_(GeoDIL_number_-_935).jpg",
  },
  muscovite: {
    src: commons('e/e5', 'Muscovite_(GeoDIL_number_-_39).jpg'),
    alt: "Sheets of muscovite mica",
    credit: "Shannon Heinle", license: "CC0",
    page: "https://commons.wikimedia.org/wiki/File:Muscovite_(GeoDIL_number_-_39).jpg",
  },
  calcite: {
    src: commons('6/6c', 'Calcite_crystal_(GeoDIL_number_-_698).jpg'),
    alt: "A calcite crystal",
    credit: "Nessa Eull", license: "CC0",
    page: "https://commons.wikimedia.org/wiki/File:Calcite_crystal_(GeoDIL_number_-_698).jpg",
  },
  kaolinite: {
    src: commons('2/2b', 'Kaolinite_(GeoDIL_number_-_2357).jpg'),
    alt: "Kaolinite (kaolin clay)",
    credit: "Shannon Heinle", license: "CC0",
    page: "https://commons.wikimedia.org/wiki/File:Kaolinite_(GeoDIL_number_-_2357).jpg",
  },
  granite: {
    src: commons('1/10', 'Biotite_granite_(GeoDIL_number_-_956).jpg'),
    alt: "A sample of biotite granite",
    credit: "Darla Sondrol", license: "CC0",
    page: "https://commons.wikimedia.org/wiki/File:Biotite_granite_(GeoDIL_number_-_956).jpg",
  },
  basalt: {
    src: commons('5/52', 'Basalt_(GeoDIL_number_-_455).jpg'),
    alt: "A sample of basalt",
    credit: "Nessa Eull", license: "CC0",
    page: "https://commons.wikimedia.org/wiki/File:Basalt_(GeoDIL_number_-_455).jpg",
  },
  scoria: {
    src: commons('a/ae', 'Scoria_(GeoDIL_number_-_138).jpg'),
    alt: "Vesicular volcanic scoria",
    credit: "Mike Davis", license: "CC0",
    page: "https://commons.wikimedia.org/wiki/File:Scoria_(GeoDIL_number_-_138).jpg",
  },
  quartzite: {
    src: commons('2/22', 'Quartzite_(GeoDIL_number_-_513).jpg'),
    alt: "A sample of quartzite",
    credit: "Nessa Eull", license: "CC0",
    page: "https://commons.wikimedia.org/wiki/File:Quartzite_(GeoDIL_number_-_513).jpg",
  },
  micaSchist: {
    src: commons('2/28', 'Mica_schist_(GeoDIL_number_-_425).jpg'),
    alt: "A sample of mica schist",
    credit: "Mike Davis", license: "CC0",
    page: "https://commons.wikimedia.org/wiki/File:Mica_schist_(GeoDIL_number_-_425).jpg",
  },
  phyllite: {
    src: commons('4/4c', 'Phyllite_(GeoDIL_number_-_423).jpg'),
    alt: "A sample of phyllite",
    credit: "Mike Davis", license: "CC0",
    page: "https://commons.wikimedia.org/wiki/File:Phyllite_(GeoDIL_number_-_423).jpg",
  },
  limestone: {
    src: commons('a/ac', 'Limestone_(GeoDIL_number_-_295).jpg'),
    alt: "A sample of limestone",
    credit: "Mike Davis", license: "CC0",
    page: "https://commons.wikimedia.org/wiki/File:Limestone_(GeoDIL_number_-_295).jpg",
  },
  laterite: {
    src: commons('7/75', 'Laterite_stones_03.jpg'),
    alt: 'An outcrop of red laterite',
    credit: 'Eloquenttheory', license: 'CC BY-SA 4.0',
    page: 'https://commons.wikimedia.org/wiki/File:Laterite_stones_03.jpg',
  },
};

export const MINERAL_PHOTOS = {
  cassiterite: IMAGES.cassiterite,
  wolframite: IMAGES.wolframite,
  spodumene: IMAGES.spodumene,
  tourmaline: IMAGES.tourmaline,
  'columbite-tantalite': SPECIMENS.coltan,
  'gold': SPECIMENS.gold,
  'beryl': SPECIMENS.beryl,
  'quartz': SPECIMENS.quartz,
  'muscovite': SPECIMENS.muscovite,
  'calcite': SPECIMENS.calcite,
  'kaolinite': SPECIMENS.kaolinite,
};

// Rock slug (from /api/mining/rocks) -> specimen or outcrop photo.
export const ROCK_PHOTOS = {
  pegmatite: IMAGES.pegmatiteOutcrop,
  'granite': SPECIMENS.granite,
  'basalt': SPECIMENS.basalt,
  'scoria': SPECIMENS.scoria,
  'quartzite': SPECIMENS.quartzite,
  'mica-schist': SPECIMENS.micaSchist,
  'phyllite': SPECIMENS.phyllite,
  'limestone': SPECIMENS.limestone,
  'laterite': SPECIMENS.laterite,
};

// Geological region slug (from /api/mining/regions) -> landscape photo.
export const REGION_PHOTOS = {
  'karagwe-ankole-belt': IMAGES.hillsNyamagabe,
  'virunga-volcanic-province': IMAGES.virunga,
  'western-rift': IMAGES.lakeKivu,
};

// Full-screen background of the Tourism intro ("Welcome to Rwanda").
export const INTRO_IMAGE = IMAGES.hillsAerial;

// Photos for three Explore stories (previously hotlinked at a width Wikimedia does not serve).
export const EXPLORE_OVERRIDES = {
  'The Thousand Hills – Ibirunga': commons('1/1c', 'Karisimbi.jpg'),                         // SIBOMANA Constantin, CC BY-SA 4.0
  'Sacred Forests of Gishwati': commons('b/b9', 'Gishwati_Forest.jpg'),                     // Rasse2, CC BY-SA 4.0
  'Battle of Rucuncu': commons('b/b6', 'Volcanoes_National_Park_Rwanda.jpg'),              // Nina R, CC BY 2.0
};

// Card photos for Explore, Home, History, the heritage map and stories, keyed by card title.
// They replace hotlinked Google image-search thumbnails (unknown owner, ~200px wide).
// Each is a Wikimedia Commons photo, downloaded into public/images/commons/.
export const CARD_PHOTOS = {
  "Akagera National Park": commons('c/c3', 'Akagera_National_Park_Rwanda.jpg'),   // Emery045, CC BY-SA 4.0
  "Amahoro National Stadium": commons('3/39', 'Amahoro_stadium_Kigali.jpg'),   // Nibeza, CC0
  "Bisesero Genocide Memorial": commons('3/36', 'Bisesero_Genocide_Memorial_-_Near_Karongi-Kibuye_-_Western_Rwanda.jpg'),   // Adam Jones, Ph.D., CC BY-SA 3.0
  "Butare National Museum of Rwanda": commons('4/47', 'RwandaNationalMuseum.jpg'),   // Amakuru, CC BY-SA 3.0
  "Gishwati-Mukura National Park": commons('b/b9', 'Gishwati_Forest.jpg'),   // Rasse2, CC BY-SA 4.0
  "Sacred Forests of Gishwati": commons('b/b9', 'Gishwati_Forest.jpg'),   // Rasse2, CC BY-SA 4.0
  "Huye Mountain": commons('9/90', 'Huye_kwa_Nyagakecuru.jpg'),   // Nabove, CC BY-SA 4.0
  "Kibeho Shrine": commons('0/0c', 'Kiriziya_ya_Kibeho.jpg'),   // Laeliza23, CC BY-SA 4.0
  "Kigali Genocide Memorial": commons('7/79', 'Kigali_Memorial_Centre_3.jpg'),   // Fanny Schertzer, CC BY-SA 3.0
  "Kigali Genocide Memorial Centre": commons('7/79', 'Kigali_Memorial_Centre_3.jpg'),   // Fanny Schertzer, CC BY-SA 3.0
  "King's Palace Museum (Rukari)": commons('6/6c', 'King%27s_Palace_Museum_2022-1.jpg'),   // Yakov Fedorov, CC BY-SA 4.0
  "The King's Palace": commons('6/6c', 'King%27s_Palace_Museum_2022-1.jpg'),   // Yakov Fedorov, CC BY-SA 4.0
  "The Royal Palace of Nyanza": commons('6/6c', 'King%27s_Palace_Museum_2022-1.jpg'),   // Yakov Fedorov, CC BY-SA 4.0
  "Ingoro y'Ubwami ya Nyanza": commons('6/6c', 'King%27s_Palace_Museum_2022-1.jpg'),   // Yakov Fedorov, CC BY-SA 4.0
  "Lake Kivu": commons('8/8a', 'Lake_Kivu_at_dawn.jpg'),   // Kisambira, CC BY-SA 4.0
  "Lake Muhazi": commons('e/e5', 'Canoe_on_Lake_Muhazi,_Rwanda,_Africa.jpg'),   // Kchorst, CC BY-SA 4.0
  "Mount Karisimbi": commons('1/1c', 'Karisimbi.jpg'),   // SIBOMANA Constantin, CC BY-SA 4.0
  "Murambi Genocide Memorial": commons('a/a0', 'Murambi_Genocide_Memorial_146.jpg'),   // Score Beethoven, CC BY-SA 4.0
  "Nyarugenge Church": commons('6/6b', 'St_michel%27s_cathedral.jpg'),   // Inezac, CC BY-SA 4.0
  "Nyungwe Forest National Park": commons('e/eb', 'Nyungwe_Canopy_Walk.jpg'),   // Alex Niragira, CC BY-SA 4.0
  "The Sacred Forests of Rwanda": commons('8/8d', 'Sunrisenyungwe.jpg'),   // Jonkmania, CC BY-SA 4.0
  "Rugezi Marsh": commons('1/18', 'Rugezi_wetland_%28cropped%29.jpg'),   // Bisoke, CC BY-SA 4.0
  "Rusumo Falls": commons('2/2d', 'Rusumofalls.jpg'),   // Malte Christiansen, CC BY-SA 2.0
  "Rwanda Art Museum": commons('e/e1', 'Outside_Presidential_Palace_Museum_Kigali_Rwanda_29.jpg'),   // Cnyirahabihirwe12345, CC BY-SA 4.0
  "Rwankeri Hill": commons('0/08', 'Kora_village,_Nyabihu_district_in_Rwanda,_2021.jpg'),   // Noemi Ciucci, CC BY-SA 4.0
  "Sainte-Famille Church": commons('a/a0', 'Saint_Famille_Kigali.jpg'),   // EmmysonB, CC0
  "Volcanoes National Park": commons('b/b6', 'Volcanoes_National_Park_Rwanda.jpg'),   // Nina R, CC BY 2.0
  "Battle of Rucuncu": commons('b/b6', 'Volcanoes_National_Park_Rwanda.jpg'),   // Nina R, CC BY 2.0
  "The Thousand Hills – Ibirunga": commons('3/35', 'Mount_Mikeno_%28DR_Congo%29_and_Mount_Karisimbi_%28Rwanda%29,_two_extinct_volcanoes_in_the_Virunga_mountain_range._%2819556231290%29.jpg'),   // MONUSCO Photos, CC BY-SA 2.0
  "Agaseke – Woven Peace Baskets": commons('2/20', 'Agaseke_keza.jpg'),   // Honorine Umutoni, CC BY-SA 4.0
  "Agaseke – Ibiseke by'Amahoro": commons('2/20', 'Agaseke_keza.jpg'),   // Honorine Umutoni, CC BY-SA 4.0
  "Agaseke Weaving Cooperative": commons('3/33', 'Agaseke_kaboshye_ka_kinyarwanda.jpg'),   // Elysee 2006, CC0
  "Inanga – Heart of Rwandan Music": commons('4/48', 'Inanga_23.jpg'),   // TheJackNation, CC BY 4.0
  "Inanga – The Soul of Rwandan Music": commons('4/48', 'Inanga_23.jpg'),   // TheJackNation, CC BY 4.0
  "Inanga – Umutima w'Umuziki Nyarwanda": commons('4/48', 'Inanga_23.jpg'),   // TheJackNation, CC BY 4.0
  "Inanga – Ikinanga cy'u Rwanda": commons('5/5e', 'Mugitaramo_Nyarwanda_bifashishaga_inanga.jpg'),   // Umurerwajanne, CC BY-SA 4.0
  "Inanga – The Rwandan Trough Zither": commons('5/5e', 'Mugitaramo_Nyarwanda_bifashishaga_inanga.jpg'),   // Umurerwajanne, CC BY-SA 4.0
  "Ingoma – Sacred Royal Drums": commons('f/fe', 'Ballet_national_du_Rwanda-Tambours_%282%29.jpg'),   // Ji-Elle, CC BY-SA 3.0
  "Ingoma – Ingoma Zera z'Ubwami": commons('f/fe', 'Ballet_national_du_Rwanda-Tambours_%282%29.jpg'),   // Ji-Elle, CC BY-SA 3.0
  "Intore Warriors – The Dance of Courage": commons('d/db', 'Rwandan_men_performing_traditional_dance_called_%27GUHAMIRIZA%27.jpg'),   // Isma250, CC BY-SA 4.0
  "Intore – Umubyino w'Ubutwari": commons('d/db', 'Rwandan_men_performing_traditional_dance_called_%27GUHAMIRIZA%27.jpg'),   // Isma250, CC BY-SA 4.0
  "Intore Dance Academy": commons('b/ba', 'Intore_dancer_during_the_graduation_festivities_at_Kicukiro_stadium_in_Rwanda.jpg'),   // Shabanmasengesho, CC BY-SA 4.0
  "Imigani – Fireside Tales": commons('5/57', 'Gucuranga_inanga_2.jpg'),   // Jacques NIYIGENA, CC BY-SA 4.0
  "Imigani – Stories by the Fire": commons('5/57', 'Gucuranga_inanga_2.jpg'),   // Jacques NIYIGENA, CC BY-SA 4.0
  "Imigani – Inkuru zivugwa ku Muriro": commons('5/57', 'Gucuranga_inanga_2.jpg'),   // Jacques NIYIGENA, CC BY-SA 4.0
  "Imigani – Inkuru zo ku Muriro": commons('5/57', 'Gucuranga_inanga_2.jpg'),   // Jacques NIYIGENA, CC BY-SA 4.0
  "Ibyivugo – Heroic Praise Poetry": commons('d/dc', 'Intore_Performance.jpg'),   // Rogerirakoze, CC BY-SA 4.0
  "Ibyivugo – Ibisigo by'Ubutwari": commons('d/dc', 'Intore_Performance.jpg'),   // Rogerirakoze, CC BY-SA 4.0
  "Umuvugo – Praise Songs": commons('f/f7', 'Rwandan_culture_troupe_singers.jpg'),   // Nibeza, CC0
  "Umuvugo – Songs of Praise": commons('f/f7', 'Rwandan_culture_troupe_singers.jpg'),   // Nibeza, CC0
  "Umuvugo – Indirimbo z'Ishimwe": commons('f/f7', 'Rwandan_culture_troupe_singers.jpg'),   // Nibeza, CC0
  "Ingabo – The Royal Guard": commons('f/fe', 'Intore_mu_Rwanda.jpg'),   // IGANZE, CC0
  "Ingabo – Abarinzi b'Ubwami": commons('f/fe', 'Intore_mu_Rwanda.jpg'),   // IGANZE, CC0
  "Kigeli IV Rwabugiri – The Warrior King": commons('9/9e', 'Diadem_belonging_to_Mwami_Kigeri_IV_Rwabugiri_%28reigned_1850-1896%29,_colobus_monkey_fur_with_European_fabrics_and_beads_-_Rwanda_-_Royal_Museum_for_Central_Africa_-_DSC06595.JPG'),   // Daderot, CC0
  "Kigeli IV Rwabugiri – Umwami w'Intwari": commons('9/9e', 'Diadem_belonging_to_Mwami_Kigeri_IV_Rwabugiri_%28reigned_1850-1896%29,_colobus_monkey_fur_with_European_fabrics_and_beads_-_Rwanda_-_Royal_Museum_for_Central_Africa_-_DSC06595.JPG'),   // Daderot, CC0
  "Ubwiru – Royal Court Rituals": commons('9/9d', 'King%27s_Palace_Museum_2022-3.jpg'),   // Yakov Fedorov, CC BY-SA 4.0
  "Ubwiru – Imihango y'Urukiko rw'Ubwami": commons('9/9d', 'King%27s_Palace_Museum_2022-3.jpg'),   // Yakov Fedorov, CC BY-SA 4.0
  "Ubudehe – Community Self-Help": commons('f/f9', 'Umuganda.jpg'),   // Masako Kato, CC BY-SA 4.0
  "Ubudehe – Ubufatanye bw'Abaturage": commons('f/f9', 'Umuganda.jpg'),   // Masako Kato, CC BY-SA 4.0
  "Inzira z'Ubwenge – Riddles & Wisdom": commons('9/98', 'Itorero.jpg'),   // Germain92, CC BY-SA 4.0
  "Inzira z'Ubwenge – Ibisakuzo n'Ubuhanga": commons('9/98', 'Itorero.jpg'),   // Germain92, CC BY-SA 4.0
  "Paths of Wisdom – Riddles & Knowledge": commons('9/98', 'Itorero.jpg'),   // Germain92, CC BY-SA 4.0
};

// Author and licence of every card photo above (listed on the Photo credits page).
export const CARD_PHOTO_CREDITS = [
  { src: commons('c/c3', 'Akagera_National_Park_Rwanda.jpg'), alt: "Akagera National Park Rwanda", credit: "Emery045", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Akagera_National_Park_Rwanda.jpg" },
  { src: commons('3/39', 'Amahoro_stadium_Kigali.jpg'), alt: "Amahoro stadium Kigali", credit: "Nibeza", license: 'CC0', page: "https://commons.wikimedia.org/wiki/File:Amahoro_stadium_Kigali.jpg" },
  { src: commons('3/36', 'Bisesero_Genocide_Memorial_-_Near_Karongi-Kibuye_-_Western_Rwanda.jpg'), alt: "Bisesero Genocide Memorial - Near Karongi-Kibuye - Western Rwanda", credit: "Adam Jones, Ph.D.", license: 'CC BY-SA 3.0', page: "https://commons.wikimedia.org/wiki/File:Bisesero_Genocide_Memorial_-_Near_Karongi-Kibuye_-_Western_Rwanda.jpg" },
  { src: commons('4/47', 'RwandaNationalMuseum.jpg'), alt: "RwandaNationalMuseum", credit: "Amakuru", license: 'CC BY-SA 3.0', page: "https://commons.wikimedia.org/wiki/File:RwandaNationalMuseum.jpg" },
  { src: commons('b/b9', 'Gishwati_Forest.jpg'), alt: "Gishwati Forest", credit: "Rasse2", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Gishwati_Forest.jpg" },
  { src: commons('9/90', 'Huye_kwa_Nyagakecuru.jpg'), alt: "Huye kwa Nyagakecuru", credit: "Nabove", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Huye_kwa_Nyagakecuru.jpg" },
  { src: commons('0/0c', 'Kiriziya_ya_Kibeho.jpg'), alt: "Kiriziya ya Kibeho", credit: "Laeliza23", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Kiriziya_ya_Kibeho.jpg" },
  { src: commons('7/79', 'Kigali_Memorial_Centre_3.jpg'), alt: "Kigali Memorial Centre 3", credit: "Fanny Schertzer", license: 'CC BY-SA 3.0', page: "https://commons.wikimedia.org/wiki/File:Kigali_Memorial_Centre_3.jpg" },
  { src: commons('6/6c', 'King%27s_Palace_Museum_2022-1.jpg'), alt: "King's Palace Museum 2022-1", credit: "Yakov Fedorov", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:King's_Palace_Museum_2022-1.jpg" },
  { src: commons('8/8a', 'Lake_Kivu_at_dawn.jpg'), alt: "Lake Kivu at dawn", credit: "Kisambira", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Lake_Kivu_at_dawn.jpg" },
  { src: commons('e/e5', 'Canoe_on_Lake_Muhazi,_Rwanda,_Africa.jpg'), alt: "Canoe on Lake Muhazi, Rwanda, Africa", credit: "Kchorst", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Canoe_on_Lake_Muhazi,_Rwanda,_Africa.jpg" },
  { src: commons('1/1c', 'Karisimbi.jpg'), alt: "Karisimbi", credit: "SIBOMANA Constantin", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Karisimbi.jpg" },
  { src: commons('a/a0', 'Murambi_Genocide_Memorial_146.jpg'), alt: "Murambi Genocide Memorial 146", credit: "Score Beethoven", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Murambi_Genocide_Memorial_146.jpg" },
  { src: commons('6/6b', 'St_michel%27s_cathedral.jpg'), alt: "St michel's cathedral", credit: "Inezac", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:St_michel's_cathedral.jpg" },
  { src: commons('e/eb', 'Nyungwe_Canopy_Walk.jpg'), alt: "Nyungwe Canopy Walk", credit: "Alex Niragira", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Nyungwe_Canopy_Walk.jpg" },
  { src: commons('8/8d', 'Sunrisenyungwe.jpg'), alt: "Sunrisenyungwe", credit: "Jonkmania", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Sunrisenyungwe.jpg" },
  { src: commons('1/18', 'Rugezi_wetland_%28cropped%29.jpg'), alt: "Rugezi wetland (cropped)", credit: "Bisoke", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Rugezi_wetland_(cropped).jpg" },
  { src: commons('2/2d', 'Rusumofalls.jpg'), alt: "Rusumofalls", credit: "Malte Christiansen", license: 'CC BY-SA 2.0', page: "https://commons.wikimedia.org/wiki/File:Rusumofalls.jpg" },
  { src: commons('e/e1', 'Outside_Presidential_Palace_Museum_Kigali_Rwanda_29.jpg'), alt: "Outside Presidential Palace Museum Kigali Rwanda 29", credit: "Cnyirahabihirwe12345", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Outside_Presidential_Palace_Museum_Kigali_Rwanda_29.jpg" },
  { src: commons('0/08', 'Kora_village,_Nyabihu_district_in_Rwanda,_2021.jpg'), alt: "Kora village, Nyabihu district in Rwanda, 2021", credit: "Noemi Ciucci", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Kora_village,_Nyabihu_district_in_Rwanda,_2021.jpg" },
  { src: commons('a/a0', 'Saint_Famille_Kigali.jpg'), alt: "Saint Famille Kigali", credit: "EmmysonB", license: 'CC0', page: "https://commons.wikimedia.org/wiki/File:Saint_Famille_Kigali.jpg" },
  { src: commons('b/b6', 'Volcanoes_National_Park_Rwanda.jpg'), alt: "Volcanoes National Park Rwanda", credit: "Nina R", license: 'CC BY 2.0', page: "https://commons.wikimedia.org/wiki/File:Volcanoes_National_Park_Rwanda.jpg" },
  { src: commons('3/35', 'Mount_Mikeno_%28DR_Congo%29_and_Mount_Karisimbi_%28Rwanda%29,_two_extinct_volcanoes_in_the_Virunga_mountain_range._%2819556231290%29.jpg'), alt: "Mount Mikeno (DR Congo) and Mount Karisimbi (Rwanda), two extinct volcanoes in the Virunga mountain range. (19556231290)", credit: "MONUSCO Photos", license: 'CC BY-SA 2.0', page: "https://commons.wikimedia.org/wiki/File:Mount_Mikeno_(DR_Congo)_and_Mount_Karisimbi_(Rwanda),_two_extinct_volcanoes_in_the_Virunga_mountain_range._(19556231290).jpg" },
  { src: commons('2/20', 'Agaseke_keza.jpg'), alt: "Agaseke keza", credit: "Honorine Umutoni", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Agaseke_keza.jpg" },
  { src: commons('3/33', 'Agaseke_kaboshye_ka_kinyarwanda.jpg'), alt: "Agaseke kaboshye ka kinyarwanda", credit: "Elysee 2006", license: 'CC0', page: "https://commons.wikimedia.org/wiki/File:Agaseke_kaboshye_ka_kinyarwanda.jpg" },
  { src: commons('4/48', 'Inanga_23.jpg'), alt: "Inanga 23", credit: "TheJackNation", license: 'CC BY 4.0', page: "https://commons.wikimedia.org/wiki/File:Inanga_23.jpg" },
  { src: commons('5/5e', 'Mugitaramo_Nyarwanda_bifashishaga_inanga.jpg'), alt: "Mugitaramo Nyarwanda bifashishaga inanga", credit: "Umurerwajanne", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Mugitaramo_Nyarwanda_bifashishaga_inanga.jpg" },
  { src: commons('f/fe', 'Ballet_national_du_Rwanda-Tambours_%282%29.jpg'), alt: "Ballet national du Rwanda-Tambours (2)", credit: "Ji-Elle", license: 'CC BY-SA 3.0', page: "https://commons.wikimedia.org/wiki/File:Ballet_national_du_Rwanda-Tambours_(2).jpg" },
  { src: commons('d/db', 'Rwandan_men_performing_traditional_dance_called_%27GUHAMIRIZA%27.jpg'), alt: "Rwandan men performing traditional dance called 'GUHAMIRIZA'", credit: "Isma250", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Rwandan_men_performing_traditional_dance_called_'GUHAMIRIZA'.jpg" },
  { src: commons('b/ba', 'Intore_dancer_during_the_graduation_festivities_at_Kicukiro_stadium_in_Rwanda.jpg'), alt: "Intore dancer during the graduation festivities at Kicukiro stadium in Rwanda", credit: "Shabanmasengesho", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Intore_dancer_during_the_graduation_festivities_at_Kicukiro_stadium_in_Rwanda.jpg" },
  { src: commons('5/57', 'Gucuranga_inanga_2.jpg'), alt: "Gucuranga inanga 2", credit: "Jacques NIYIGENA", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Gucuranga_inanga_2.jpg" },
  { src: commons('d/dc', 'Intore_Performance.jpg'), alt: "Intore Performance", credit: "Rogerirakoze", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Intore_Performance.jpg" },
  { src: commons('f/f7', 'Rwandan_culture_troupe_singers.jpg'), alt: "Rwandan culture troupe singers", credit: "Nibeza", license: 'CC0', page: "https://commons.wikimedia.org/wiki/File:Rwandan_culture_troupe_singers.jpg" },
  { src: commons('f/fe', 'Intore_mu_Rwanda.jpg'), alt: "Intore mu Rwanda", credit: "IGANZE", license: 'CC0', page: "https://commons.wikimedia.org/wiki/File:Intore_mu_Rwanda.jpg" },
  { src: commons('9/9e', 'Diadem_belonging_to_Mwami_Kigeri_IV_Rwabugiri_%28reigned_1850-1896%29,_colobus_monkey_fur_with_European_fabrics_and_beads_-_Rwanda_-_Royal_Museum_for_Central_Africa_-_DSC06595.JPG'), alt: "Diadem belonging to Mwami Kigeri IV Rwabugiri (reigned 1850-1896), colobus monkey fur with European fabrics and beads - Rwanda - Royal Museum for Central Africa - DSC06595", credit: "Daderot", license: 'CC0', page: "https://commons.wikimedia.org/wiki/File:Diadem_belonging_to_Mwami_Kigeri_IV_Rwabugiri_(reigned_1850-1896),_colobus_monkey_fur_with_European_fabrics_and_beads_-_Rwanda_-_Royal_Museum_for_Central_Africa_-_DSC06595.JPG" },
  { src: commons('9/9d', 'King%27s_Palace_Museum_2022-3.jpg'), alt: "King's Palace Museum 2022-3", credit: "Yakov Fedorov", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:King's_Palace_Museum_2022-3.jpg" },
  { src: commons('f/f9', 'Umuganda.jpg'), alt: "Umuganda", credit: "Masako Kato", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Umuganda.jpg" },
  { src: commons('9/98', 'Itorero.jpg'), alt: "Itorero", credit: "Germain92", license: 'CC BY-SA 4.0', page: "https://commons.wikimedia.org/wiki/File:Itorero.jpg" },
];

// Photos for the Mining quests (other quest photos come from IMAGES and SPECIMENS).
export const QUEST_IMAGES = {
  blacksmith: {
    src: commons('7/77', 'A_Blacksmith_in_Rwanda.jpg'),
    alt: 'A blacksmith in Rwanda shaping hot metal by hand',
    credit: 'Germain92', license: 'CC0',
    page: 'https://commons.wikimedia.org/wiki/File:A_Blacksmith_in_Rwanda.jpg',
  },
};
