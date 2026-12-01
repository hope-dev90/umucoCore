// Translations for the Collections objects (data/artifacts.json) and the
// museum gallery categories (data/museumGallery.json). Object names stay in
// Kinyarwanda in every language; categories and descriptions are translated.
//
// Descriptions were checked against the Kinyarwanda names and corrected where
// the earlier English was wrong (uruho, intorezo, umwuko, umuvure, urunigi,
// imbehe, inkongoro). Items marked `review: true` still need a heritage
// specialist to confirm. fr/rw are drafts for review.

export const CATEGORY_TEXT = {
  'Vessels & Pottery': { en: 'Vessels & pottery', fr: 'Récipients et poterie', rw: 'Ibikoresho byo kubikamo n’ububumbyi' },
  'Agricultural Tools': { en: 'Farming tools', fr: 'Outils agricoles', rw: 'Ibikoresho by’ubuhinzi' },
  'Music & Oral Tradition': { en: 'Music & oral tradition', fr: 'Musique et tradition orale', rw: 'Umuziki n’ubuvanganzo' },
  'Weapons & Hunting': { en: 'Weapons & hunting', fr: 'Armes et chasse', rw: 'Intwaro n’ubuhigi' },
  'Tools & Craft': { en: 'Tools & craft', fr: 'Outils et artisanat', rw: 'Ibikoresho n’ubukorikori' },
  'Weaving & Basketry': { en: 'Weaving & basketry', fr: 'Tissage et vannerie', rw: 'Ububoshyi' },
  'Traditional Attire': { en: 'Traditional dress', fr: 'Tenue traditionnelle', rw: 'Imyambarire gakondo' },
  'Jewellery & Adornment': { en: 'Jewellery & adornment', fr: 'Bijoux et parure', rw: 'Imirimbo' },
  'Kitchen & Brewing': { en: 'Kitchen & brewing', fr: 'Cuisine et brassage', rw: 'Igikoni n’inzoga' },
};

export const ARTIFACT_TEXT = {
  ikibindi: {
    en: 'Clay pot used to carry and store water or banana beer.',
    fr: 'Pot en terre cuite servant à porter et conserver l’eau ou la bière de banane.',
    rw: 'Ikibindi cy’ibumba gikoreshwa mu kuvoma no kubika amazi cyangwa inzoga y’urwagwa.',
  },
  isuka: {
    en: 'Traditional hoe used to cultivate the land.',
    fr: 'Houe traditionnelle utilisée pour cultiver la terre.',
    rw: 'Isuka gakondo ikoreshwa mu guhinga.',
  },
  inkongoro: {
    en: 'Wooden vessel used for milking and drinking milk.',
    fr: 'Récipient en bois utilisé pour traire et boire le lait.',
    rw: 'Igikoresho cy’igiti gikoreshwa mu gukama no kunywa amata.',
  },
  'inanga-tool': {
    en: 'Zither with a trough-shaped body, played to accompany poetry and storytelling.',
    fr: 'Cithare en forme d’auge, jouée pour accompagner la poésie et les récits.',
    rw: 'Inanga ivugirizwa ibisigo n’inkuru.',
  },
  icyansi: {
    en: 'Carved wooden pot for keeping milk, often with a woven lid.',
    fr: 'Pot en bois sculpté pour conserver le lait, souvent avec un couvercle tressé.',
    rw: 'Icyansi cy’igiti kibikwamo amata, akenshi gifite umupfundikizo uboshye.',
  },
  icumu: {
    en: 'Traditional spear.',
    fr: 'Lance traditionnelle.',
    rw: 'Icumu gakondo.',
  },
  umuheto: {
    en: 'Traditional bow.',
    fr: 'Arc traditionnel.',
    rw: 'Umuheto gakondo.',
  },
  urwabya: {
    en: 'Gourd vessel used for drinks.',
    fr: 'Récipient en calebasse pour les boissons.',
    rw: 'Urwabya rukoreshwa mu kunywa.',
    review: true,
  },
  uruho: {
    en: 'Gourd cup used for drinking banana or sorghum beer.',
    fr: 'Coupe en calebasse pour boire la bière de banane ou de sorgho.',
    rw: 'Uruho runyweshwa inzoga y’urwagwa cyangwa amarwa.',
  },
  urusyo: {
    en: 'Grinding stone used to grind grain into flour.',
    fr: 'Meule servant à moudre le grain en farine.',
    rw: 'Urusyo rusyerwaho ibinyampeke ngo bivemo ifu.',
  },
  ingasire: {
    en: 'Small hand stone used with the grinding stone (urusyo).',
    fr: 'Petite pierre tenue à la main, utilisée avec la meule (urusyo).',
    rw: 'Ingasire ikoreshwa hamwe n’urusyo mu gusya.',
    review: true,
  },
  intorezo: {
    en: 'Axe used to cut and shape wood.',
    fr: 'Hache servant à couper et façonner le bois.',
    rw: 'Intorezo ikoreshwa mu gutema no kubaza ibiti.',
  },
  'agaseke-tool': {
    en: 'Coiled lidded basket, long given as a gift of friendship and at weddings.',
    fr: 'Panier tressé à couvercle, offert depuis longtemps en signe d’amitié et lors des mariages.',
    rw: 'Agaseke gapfundikiye, kuva kera gatangwa nk’impano y’ubucuti no mu bukwe.',
  },
  ikibo: {
    en: 'Large woven basket used to store or carry goods.',
    fr: 'Grand panier tressé pour stocker ou transporter des biens.',
    rw: 'Ikibo kinini kiboshye gikoreshwa mu kubika no gutwara ibintu.',
  },
  umwuko: {
    en: 'Wooden stick used to stir ubugari and porridge while cooking.',
    fr: 'Spatule en bois pour remuer l’ubugari et la bouillie pendant la cuisson.',
    rw: 'Umwuko w’igiti ukoreshwa mu kugaragura ubugari n’igikoma.',
  },
  akamamiyo: {
    en: 'Small traditional vessel.',
    fr: 'Petit récipient traditionnel.',
    rw: 'Akamamiyo ni igikoresho gito gakondo.',
    review: true,
  },
  umuvure: {
    en: 'Wooden trough where ripe bananas are pressed to make banana beer.',
    fr: 'Auge en bois où l’on presse les bananes mûres pour faire la bière de banane.',
    rw: 'Umuvure w’igiti wengerwamo imineke ngo havemo urwagwa.',
  },
  inkanda: {
    en: 'Hide garment worn as traditional clothing.',
    fr: 'Vêtement en peau porté traditionnellement.',
    rw: 'Inkanda y’uruhu yambarwaga kera.',
  },
  urunigi: {
    en: 'Necklace worn as adornment.',
    fr: 'Collier porté comme parure.',
    rw: 'Urunigi rwambarwa nk’umurimbo.',
  },
  imbehe: {
    en: 'Wooden dish used to serve food.',
    fr: 'Plat en bois pour servir la nourriture.',
    rw: 'Imbehe y’igiti igaburirwamo ibiryo.',
  },
};

// Corrected categories where the old one did not fit the object.
export const CATEGORY_FIX = {
  umwuko: 'Kitchen & Brewing',
  umuvure: 'Kitchen & Brewing',
  urunigi: 'Jewellery & Adornment',
  imbehe: 'Vessels & Pottery',
  intorezo: 'Tools & Craft',
  ingasire: 'Tools & Craft',
};

export const categoryText = (cat, language) => CATEGORY_TEXT[cat]?.[language] || CATEGORY_TEXT[cat]?.en || cat;
export const artifactText = (id, language, fallback) => ARTIFACT_TEXT[id]?.[language] || ARTIFACT_TEXT[id]?.en || fallback;
