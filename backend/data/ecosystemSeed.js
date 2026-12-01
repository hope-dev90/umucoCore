// Starter content for the unified ecosystem: plans, access rules, tourism
// destinations, 3D scene texts and educational challenges.
//
// Everything is inserted once (ON CONFLICT DO NOTHING), so admin edits are
// never overwritten. All educational content starts as `under_review`: a
// heritage or geology editor must check it, add citations and verify it.

const HERITAGE_ACADEMY = { title: "Rwanda Cultural Heritage Academy", url: "https://www.rwandaheritage.gov.rw", note: "Verify details against the Academy's published material." };
const RMB = { title: "Rwanda Mines, Petroleum and Gas Board", url: "https://www.rmb.gov.rw" };

// ── Plans ───────────────────────────────────────────────────────────────────
// Prices are NULL on purpose: nothing is invented. The admin sets them in
// Admin → Pricing & access when they are approved.
export const PLANS = [
  {
    code: "free",
    name: "Free",
    description: "Everything you need to start discovering Rwanda's culture, geology and places.",
    price_amount: 0,
    currency: "RWF",
    billing_interval: null,
    duration_days: null,
    features: [
      "One account for Education, Mining and Tourism",
      "Education dashboard and selected cultural resources",
      "Mining catalogue of minerals, rocks and mining districts",
      "Tourism dashboard and destination guides",
      "Two 3D experiences: Kandt House and the Cultural Heritage Village",
      "Introductory educational challenges",
    ],
    renewal_terms: "Free access does not expire.",
    cancellation_terms: "You can delete your account at any time from Settings.",
    payment_note: null,
    is_published: true,
    sort_order: 1,
  },
  {
    code: "premium",
    name: "Premium",
    description: "Extended 3D exploration, advanced learning and exclusive digital exhibitions.",
    price_amount: null,
    currency: "RWF",
    billing_interval: "month",
    duration_days: 30,
    features: [
      "Everything in Free",
      "Rwanda Geological & Mining Explorer (3D)",
      "Advanced challenges and learning pathways",
      "Expanded geological visualisations",
      "Premium tourism experiences and future 3D destinations",
      "Exclusive digital exhibitions",
    ],
    renewal_terms: "To be confirmed before paid subscriptions open.",
    cancellation_terms: "To be confirmed before paid subscriptions open.",
    payment_note: "Online payment is not available yet. Contact the UmucoCore team to request premium access.",
    is_published: true,
    sort_order: 2,
  },
];

// ── Access rules ────────────────────────────────────────────────────────────
// resource_key → required tier ('free' | 'premium' | 'staff').
// Everything is free for now (plans come later); change it in Admin → Pricing & access.
export const ACCESS_RULES = [
  { resource_key: "tourism.scene.kandt-house", required_tier: "free", label: "3D: Kandt House" },
  { resource_key: "tourism.scene.heritage-village", required_tier: "free", label: "3D: Cultural Heritage Village" },
  { resource_key: "tourism.scene.geological-explorer", required_tier: "free", label: "3D: Geological & Mining Explorer" },
  { resource_key: "challenges.premium", required_tier: "free", label: "Advanced challenges" },
];

// ── Tourism destinations ────────────────────────────────────────────────────
export const DESTINATIONS = [
  {
    slug: "kandt-house",
    name: "Kandt House Museum",
    category: "historical",
    region: "Kigali",
    summary: "The early-1900s residence of Richard Kandt, today a museum of natural history.",
    body: "Built for the German physician and explorer Richard Kandt after he settled here in 1907, the house is one of the oldest buildings in Kigali. It now hosts exhibitions on Rwanda's geology, plants and animals. Explore our 3D reconstruction, then visit the real museum.",
    image_url: null,
    scene_slug: "kandt-house",
    sort_order: 1,
    sources: [HERITAGE_ACADEMY],
  },
  {
    slug: "kings-palace-nyanza",
    name: "King's Palace Museum, Nyanza",
    category: "heritage",
    region: "Southern Province",
    summary: "A reconstruction of a traditional royal residence and the 1930s palace of King Mutara III Rudahigwa.",
    body: "At Rukari in Nyanza, visitors can see a reconstructed thatched royal residence built with traditional techniques, the later colonial-style palace, and the long-horned Inyambo cattle.",
    image_url: "/images/destinations/nyanza.jpg",
    scene_slug: "heritage-village",
    sort_order: 2,
    sources: [HERITAGE_ACADEMY],
  },
  {
    slug: "ethnographic-museum-huye",
    name: "Ethnographic Museum, Huye",
    category: "heritage",
    region: "Southern Province",
    summary: "Rwanda's largest collection of traditional objects, tools and crafts.",
    body: "Galleries cover farming, hunting, weaving, pottery, traditional architecture, music and dance, giving context to the objects you meet in the Cultural Heritage Village.",
    image_url: null,
    scene_slug: null,
    sort_order: 3,
    sources: [HERITAGE_ACADEMY],
  },
  {
    slug: "volcanoes-national-park",
    name: "Volcanoes National Park",
    category: "nature",
    region: "Northern Province",
    summary: "The Rwandan side of the Virunga volcanoes, home to mountain gorillas.",
    body: "Five of the eight Virunga volcanoes rise here. Their basaltic lava flows shaped the fertile soils of north-western Rwanda — explore how in the Geological Explorer.",
    image_url: null,
    scene_slug: "geological-explorer",
    sort_order: 4,
    sources: [{ title: "Rwanda Development Board — Visit Rwanda", url: "https://www.visitrwanda.com" }],
  },
  {
    slug: "nyungwe-national-park",
    name: "Nyungwe National Park",
    category: "nature",
    region: "Western & Southern Provinces",
    summary: "One of Africa's oldest montane rainforests, with a canopy walkway and primates.",
    body: "Nyungwe protects a large montane forest that feeds rivers in both the Nile and Congo basins.",
    image_url: null,
    scene_slug: null,
    sort_order: 5,
    sources: [{ title: "Rwanda Development Board — Visit Rwanda", url: "https://www.visitrwanda.com" }],
  },
  {
    slug: "akagera-national-park",
    name: "Akagera National Park",
    category: "nature",
    region: "Eastern Province",
    summary: "Savannah, lakes and wetlands along Rwanda's eastern border.",
    body: "Akagera's open plains and lakes are home to large mammals and many bird species.",
    image_url: null,
    scene_slug: null,
    sort_order: 6,
    sources: [{ title: "Rwanda Development Board — Visit Rwanda", url: "https://www.visitrwanda.com" }],
  },
  {
    slug: "lake-kivu",
    name: "Lake Kivu",
    category: "nature",
    region: "Western Province",
    summary: "A deep lake in the Western Rift Valley, bordered by Rubavu, Karongi and Rusizi.",
    body: "Lake Kivu sits in the Albertine branch of the East African Rift — the same tectonic setting explained in the Mining experience.",
    image_url: null,
    scene_slug: null,
    sort_order: 7,
    sources: [RMB],
  },
];

// ── 3D scene content (hotspot texts) ────────────────────────────────────────
// hotspot_key matches node names in the scene. `is_illustrative` marks
// reconstructed or illustrative elements; the UI labels them clearly.
export const SCENE_CONTENT = [
  // Kandt House — node names come from the Blender build (rooms, exhibits).
  { scene_slug: "kandt-house", hotspot_key: "building", title: "Kandt House", kind: "overview", is_illustrative: true, sort_order: 0,
    body: "Richard Kandt (1867–1918), a German physician and explorer, settled on this hill in 1907; his residence is often described as the beginning of Kigali as an administrative centre. The building is now the Kandt House Museum of Natural History. This 3D model is a reconstruction based on photographs: proportions and room layout are approximations." },
  { scene_slug: "kandt-house", hotspot_key: "room_01_entrance_hall", title: "Entrance hall", kind: "room", is_illustrative: true, sort_order: 1,
    body: "The visit begins here. In this reconstruction the hall introduces the house and the museum's themes: the land, its plants and its animals." },
  { scene_slug: "kandt-house", hotspot_key: "room_02_geology", title: "Geology room", kind: "room", is_illustrative: true, sort_order: 2,
    body: "Rocks and minerals tell the story of how Rwanda's hills formed. Rwanda is known for tin (cassiterite), tantalum (coltan) and tungsten (wolframite) minerals — you can study them in the Mining experience." },
  { scene_slug: "kandt-house", hotspot_key: "room_03_flora", title: "Plants of Rwanda", kind: "room", is_illustrative: true, sort_order: 3,
    body: "From montane rainforest to savannah, Rwanda's altitude range supports a wide variety of plants. The displays in this model are placeholders for the museum's real exhibits." },
  { scene_slug: "kandt-house", hotspot_key: "room_04_fauna", title: "Animals of Rwanda", kind: "room", is_illustrative: true, sort_order: 4,
    body: "Rwanda's national parks protect primates, large mammals, reptiles and hundreds of bird species. The displays in this model are placeholders." },
  { scene_slug: "kandt-house", hotspot_key: "room_05_ecosystems", title: "Ecosystems", kind: "room", is_illustrative: true, sort_order: 5,
    body: "Wetlands, forests and grasslands are connected: this room shows how water, soil and living things depend on each other." },
  { scene_slug: "kandt-house", hotspot_key: "room_06_kandt_history", title: "Richard Kandt and early Kigali", kind: "room", is_illustrative: true, sort_order: 6,
    body: "Before settling in Kigali, Kandt travelled through the region looking for the most distant source of the Nile, an expedition he described in his book Caput Nili (1904)." },
  { scene_slug: "kandt-house", hotspot_key: "verandah", title: "The verandah", kind: "feature", is_illustrative: true, sort_order: 7,
    body: "The covered verandah shades the walls and windows from the sun and keeps rain away from the entrances — a common feature of houses built in this period in the region." },
  { scene_slug: "kandt-house", hotspot_key: "garden", title: "The garden", kind: "feature", is_illustrative: true, sort_order: 8,
    body: "The house sits on a hill with views over Kigali. The planting in this model is illustrative." },

  // King's Palace, Nyanza — the reconstructed royal hut and its court (slug kept as heritage-village).
  { scene_slug: "heritage-village", hotspot_key: "village", title: "About the King's Palace", kind: "overview", is_illustrative: true, sort_order: 0,
    body: "This 3D scene is based on photographs of the reconstructed royal residence at the King's Palace Museum, Rukari, in Nyanza. The shape of the royal hut, its doorway, threshold and the reed fence follow the photos; sizes are estimated, and the positions of the smaller huts, the granary and the objects are illustrative." },
  { scene_slug: "heritage-village", hotspot_key: "inzu", title: "The royal hut", kind: "structure", is_illustrative: true, sort_order: 1,
    body: "The royal hut is a traditional Rwandan house on a royal scale: a frame of wooden poles bent into a dome and covered in thick grass thatch, laid in layers. You enter through a tall arched doorway under a thatched hood. Inside, slender poles hold up the roof and woven reed screens divide the space." },
  { scene_slug: "heritage-village", hotspot_key: "urugo", title: "Urugo — the enclosure", kind: "structure", is_illustrative: true, sort_order: 2,
    body: "The royal hut stands inside a tall fence of woven reeds. A homestead (urugo) was enclosed by a fence or hedge that protected the household and its cattle, and the word urugo also means the household itself." },
  { scene_slug: "heritage-village", hotspot_key: "ikigega", title: "Ikigega — the granary", kind: "structure", is_illustrative: true, sort_order: 3,
    body: "Harvests such as sorghum and beans were stored in raised granaries woven from plant materials, keeping food dry and away from animals." },
  { scene_slug: "heritage-village", hotspot_key: "gathering", title: "The court", kind: "structure", is_illustrative: true, sort_order: 4,
    body: "The open ground in front of the houses hosted meetings, conversation, storytelling, music and dance. Many of the objects around you were part of these moments." },
  { scene_slug: "heritage-village", hotspot_key: "agaseke", title: "Agaseke", kind: "object", is_illustrative: false, sort_order: 5,
    body: "A finely woven basket with a pointed lid, made from sisal, papyrus or sweetgrass. Agaseke are traditionally given as gifts at weddings and other important moments." },
  { scene_slug: "heritage-village", hotspot_key: "ingoma", title: "Ingoma — drums", kind: "object", is_illustrative: false, sort_order: 6,
    body: "Drums accompanied ceremonies and dance. In the Rwandan kingdom the word ingoma meant both the drum and the kingdom or reign itself; royal drums were symbols of power." },
  { scene_slug: "heritage-village", hotspot_key: "inanga", title: "Inanga", kind: "object", is_illustrative: false, sort_order: 7,
    body: "A trough zither: strings stretched over a carved wooden bowl. Singers accompany themselves on the inanga to tell stories, histories and poems." },
  { scene_slug: "heritage-village", hotspot_key: "imigongo", title: "Imigongo", kind: "object", is_illustrative: false, sort_order: 8,
    body: "Geometric relief panels made from cow dung shaped by hand, then painted in black, white and red. The art form is associated with eastern Rwanda." },
  { scene_slug: "heritage-village", hotspot_key: "igisoro", title: "Igisoro", kind: "object", is_illustrative: false, sort_order: 9,
    body: "A strategy game of the mancala family, played on a board of four rows of eight pits with seeds or small stones." },

  // Geological & Mining Explorer — schematic, not to scale.
  { scene_slug: "geological-explorer", hotspot_key: "overview", title: "About this cross-section", kind: "overview", is_illustrative: true, sort_order: 0,
    body: "A schematic block of Rwandan geology. Layers, thicknesses and positions are simplified for learning and are not to scale. Specimen data comes from the Mining catalogue." },
  { scene_slug: "geological-explorer", hotspot_key: "layer-soil", title: "Laterite soil", kind: "layer", is_illustrative: true, sort_order: 1,
    body: "Warm, wet weather breaks rocks down into red, iron-rich laterite soils that cover much of Rwanda's hills." },
  { scene_slug: "geological-explorer", hotspot_key: "layer-metasediments", title: "Metasedimentary rocks", kind: "layer", is_illustrative: true, sort_order: 2,
    body: "Most of Rwanda is built on very old sedimentary rocks — sand and mud — that were buried, folded and changed by heat and pressure into quartzite, schist and phyllite. They belong to the Karagwe–Ankole Belt." },
  { scene_slug: "geological-explorer", hotspot_key: "layer-granite", title: "Granite intrusions", kind: "layer", is_illustrative: true, sort_order: 3,
    body: "Molten rock rose into the older layers and cooled slowly underground, forming granite with large visible crystals." },
  { scene_slug: "geological-explorer", hotspot_key: "pegmatite", title: "Pegmatite and quartz veins", kind: "layer", is_illustrative: true, sort_order: 4,
    body: "The last fluids from cooling granites carried rare elements into cracks, forming coarse pegmatites and quartz veins. These host Rwanda's tin, tantalum and tungsten minerals." },
  { scene_slug: "geological-explorer", hotspot_key: "basalt", title: "Virunga volcanic rocks", kind: "layer", is_illustrative: true, sort_order: 5,
    body: "In the north-west, much younger volcanoes erupted basaltic lava and scoria. Weathered volcanic rock gives the region its very fertile soils." },
  { scene_slug: "geological-explorer", hotspot_key: "processing", title: "From ore to concentrate", kind: "process", is_illustrative: true, sort_order: 6,
    body: "Ore is crushed and ground, then washed over tables or in sluices. Heavy minerals such as cassiterite and coltan sink and are separated from lighter quartz and clay, producing a concentrate." },
];

// ── Challenges ──────────────────────────────────────────────────────────────
// `answer` never leaves the server before a submission. `tier: premium`
// challenges also need the 'challenges.premium' rule to pass.
const quiz = (o) => ({ type: "quiz", tier: "free", xp: 15, ...o });

export const CHALLENGES = [
  // Kandt House
  { slug: "kandt-find-geology", experience: "tourism", scene: "kandt-house", type: "find", tier: "free", xp: 20, sort_order: 1,
    title: "Find the geology room", prompt: "Walk through the house and select the room that displays rocks and minerals.",
    payload: {}, answer: { node: "room_02_geology" },
    explanation: "The geology room introduces the rocks and minerals that shaped Rwanda's landscape." },
  quiz({ slug: "kandt-verandah", scene: "kandt-house", sort_order: 2,
    title: "Why a verandah?", prompt: "What does the covered verandah around the house mainly provide?",
    payload: { options: ["Shade and shelter from sun and rain", "Storage for mineral samples", "A meeting hall for the royal court", "A lookout tower"] },
    answer: { index: 0 },
    explanation: "Verandahs shade walls and windows and keep rain away from the doors." }),
  quiz({ slug: "kandt-founding", scene: "kandt-house", sort_order: 3,
    title: "A house and a city", prompt: "Richard Kandt's residence, from 1907, is linked with the beginnings of which city as an administrative centre?",
    payload: { options: ["Kigali", "Huye", "Musanze", "Rubavu"] }, answer: { index: 0 },
    explanation: "Kandt settled on this hill in 1907; his residence is often described as the beginning of Kigali." }),
  quiz({ slug: "kandt-museum-today", scene: "kandt-house", sort_order: 4,
    title: "The museum today", prompt: "What kind of museum is the Kandt House today?",
    payload: { options: ["A museum of natural history", "A museum of the monarchy", "An art gallery", "A military museum"] }, answer: { index: 0 },
    explanation: "It is the Kandt House Museum of Natural History." }),

  // Cultural Heritage Village
  { slug: "village-find-granary", experience: "tourism", scene: "heritage-village", type: "find", tier: "free", xp: 20, sort_order: 1,
    title: "Find the granary", prompt: "Explore the homestead and select the structure used to store the harvest.",
    payload: {}, answer: { node: "ikigega" },
    explanation: "The ikigega kept grain dry and safe from animals." },
  quiz({ slug: "village-inzu-materials", scene: "heritage-village", sort_order: 2,
    title: "Building an inzu", prompt: "Traditional Rwandan houses were mainly built from…",
    payload: { options: ["Wooden poles, woven reeds and grass thatch", "Fired clay bricks", "Cut stone blocks", "Corrugated iron sheets"] }, answer: { index: 0 },
    explanation: "A dome of bent poles was covered in thick grass thatch, with woven screens inside." }),
  quiz({ slug: "village-agaseke", scene: "heritage-village", sort_order: 3,
    title: "Agaseke", prompt: "What is an agaseke?",
    payload: { options: ["A woven basket with a pointed lid, often given as a gift", "A royal drum", "A stringed instrument", "A clay cooking pot"] }, answer: { index: 0 },
    explanation: "Agaseke baskets are woven from sisal, papyrus or sweetgrass." }),
  quiz({ slug: "village-ingoma", scene: "heritage-village", sort_order: 4,
    title: "More than a drum", prompt: "Besides 'drum', what else did the word ingoma mean in the Rwandan kingdom?",
    payload: { options: ["The kingdom or reign", "A harvest festival", "A cattle enclosure", "A river crossing"] }, answer: { index: 0 },
    explanation: "Royal drums symbolised power, and ingoma also meant the reign or kingdom." }),
  quiz({ slug: "village-igisoro", scene: "heritage-village", sort_order: 5,
    title: "Igisoro board", prompt: "An igisoro board has…",
    payload: { options: ["Four rows of eight pits", "Two rows of six pits", "A single spiral track", "A grid of 64 squares"] }, answer: { index: 0 },
    explanation: "Igisoro is played on four rows of eight pits." }),

  // Geological & Mining Explorer
  { slug: "geo-identify-quartzite", experience: "tourism", scene: "geological-explorer", type: "find", tier: "free", xp: 20, sort_order: 1,
    title: "Identify the rock", prompt: "Select the layer made of sand and mud that was changed by heat and pressure.",
    payload: {}, answer: { node: "layer-metasediments" },
    explanation: "Metasedimentary rocks such as quartzite and schist formed from buried sediments." },
  quiz({ slug: "geo-cassiterite", scene: "geological-explorer", sort_order: 2,
    title: "Cassiterite", prompt: "Cassiterite is the main ore of which metal?",
    payload: { options: ["Tin", "Tantalum", "Tungsten", "Gold"] }, answer: { index: 0 },
    explanation: "Cassiterite is tin oxide (SnO₂)." }),
  quiz({ slug: "geo-coltan", scene: "geological-explorer", sort_order: 3,
    title: "Coltan", prompt: "Coltan (columbite–tantalite) is mined mainly for which metal used in electronics?",
    payload: { options: ["Tantalum", "Tin", "Copper", "Iron"] }, answer: { index: 0 },
    explanation: "Tantalum is used in small, reliable capacitors." }),
  quiz({ slug: "geo-pegmatite-host", scene: "geological-explorer", sort_order: 4, tier: "premium", xp: 25,
    title: "Where the ore forms", prompt: "In Rwanda, tin and tantalum minerals are commonly found in…",
    payload: { options: ["Pegmatites and quartz veins linked to granites", "Limestone caves", "Coral reefs", "Salt flats"] }, answer: { index: 0 },
    explanation: "Late fluids from granites concentrated these elements in pegmatites and veins." }),
  { slug: "geo-match-properties", experience: "tourism", scene: "geological-explorer", type: "match", tier: "premium", xp: 30, sort_order: 5,
    title: "Match the mineral", prompt: "Match each mineral with the metal it is mined for.",
    payload: { left: ["Cassiterite", "Columbite–tantalite", "Wolframite"], right: ["Tungsten", "Tin", "Tantalum"] },
    answer: { pairs: [1, 2, 0] },
    explanation: "Cassiterite → tin, columbite–tantalite → tantalum, wolframite → tungsten." },
  quiz({ slug: "geo-gravity", scene: "geological-explorer", sort_order: 6, tier: "premium", xp: 25,
    title: "Gravity separation", prompt: "Why can cassiterite and coltan be separated from crushed rock with water?",
    payload: { options: ["They are much denser than quartz and clay", "They float on water", "They are magnetic", "They dissolve in water"] }, answer: { index: 0 },
    explanation: "Heavy minerals sink while lighter particles are washed away." }),
].map((c) => ({ experience: "tourism", ...c }));

// Mining quests: culture and the rocks beneath it. Each quest (scene "quest-…")
// has three quizzes; the frontend shows them in English, French and Kinyarwanda
// (src/experiences/mining/data/quests.js) in the same option order.
const mq = (quest, o) => ({ experience: "mining", scene: `quest-${quest}`, type: "quiz", tier: "free", xp: 15, ...o });
CHALLENGES.push(
  mq("ibumba", { slug: "mq-ibumba-red", sort_order: 1, title: "Why is the soil red?",
    prompt: "What gives Rwanda's red laterite soil its colour?",
    payload: { options: ["Volcanic ash", "Iron oxides", "Copper", "Clay from the sea"] }, answer: { index: 1 },
    explanation: "Weathering in a warm, wet climate leaves iron oxides behind, and they colour the soil red." }),
  mq("ibumba", { slug: "mq-ibumba-potters", sort_order: 2, title: "The potters",
    prompt: "Which community is traditionally known for making clay pots in Rwanda?",
    payload: { options: ["The Batwa", "Royal drummers", "Cattle herders of the court", "Fishermen of Lake Kivu"] }, answer: { index: 0 },
    explanation: "Pottery (ububumbyi) is a craft traditionally associated with the Batwa community." }),
  mq("ibumba", { slug: "mq-ibumba-kaolin", sort_order: 3, title: "White clay",
    prompt: "Kaolinite is…",
    payload: { options: ["A metal ore", "A volcanic rock", "A white clay mineral used for ceramics and paint", "A gemstone"] }, answer: { index: 2 },
    explanation: "Kaolinite (kaolin) is a soft white clay mineral used for ceramics, paper and paint." }),

  mq("abacuzi", { slug: "mq-abacuzi-who", sort_order: 1, title: "Abacuzi",
    prompt: "Who were the abacuzi?",
    payload: { options: ["Potters", "Iron smiths", "Basket weavers", "Royal guards"] }, answer: { index: 1 },
    explanation: "Abacuzi (singular umucuzi) are smiths who smelt and forge iron." }),
  mq("abacuzi", { slug: "mq-abacuzi-hoe", sort_order: 2, title: "The most useful tool",
    prompt: "Which iron tool mattered most for farming families?",
    payload: { options: ["The hoe (isuka)", "The sword", "The anvil", "The needle"] }, answer: { index: 0 },
    explanation: "The iron hoe (isuka) made farming possible and was a valued gift and item of exchange." }),
  mq("abacuzi", { slug: "mq-abacuzi-fuel", sort_order: 3, title: "Making iron",
    prompt: "What did smiths burn in their clay furnaces to smelt iron ore?",
    payload: { options: ["Coal from mines", "Dried grass only", "Charcoal", "Oil"] }, answer: { index: 2 },
    explanation: "Charcoal burns hot enough, and its carbon helps turn iron ore into metal." }),

  mq("ibirunga", { slug: "mq-ibirunga-highest", sort_order: 1, title: "The highest peak",
    prompt: "Which is the highest of the Virunga volcanoes?",
    payload: { options: ["Bisoke", "Muhabura", "Karisimbi", "Sabyinyo"] }, answer: { index: 2 },
    explanation: "Karisimbi rises to about 4,507 m. Its name is linked to amasimbi, small white shells, like the snow or hail on its top." }),
  mq("ibirunga", { slug: "mq-ibirunga-basalt", sort_order: 2, title: "Dark rock",
    prompt: "Which dark rock forms from lava flows around the volcanoes?",
    payload: { options: ["Basalt", "Granite", "Limestone", "Quartzite"] }, answer: { index: 0 },
    explanation: "Basalt forms when runny lava cools quickly at the surface." }),
  mq("ibirunga", { slug: "mq-ibirunga-soil", sort_order: 3, title: "Rich soil",
    prompt: "Why are the soils around Musanze so good for farming?",
    payload: { options: ["They are sandy", "They come from weathered volcanic rock and ash", "They are salty", "They are frozen"] }, answer: { index: 1 },
    explanation: "Weathered volcanic rock and ash release minerals that plants need." }),

  mq("3t", { slug: "mq-3t-name", sort_order: 1, title: "The 3Ts",
    prompt: "The \"3T\" minerals mined in Rwanda give which three metals?",
    payload: { options: ["Tin, tantalum and tungsten", "Titanium, tin and talc", "Tantalum, topaz and turquoise", "Tin, tellurium and thorium"] }, answer: { index: 0 },
    explanation: "Cassiterite gives tin, coltan gives tantalum and wolframite gives tungsten." }),
  mq("3t", { slug: "mq-3t-phone", sort_order: 2, title: "In your pocket",
    prompt: "Tantalum from coltan is mostly used in…",
    payload: { options: ["Cooking pots", "Small capacitors in phones and computers", "Jewellery", "Fertiliser"] }, answer: { index: 1 },
    explanation: "Tantalum makes tiny, reliable capacitors for phones and computers." }),
  mq("3t", { slug: "mq-3t-rock", sort_order: 3, title: "Where they hide",
    prompt: "In Rwanda, the 3T minerals are mostly found in…",
    payload: { options: ["Coral reefs", "Lake sand", "Pegmatites and quartz veins", "Volcanic ash"] }, answer: { index: 2 },
    explanation: "Hot fluids from granites concentrated these metals in pegmatites and quartz veins." }),

  mq("care", { slug: "mq-care-ponds", sort_order: 1, title: "Clean rivers",
    prompt: "Why do mines use settling ponds?",
    payload: { options: ["To raise fish", "To let mud settle before water returns to rivers", "To store fuel", "To wash cars"] }, answer: { index: 1 },
    explanation: "Settling ponds keep mud out of rivers and wetlands." }),
  mq("care", { slug: "mq-care-tags", sort_order: 2, title: "Tagged bags",
    prompt: "Why are bags of 3T minerals tagged?",
    payload: { options: ["To show where the minerals come from", "To make them heavier", "For decoration", "To count the miners"] }, answer: { index: 0 },
    explanation: "Tags let buyers trace minerals back to the mine, so they are mined legally and responsibly." }),
  mq("care", { slug: "mq-care-after", sort_order: 3, title: "After mining",
    prompt: "What should happen to a mine site when the work is finished?",
    payload: { options: ["Leave the pits open", "Fence it and forget it", "Refill and replant it", "Turn it into a dump"] }, answer: { index: 2 },
    explanation: "Rehabilitation refills pits and replants the land, as everyone cares for it together, like umuganda." }),
);

// Badges awarded when every free challenge in a scene is completed.
export const SCENE_BADGES = [
  { scene: "kandt-house", name: "Kandt House Explorer", description: "Completed the Kandt House challenges.", icon: "🏛️", xp_reward: 0 },
  { scene: "heritage-village", name: "Heritage Village Guide", description: "Completed the Cultural Heritage Village challenges.", icon: "🛖", xp_reward: 0 },
  { scene: "geological-explorer", name: "Rock Reader", description: "Completed the Geological Explorer challenges.", icon: "🪨", xp_reward: 0 },
  { scene: "quest-ibumba", name: "Umubumbyi", description: "Completed the Ibumba quest: clay of the hills.", icon: "🏺", xp_reward: 0 },
  { scene: "quest-abacuzi", name: "Umucuzi", description: "Completed the Abacuzi quest: the iron smiths.", icon: "⚒️", xp_reward: 0 },
  { scene: "quest-ibirunga", name: "Ibirunga Guide", description: "Completed the Ibirunga quest: land of volcanoes.", icon: "🌋", xp_reward: 0 },
  { scene: "quest-3t", name: "3T Expert", description: "Completed the 3T stones quest.", icon: "💎", xp_reward: 0 },
  { scene: "quest-care", name: "Land Keeper", description: "Completed the Mining with care quest.", icon: "🌱", xp_reward: 0 },
];
