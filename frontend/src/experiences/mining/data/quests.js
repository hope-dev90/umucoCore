// Mining quests: learning about Rwanda's rocks and minerals through its culture.
// Each quest has a short story and three quizzes. The quizzes live on the server
// (backend/data/ecosystemSeed.js, scene "quest-<id>") which checks answers and
// awards XP and the badge; the texts here are the translations, in the SAME
// option order as the seed. French and Kinyarwanda need a native speaker's review.
import { IMAGES, SPECIMENS, QUEST_IMAGES } from '../../../data/sectorImages';

export const QUESTS = [
  {
    id: 'ibumba',
    icon: '🏺',
    badge: 'Umubumbyi',
    image: SPECIMENS.laterite,
    links: [{ to: '/rocks/laterite', key: 'laterite' }, { to: '/minerals/kaolinite', key: 'kaolinite' }],
    title: { en: 'Ibumba: clay of the hills', fr: 'Ibumba : l’argile des collines', rw: 'Ibumba: ibumba ry’imisozi' },
    teaser: {
      en: 'Why Rwanda’s soil is red, and how clay became pots and homes.',
      fr: 'Pourquoi la terre du Rwanda est rouge, et comment l’argile est devenue pots et maisons.',
      rw: 'Impamvu ubutaka bw’u Rwanda butukura, n’uko ibumba ryabaye inkono n’amazu.',
    },
    story: {
      en: [
        'Walk any hill in Rwanda and you see red earth. Rain and warm sun slowly break down the rock underneath. What stays behind is rich in iron oxides, the same rust colour you see on old metal. Geologists call this soil laterite.',
        'In the valleys, fine clay (ibumba) collects. For generations potters, a craft traditionally linked with the Batwa community, shaped it into inkono: pots for cooking, carrying water and brewing. Today the same clay is pressed into the bricks of many Rwandan homes, and white kaolin clay is used for ceramics and paint.',
      ],
      fr: [
        'Sur n’importe quelle colline du Rwanda, la terre est rouge. La pluie et le soleil décomposent lentement la roche. Ce qui reste est riche en oxydes de fer, la couleur de la rouille. Les géologues appellent ce sol la latérite.',
        'Dans les vallées, une argile fine (ibumba) s’accumule. Depuis des générations, les potiers, un savoir-faire traditionnellement lié à la communauté batwa, en font des inkono : des pots pour cuisiner, porter l’eau et brasser. Aujourd’hui, la même argile devient les briques de nombreuses maisons, et l’argile blanche (kaolin) sert à la céramique et à la peinture.',
      ],
      rw: [
        'Ku musozi uwo ari wo wose mu Rwanda ubona ubutaka butukura. Imvura n’izuba bigenda bisenya urutare ruri munsi. Igisigara kiba gikungahaye ku butare (oxydes de fer), ibara nk’iry’ingese. Abahanga mu bumenyi bw’isi babwita laterite.',
        'Mu bibaya hateranira ibumba ryiza. Kuva kera, ababumbyi, umwuga ukunze guhuzwa n’Abatwa, barikoragamo inkono zo gutekamo, kuvomesha no kwengeramo. Uyu munsi iryo bumba rikorwamo amatafari y’amazu menshi, kandi ibumba ryera (kaolin) rikoreshwa mu bubumbyi no mu marangi.',
      ],
    },
    quiz: {
      'mq-ibumba-red': {
        q: { en: 'What gives Rwanda’s red laterite soil its colour?', fr: 'Qu’est-ce qui donne sa couleur rouge à la latérite du Rwanda ?', rw: 'Ni iki giha ubutaka bwa laterite ibara ritukura?' },
        o: { en: ['Volcanic ash', 'Iron oxides', 'Copper', 'Clay from the sea'], fr: ['La cendre volcanique', 'Les oxydes de fer', 'Le cuivre', 'L’argile de la mer'], rw: ['Ivu ry’ibirunga', 'Ubutare (oxydes de fer)', 'Umuringa', 'Ibumba ryo mu nyanja'] },
        e: { en: 'Weathering leaves iron oxides behind, and they colour the soil red.', fr: 'L’altération laisse des oxydes de fer, qui colorent le sol en rouge.', rw: 'Iyo urutare rusenyutse hasigara ubutare, bugaha ubutaka ibara ritukura.' },
      },
      'mq-ibumba-potters': {
        q: { en: 'Which community is traditionally known for making clay pots in Rwanda?', fr: 'Quelle communauté est traditionnellement connue pour la poterie au Rwanda ?', rw: 'Ni ikihe gice cy’abaturage kizwiho kubumba inkono kuva kera?' },
        o: { en: ['The Batwa', 'Royal drummers', 'Cattle herders of the court', 'Fishermen of Lake Kivu'], fr: ['Les Batwa', 'Les tambourinaires royaux', 'Les éleveurs de la cour', 'Les pêcheurs du lac Kivu'], rw: ['Abatwa', 'Abavuzi b’ingoma b’ibwami', 'Aborozi b’ibwami', 'Abarobyi bo mu Kivu'] },
        e: { en: 'Pottery (ububumbyi) is a craft traditionally associated with the Batwa community.', fr: 'La poterie (ububumbyi) est traditionnellement associée à la communauté batwa.', rw: 'Ububumbyi ni umwuga ukunze guhuzwa n’Abatwa kuva kera.' },
      },
      'mq-ibumba-kaolin': {
        q: { en: 'Kaolinite is…', fr: 'La kaolinite est…', rw: 'Kaolinite ni…' },
        o: { en: ['A metal ore', 'A volcanic rock', 'A white clay mineral used for ceramics and paint', 'A gemstone'], fr: ['Un minerai de métal', 'Une roche volcanique', 'Une argile blanche utilisée en céramique et en peinture', 'Une pierre précieuse'], rw: ['Amabuye avamo icyuma', 'Urutare rw’ibirunga', 'Ibumba ryera rikoreshwa mu bubumbyi no mu marangi', 'Ibuye ry’agaciro'] },
        e: { en: 'Kaolinite (kaolin) is a soft white clay mineral used for ceramics, paper and paint.', fr: 'La kaolinite (kaolin) est une argile blanche et tendre pour la céramique, le papier et la peinture.', rw: 'Kaolinite (kaolin) ni ibumba ryera rikoreshwa mu bubumbyi, impapuro n’amarangi.' },
      },
    },
  },
  {
    id: 'abacuzi',
    icon: '⚒️',
    badge: 'Umucuzi',
    image: QUEST_IMAGES.blacksmith,
    links: [{ to: '/rocks/laterite', key: 'laterite' }],
    title: { en: 'Abacuzi: the iron smiths', fr: 'Abacuzi : les forgerons', rw: 'Abacuzi: abahanga mu gucura' },
    teaser: {
      en: 'How smiths turned red stones into the hoe that fed families.',
      fr: 'Comment les forgerons ont fait de pierres rouges la houe qui nourrit les familles.',
      rw: 'Uko abacuzi bahinduraga amabuye atukura isuka yatungaga imiryango.',
    },
    story: {
      en: [
        'People in the Great Lakes region have worked iron for more than two thousand years. Smiths (abacuzi) heated iron-rich stones in clay furnaces burning charcoal, then hammered the hot metal into shape.',
        'The most precious thing they made was the hoe (isuka). With it, families cleared and farmed the hills, and a good hoe was a valued gift and item of exchange. Spears, knives and tools for daily life came from the same fire. Smiths still work in Rwanda today, often with scrap iron instead of stone.',
      ],
      fr: [
        'Dans la région des Grands Lacs, on travaille le fer depuis plus de deux mille ans. Les forgerons (abacuzi) chauffaient des pierres riches en fer dans des fourneaux d’argile au charbon de bois, puis martelaient le métal chaud.',
        'Leur création la plus précieuse était la houe (isuka). Avec elle, les familles cultivaient les collines, et une bonne houe était un cadeau et un objet d’échange de valeur. Lances, couteaux et outils sortaient du même feu. Des forgerons travaillent encore au Rwanda aujourd’hui, souvent avec de la ferraille.',
      ],
      rw: [
        'Mu karere k’Ibiyaga Bigari, abantu bacura icyuma kuva mu myaka irenga ibihumbi bibiri. Abacuzi bashyushyaga amabuye arimo ubutare mu ziko ry’ibumba bakoresheje amakara, hanyuma bagacura icyuma gishyushye.',
        'Icyo bakoraga cy’agaciro kurusha ibindi ni isuka. Yafashaga imiryango guhinga imisozi, kandi isuka nziza yari impano n’ikintu cyo guhahirana cy’agaciro. Amacumu, ibyuma n’ibikoresho byavaga mu muriro umwe. N’ubu abacuzi baracyakora mu Rwanda, akenshi bakoresheje ibyuma bishaje.',
      ],
    },
    quiz: {
      'mq-abacuzi-who': {
        q: { en: 'Who were the abacuzi?', fr: 'Qui étaient les abacuzi ?', rw: 'Abacuzi bari bande?' },
        o: { en: ['Potters', 'Iron smiths', 'Basket weavers', 'Royal guards'], fr: ['Des potiers', 'Des forgerons', 'Des vanniers', 'Des gardes royaux'], rw: ['Ababumbyi', 'Abacura ibyuma', 'Ababoshyi b’ibiseke', 'Abarinzi b’umwami'] },
        e: { en: 'Abacuzi (singular umucuzi) are smiths who smelt and forge iron.', fr: 'Les abacuzi (umucuzi au singulier) fondent et forgent le fer.', rw: 'Abacuzi (umucuzi ku bumwe) ni abashongesha bakanacura icyuma.' },
      },
      'mq-abacuzi-hoe': {
        q: { en: 'Which iron tool mattered most for farming families?', fr: 'Quel outil en fer comptait le plus pour les familles d’agriculteurs ?', rw: 'Ni ikihe gikoresho cy’icyuma cyari ingenzi cyane ku miryango y’abahinzi?' },
        o: { en: ['The hoe (isuka)', 'The sword', 'The anvil', 'The needle'], fr: ['La houe (isuka)', 'L’épée', 'L’enclume', 'L’aiguille'], rw: ['Isuka', 'Inkota', 'Ibuye ryo gucuriraho', 'Urushinge'] },
        e: { en: 'The iron hoe made farming possible and was a valued gift and item of exchange.', fr: 'La houe en fer permettait de cultiver et était un cadeau et un objet d’échange précieux.', rw: 'Isuka yatumaga abantu bahinga, kandi yari impano n’ikintu cyo guhahirana cy’agaciro.' },
      },
      'mq-abacuzi-fuel': {
        q: { en: 'What did smiths burn in their clay furnaces to smelt iron ore?', fr: 'Que brûlaient les forgerons dans leurs fourneaux pour fondre le minerai de fer ?', rw: 'Abacuzi bacanaga iki mu ziko kugira ngo bashongeshe amabuye y’ubutare?' },
        o: { en: ['Coal from mines', 'Dried grass only', 'Charcoal', 'Oil'], fr: ['Du charbon de mine', 'Seulement de l’herbe sèche', 'Du charbon de bois', 'Du pétrole'], rw: ['Amakara yo mu birombe', 'Ubwatsi bwumye gusa', 'Amakara', 'Peteroli'] },
        e: { en: 'Charcoal burns hot enough, and its carbon helps turn iron ore into metal.', fr: 'Le charbon de bois chauffe assez, et son carbone transforme le minerai en métal.', rw: 'Amakara atanga ubushyuhe buhagije, kandi akanafasha guhindura amabuye y’ubutare icyuma.' },
      },
    },
  },
  {
    id: 'ibirunga',
    icon: '🌋',
    badge: 'Ibirunga Guide',
    image: IMAGES.virunga,
    links: [{ to: '/rocks/basalt', key: 'basalt' }, { to: '/rocks/scoria', key: 'scoria' }],
    title: { en: 'Ibirunga: land of volcanoes', fr: 'Ibirunga : le pays des volcans', rw: 'Ibirunga: igihugu cy’ibirunga' },
    teaser: {
      en: 'Fire mountains, dark basalt and the richest soils in the country.',
      fr: 'Montagnes de feu, basalte sombre et les sols les plus riches du pays.',
      rw: 'Imisozi y’umuriro, amabuye y’umukara n’ubutaka bwera cyane mu gihugu.',
    },
    story: {
      en: [
        'In the north-west rise the Virunga volcanoes, ibirunga. The highest, Karisimbi (about 4,507 m), takes its name from amasimbi, small white shells, like the snow or hail that sometimes covers its top. Mountain gorillas live on their slopes.',
        'Long ago lava poured from these mountains and cooled into dark basalt and light, bubbly scoria. Over time the rock and ash broke down into deep, fertile soil, which is why Musanze is famous for its potatoes and beans.',
      ],
      fr: [
        'Au nord-ouest s’élèvent les volcans des Virunga, ibirunga. Le plus haut, le Karisimbi (environ 4 507 m), tire son nom d’amasimbi, de petits coquillages blancs, comme la neige ou la grêle qui couvre parfois son sommet. Les gorilles de montagne vivent sur leurs pentes.',
        'Autrefois, la lave a coulé de ces montagnes et s’est refroidie en basalte sombre et en scorie légère pleine de bulles. Avec le temps, la roche et la cendre ont donné un sol profond et fertile : c’est pourquoi Musanze est célèbre pour ses pommes de terre et ses haricots.',
      ],
      rw: [
        'Mu majyaruguru y’uburengerazuba hari ibirunga bya Virunga. Ikirekire, Kalisimbi (nka metero 4 507), cyiswe ityo kubera amasimbi, nk’urubura rimwe na rimwe rugitwikira hejuru. Ingagi zo mu misozi ziba ku mpinga zabyo.',
        'Kera amahindure yatembye avuye muri iyo misozi akonja aba amabuye y’umukara (basalt) n’amabuye yoroshye arimo utwobo (scoria). Uko imyaka yagiye ihita, ayo mabuye n’ivu byabaye ubutaka bwera cyane, ari yo mpamvu Musanze izwiho ibirayi n’ibishyimbo.',
      ],
    },
    quiz: {
      'mq-ibirunga-highest': {
        q: { en: 'Which is the highest of the Virunga volcanoes?', fr: 'Quel est le plus haut volcan des Virunga ?', rw: 'Ni ikihe kirunga kirekire kurusha ibindi muri Virunga?' },
        o: { en: ['Bisoke', 'Muhabura', 'Karisimbi', 'Sabyinyo'], fr: ['Bisoke', 'Muhabura', 'Karisimbi', 'Sabyinyo'], rw: ['Bisoke', 'Muhabura', 'Kalisimbi', 'Sabyinyo'] },
        e: { en: 'Karisimbi rises to about 4,507 m.', fr: 'Le Karisimbi culmine à environ 4 507 m.', rw: 'Kalisimbi ifite uburebure bwa metero nka 4 507.' },
      },
      'mq-ibirunga-basalt': {
        q: { en: 'Which dark rock forms from lava flows around the volcanoes?', fr: 'Quelle roche sombre se forme à partir des coulées de lave ?', rw: 'Ni uruhe rutare rw’umukara ruva ku mahindure akonje?' },
        o: { en: ['Basalt', 'Granite', 'Limestone', 'Quartzite'], fr: ['Le basalte', 'Le granite', 'Le calcaire', 'Le quartzite'], rw: ['Basalt', 'Granite', 'Ingwa (limestone)', 'Quartzite'] },
        e: { en: 'Basalt forms when runny lava cools quickly at the surface.', fr: 'Le basalte se forme quand une lave fluide refroidit vite en surface.', rw: 'Basalt ikorwa n’amahindure akonja vuba ari hejuru y’ubutaka.' },
      },
      'mq-ibirunga-soil': {
        q: { en: 'Why are the soils around Musanze so good for farming?', fr: 'Pourquoi les sols autour de Musanze sont-ils si fertiles ?', rw: 'Kuki ubutaka bwo hafi ya Musanze ari bwiza cyane mu buhinzi?' },
        o: { en: ['They are sandy', 'They come from weathered volcanic rock and ash', 'They are salty', 'They are frozen'], fr: ['Ils sont sableux', 'Ils viennent de roches et de cendres volcaniques altérées', 'Ils sont salés', 'Ils sont gelés'], rw: ['Ni umusenyi', 'Bukomoka ku mabuye n’ivu by’ibirunga byasenyutse', 'Burimo umunyu', 'Burakonje cyane'] },
        e: { en: 'Weathered volcanic rock and ash release minerals that plants need.', fr: 'Les roches et cendres volcaniques libèrent des minéraux utiles aux plantes.', rw: 'Amabuye n’ivu by’ibirunga birekura imyunyu ibimera bikenera.' },
      },
    },
  },
  {
    id: '3t',
    icon: '💎',
    badge: '3T Expert',
    image: SPECIMENS.coltan,
    links: [{ to: '/minerals/cassiterite', key: 'cassiterite' }, { to: '/minerals/columbite-tantalite', key: 'coltan' }, { to: '/minerals/wolframite', key: 'wolframite' }],
    title: { en: 'The 3T stones', fr: 'Les pierres 3T', rw: 'Amabuye ya 3T' },
    teaser: {
      en: 'The minerals Rwanda mines today, and the phone in your pocket.',
      fr: 'Les minéraux que le Rwanda extrait aujourd’hui, et le téléphone dans votre poche.',
      rw: 'Amabuye u Rwanda rucukura uyu munsi, na telefoni iri mu mufuka wawe.',
    },
    story: {
      en: [
        'Deep under the hills, hot fluids from granite once filled cracks with rare metals. They became pegmatites and quartz veins, and they hold the three minerals called the 3Ts: cassiterite (tin), coltan (tantalum) and wolframite (tungsten).',
        'Tin joins the parts of electronics, tantalum makes the tiny capacitors in phones and computers, and tungsten makes hard drill tips. Rwanda is one of the world’s important sources of tantalum, and mining is one of the country’s biggest exports.',
      ],
      fr: [
        'Sous les collines, des fluides chauds venus du granite ont rempli des fissures de métaux rares. Ils ont formé des pegmatites et des filons de quartz, qui contiennent les trois minéraux dits 3T : la cassitérite (étain), le coltan (tantale) et la wolframite (tungstène).',
        'L’étain sert à souder l’électronique, le tantale aux minuscules condensateurs des téléphones et ordinateurs, et le tungstène aux pointes de forets très dures. Le Rwanda est une source importante de tantale, et les mines sont l’une des premières exportations du pays.',
      ],
      rw: [
        'Munsi y’imisozi, amazi ashyushye yaturutse muri granite yujuje imyenge ibyuma bidasanzwe. Byabaye pegmatite n’imitsi ya quartz, birimo amabuye atatu yitwa 3T: gasegereti (cassiterite, itanga tin), koluta (coltan, itanga tantale) na wolfram (wolframite, itanga tungsten).',
        'Tin ihuza ibice by’ibikoresho by’ikoranabuhanga, tantale ikora utwuma duto muri telefoni na mudasobwa, naho tungsten igakora imitwe ikomeye y’imashini zicukura. U Rwanda ni isoko rikomeye rya tantale ku isi, kandi amabuye y’agaciro ari mu byo igihugu cyohereza hanze cyane.',
      ],
    },
    quiz: {
      'mq-3t-name': {
        q: { en: 'The “3T” minerals mined in Rwanda give which three metals?', fr: 'Quels trois métaux donnent les minéraux « 3T » du Rwanda ?', rw: 'Amabuye ya “3T” acukurwa mu Rwanda atanga ibihe byuma bitatu?' },
        o: { en: ['Tin, tantalum and tungsten', 'Titanium, tin and talc', 'Tantalum, topaz and turquoise', 'Tin, tellurium and thorium'], fr: ['Étain, tantale et tungstène', 'Titane, étain et talc', 'Tantale, topaze et turquoise', 'Étain, tellure et thorium'], rw: ['Tin, tantale na tungsten', 'Titane, tin na talc', 'Tantale, topaze na turquoise', 'Tin, tellure na thorium'] },
        e: { en: 'Cassiterite gives tin, coltan gives tantalum and wolframite gives tungsten.', fr: 'La cassitérite donne l’étain, le coltan le tantale et la wolframite le tungstène.', rw: 'Gasegereti itanga tin, koluta itanga tantale, wolfram igatanga tungsten.' },
      },
      'mq-3t-phone': {
        q: { en: 'Tantalum from coltan is mostly used in…', fr: 'Le tantale du coltan sert surtout à fabriquer…', rw: 'Tantale ivuye muri koluta ikoreshwa cyane mu…' },
        o: { en: ['Cooking pots', 'Small capacitors in phones and computers', 'Jewellery', 'Fertiliser'], fr: ['Des marmites', 'De petits condensateurs pour téléphones et ordinateurs', 'Des bijoux', 'De l’engrais'], rw: ['Inkono zo guteka', 'Utwuma duto muri telefoni na mudasobwa', 'Imitako', 'Ifumbire'] },
        e: { en: 'Tantalum makes tiny, reliable capacitors for phones and computers.', fr: 'Le tantale permet des condensateurs minuscules et fiables.', rw: 'Tantale ikora utwuma duto twizewe muri telefoni na mudasobwa.' },
      },
      'mq-3t-rock': {
        q: { en: 'In Rwanda, the 3T minerals are mostly found in…', fr: 'Au Rwanda, les minéraux 3T se trouvent surtout dans…', rw: 'Mu Rwanda, amabuye ya 3T aboneka cyane cyane muri…' },
        o: { en: ['Coral reefs', 'Lake sand', 'Pegmatites and quartz veins', 'Volcanic ash'], fr: ['Les récifs coralliens', 'Le sable des lacs', 'Les pegmatites et filons de quartz', 'La cendre volcanique'], rw: ['Amabuye yo mu nyanja', 'Umusenyi wo mu biyaga', 'Pegmatite n’imitsi ya quartz', 'Ivu ry’ibirunga'] },
        e: { en: 'Hot fluids from granites concentrated these metals in pegmatites and quartz veins.', fr: 'Des fluides chauds issus des granites ont concentré ces métaux dans les pegmatites et les filons.', rw: 'Amazi ashyushye ava muri granite yegeranyije ibyo byuma muri pegmatite n’imitsi ya quartz.' },
      },
    },
  },
  {
    id: 'care',
    icon: '🌱',
    badge: 'Land Keeper',
    image: IMAGES.treePlanting,
    links: [],
    title: { en: 'Mining with care', fr: 'Exploiter avec soin', rw: 'Gucukura twita ku butaka' },
    teaser: {
      en: 'Clean rivers, traced minerals and hills that grow green again.',
      fr: 'Des rivières propres, des minerais tracés et des collines qui reverdissent.',
      rw: 'Imigezi isukuye, amabuye akurikiranwa n’imisozi yongera gutoha.',
    },
    story: {
      en: [
        'Rwanda’s hills feed its people, so mining has to look after them. Muddy water is held in settling ponds until it is clear enough to return to rivers and wetlands. Every bag of 3T minerals carries a tag, so buyers can trace it back to the mine it came from.',
        'When a site is finished, pits are refilled and trees are planted again. Caring for the land together is an old Rwandan idea, the same spirit as umuganda.',
      ],
      fr: [
        'Les collines du Rwanda nourrissent sa population : les mines doivent en prendre soin. L’eau boueuse reste dans des bassins de décantation jusqu’à être assez claire pour rejoindre rivières et marais. Chaque sac de minerais 3T porte une étiquette, pour remonter jusqu’à la mine d’origine.',
        'Quand un site est terminé, on rebouche les fosses et on replante des arbres. Prendre soin de la terre ensemble est une vieille idée rwandaise, dans l’esprit de l’umuganda.',
      ],
      rw: [
        'Imisozi y’u Rwanda itunga abaturage, bityo ubucukuzi bugomba kuyitaho. Amazi arimo ibyondo abikwa mu byuzi byo kuyungurura kugeza asukuye bihagije ngo asubire mu migezi no mu bishanga. Buri mufuka w’amabuye ya 3T ugira ikirango, ku buryo umuguzi amenya ikirombe yavuyemo.',
        'Iyo ikirombe kirangiye, ibyobo birasibwa kandi hagaterwa ibiti. Kwita ku butaka twese hamwe ni igitekerezo cya kera cy’Abanyarwanda, nk’umuganda.',
      ],
    },
    quiz: {
      'mq-care-ponds': {
        q: { en: 'Why do mines use settling ponds?', fr: 'Pourquoi les mines utilisent-elles des bassins de décantation ?', rw: 'Kuki ibirombe bikoresha ibyuzi byo kuyungurura amazi?' },
        o: { en: ['To raise fish', 'To let mud settle before water returns to rivers', 'To store fuel', 'To wash cars'], fr: ['Pour élever des poissons', 'Pour que la boue se dépose avant que l’eau retourne aux rivières', 'Pour stocker du carburant', 'Pour laver des voitures'], rw: ['Korora amafi', 'Kugira ngo ibyondo bitureke mbere y’uko amazi asubira mu migezi', 'Kubika lisansi', 'Koza imodoka'] },
        e: { en: 'Settling ponds keep mud out of rivers and wetlands.', fr: 'Ces bassins empêchent la boue d’atteindre rivières et marais.', rw: 'Ibyo byuzi birinda ko ibyondo bijya mu migezi no mu bishanga.' },
      },
      'mq-care-tags': {
        q: { en: 'Why are bags of 3T minerals tagged?', fr: 'Pourquoi les sacs de minerais 3T portent-ils une étiquette ?', rw: 'Kuki imifuka y’amabuye ya 3T ishyirwaho ibirango?' },
        o: { en: ['To show where the minerals come from', 'To make them heavier', 'For decoration', 'To count the miners'], fr: ['Pour montrer d’où viennent les minerais', 'Pour les alourdir', 'Pour décorer', 'Pour compter les mineurs'], rw: ['Kwerekana aho amabuye yavuye', 'Kuyongerera uburemere', 'Kuyarimbisha', 'Kubara abacukuzi'] },
        e: { en: 'Tags let buyers trace minerals back to the mine, so they are mined legally and responsibly.', fr: 'L’étiquette permet de remonter jusqu’à la mine, pour une extraction légale et responsable.', rw: 'Ibirango bifasha kumenya ikirombe amabuye yavuyemo, bityo agacukurwa mu buryo bwemewe kandi bwitondewe.' },
      },
      'mq-care-after': {
        q: { en: 'What should happen to a mine site when the work is finished?', fr: 'Que faut-il faire d’un site minier une fois le travail terminé ?', rw: 'Iyo imirimo y’ikirombe irangiye, hakorwa iki?' },
        o: { en: ['Leave the pits open', 'Fence it and forget it', 'Refill and replant it', 'Turn it into a dump'], fr: ['Laisser les fosses ouvertes', 'Le clôturer et l’oublier', 'Le reboucher et le replanter', 'En faire une décharge'], rw: ['Gusiga ibyobo bifunguye', 'Kuzitira no kuhibagirwa', 'Gusiba ibyobo no gutera ibiti', 'Kuhagira ikimpoteri'] },
        e: { en: 'Rehabilitation refills pits and replants the land, as everyone cares for it together, like umuganda.', fr: 'La réhabilitation rebouche et replante, chacun prenant soin de la terre, comme lors de l’umuganda.', rw: 'Gusubiranya ahacukuwe ni ugusiba no gutera, buri wese yita ku butaka nk’uko bigenda mu muganda.' },
      },
    },
  },
];

// "Stone of the day": one specimen per day, with a short fact.
export const STONES = [
  { to: '/minerals/cassiterite', image: IMAGES.cassiterite, name: { en: 'Cassiterite', fr: 'Cassitérite', rw: 'Gasegereti' },
    fact: { en: 'So heavy that miners can wash it out of crushed rock with water.', fr: 'Si lourde qu’on la sépare de la roche broyée avec de l’eau.', rw: 'Iraremereye cyane ku buryo bayitandukanya n’amabuye yasekuwe bakoresheje amazi.' } },
  { to: '/minerals/columbite-tantalite', image: SPECIMENS.coltan, name: { en: 'Coltan', fr: 'Coltan', rw: 'Koluta' },
    fact: { en: 'A tiny amount of its tantalum is inside almost every phone.', fr: 'Un peu de son tantale se cache dans presque chaque téléphone.', rw: 'Agace gato ka tantale yayo kari muri telefoni hafi ya zose.' } },
  { to: '/minerals/wolframite', image: IMAGES.wolframite, name: { en: 'Wolframite', fr: 'Wolframite', rw: 'Wolfram' },
    fact: { en: 'Its metal, tungsten, has the highest melting point of all metals.', fr: 'Son métal, le tungstène, a le point de fusion le plus élevé de tous les métaux.', rw: 'Icyuma cyayo, tungsten, ni cyo gisaba ubushyuhe bwinshi kurusha ibindi kugira ngo gishonge.' } },
  { to: '/minerals/quartz', image: SPECIMENS.quartz, name: { en: 'Quartz', fr: 'Quartz', rw: 'Quartz' },
    fact: { en: 'The white veins in Rwanda’s rocks often lead miners to tin.', fr: 'Les filons blancs de quartz mènent souvent les mineurs à l’étain.', rw: 'Imitsi yera ya quartz mu mabuye akenshi iyobora abacukuzi kuri tin.' } },
  { to: '/rocks/basalt', image: SPECIMENS.basalt, name: { en: 'Basalt', fr: 'Basalte', rw: 'Basalt' },
    fact: { en: 'The dark stone walls around fields in Musanze are made of it.', fr: 'Les murets sombres autour des champs de Musanze sont en basalte.', rw: 'Inkuta z’amabuye y’umukara zikikije imirima ya Musanze zubakishijwe basalt.' } },
  { to: '/minerals/kaolinite', image: SPECIMENS.kaolinite, name: { en: 'Kaolinite', fr: 'Kaolinite', rw: 'Kaolinite' },
    fact: { en: 'This white clay is used to make cups, plates and paint.', fr: 'Cette argile blanche sert à faire des tasses, des assiettes et de la peinture.', rw: 'Iri bumba ryera rikorwamo ibikombe, amasahane n’amarangi.' } },
];

export const stoneOfTheDay = (date = new Date()) => {
  const day = Math.floor(date.getTime() / 86400000);
  return STONES[day % STONES.length];
};

export const pick = (obj, language) => obj?.[language] ?? obj?.en;
