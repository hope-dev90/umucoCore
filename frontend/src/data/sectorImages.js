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
export const MINERAL_PHOTOS = {
  cassiterite: IMAGES.cassiterite,
  wolframite: IMAGES.wolframite,
  spodumene: IMAGES.spodumene,
  tourmaline: IMAGES.tourmaline,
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
