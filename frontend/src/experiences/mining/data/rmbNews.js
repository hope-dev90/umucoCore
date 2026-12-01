// News from the Rwanda Mines, Petroleum and Gas Board (RMB), https://www.rmb.gov.rw/news
// RMB is the official regulator, so it is treated as a trusted source. The headlines and
// summaries below are written by UmucoCore in our own words from RMB's releases (read
// 29 Nov 2026); figures are as reported by RMB. Every item stays `under_review` until a
// mining expert has checked the summary against the original. Each links to the original.

export const RMB_NEWS_SOURCE = {
  name: 'Rwanda Mines, Petroleum and Gas Board (RMB)',
  url: 'https://www.rmb.gov.rw/news',
  retrieved: '2026-11-29',
};

const rmb = (slug) => `https://www.rmb.gov.rw/news-detail/${slug}`;

// topic: policy | investment | production | petroleum | partnership | people | community
export const RMB_NEWS = [
  {
    date: '2026-10-21', topic: 'partnership',
    title: 'RMB and the Ghana Gold Board share experience',
    summary: 'On a visit to Accra, RMB’s CEO met the Ghana Gold Board to exchange knowledge on the gold sector and look at ways the two countries can work together.',
    url: rmb('rmb-ceo-alice-uwase-engages-ghana-gold-board-on-knowledge-exchange'),
  },
  {
    date: '2026-10-19', topic: 'policy',
    title: 'Call for African cooperation on sustainable mining',
    summary: 'At the Mining in Motion conference in Accra, RMB’s CEO urged African countries to work together so that more of the value of their minerals stays on the continent.',
    url: rmb('at-mining-in-motion-rmb-ceo-calls-for-greater-african-collaboration-to-advance-sustainable-mining-and-mineral-value-creation'),
  },
  {
    date: '2026-09-03', topic: 'petroleum',
    title: 'Lake Kivu Basin presented to oil and gas investors',
    summary: 'At Africa Oil Week in Accra, RMB presented the Lake Kivu Basin, with its methane reserves and hydrocarbon potential, as a frontier for energy investment, and invited the industry to the EAPCE’27 conference.',
    url: rmb('rwanda-showcases-lake-kivu-basin-investment-potential-at-aow2026-invites-global-industry-to-eapce27'),
  },
  {
    date: '2026-08-20', topic: 'petroleum',
    title: 'EAPCE’27 opens its call for abstracts',
    summary: 'Researchers, academics and industry practitioners are invited to submit abstracts for the East African Petroleum Conference and Exhibition 2027.',
    url: rmb('eapce7-call-for-abstracts'),
  },
  {
    date: '2026-04-23', topic: 'community',
    title: 'RDB, RMB and RCB commemorate the victims of the Genocide against the Tutsi',
    summary: 'During Kwibuka32, staff of the three institutions visited the Kigali Genocide Memorial to honour the victims, including people who worked in the mining sector.',
    url: rmb('rdb-rmb-and-rcb-honour-victims-of-the-1994-genocide-against-the-tutsi-1'),
  },
  {
    date: '2026-03-24', topic: 'partnership',
    title: 'Georgia Tech MBA students work on illegal mining and mine waste',
    summary: 'Student teams presented interim results of projects developed with RMB on reducing illegal mining and getting value from mining waste and tailings.',
    url: rmb('rmb-hosted-mba-students-from-georgia-techs-scheller-college-of-business-1'),
  },
  {
    date: '2026-03-11', topic: 'partnership',
    title: 'JICA and RMB discuss disaster risk reduction',
    summary: 'Ahead of the BOSAI dialogue, RMB’s geohazards team met a JICA delegation about using Japanese disaster-risk technology for Rwanda’s floods and landslides.',
    url: rmb('rmb-hosts-jica-delegation-ahead-of-bosai-disaster-risk-reduction-dialogue-1'),
  },
  {
    date: '2026-03-06', topic: 'partnership',
    title: 'President Kagame receives Kazakhstan’s Samruk-Kazyna',
    summary: 'The talks covered the Rwanda–Kazakhstan agreement on critical minerals, including geological exploration, resource development and mining investment.',
    url: rmb('his-excellency-president-paul-kagame-received-a-delegation-from-samruk-kazyna-1'),
  },
  {
    date: '2026-03-05', topic: 'people',
    title: 'Four officials appointed to RMB’s management',
    summary: 'Cabinet appointed four officials to lead technical divisions of RMB, as mining takes a growing role in Rwanda’s economy.',
    url: rmb('newly-appointed-officials-to-rmb-senior-management-1'),
  },
  {
    date: '2026-02-17', topic: 'investment',
    title: 'Indonesia’s ambassador explores mining and petroleum cooperation',
    summary: 'RMB’s CEO and the ambassador discussed investment in Rwanda’s mining sector and possible cooperation in petroleum and gas.',
    url: rmb('rmb-ceo-and-ambassador-of-indonesia-to-rwanda-discuss-expanding-areas-of-partnerships-1'),
  },
  {
    date: '2025-12-03', topic: 'investment',
    title: 'Ten mineral blocks offered to investors',
    summary: 'The 2025 Mining Investment Pitchbook opens ten blocks: four mining blocks (tin, beryllium and lithium), four exploration blocks and two gemstone blocks, including sapphires.',
    url: rmb('a-breakdown-of-the-10-mineral-blocks-now-available-to-investors-1'),
  },
  {
    date: '2025-12-02', topic: 'policy',
    title: 'Eighth Rwanda Mining Week opens in Kigali',
    summary: 'The four-day event, themed “Minerals for a Smarter and Greener Future”, brought together government, investors, researchers and operators.',
    url: rmb('prime-minister-dr-justin-nsengiyumva-opens-the-eighth-edition-of-rwanda-mining-week-1'),
  },
  {
    date: '2025-09-19', topic: 'partnership',
    title: 'Rwanda and Kazakhstan build on their critical-minerals agreement',
    summary: 'In Kazakhstan, RMB’s CEO met the head of Samruk-Kazyna to follow up the May 2025 cooperation agreement on critical minerals.',
    url: rmb('rmb-ceo-alice-uwase-meets-samruk-kazyna-ceo-in-kazakhstan-to-strengthen-mineral-resource-cooperation-1'),
  },
  {
    date: '2025-08-22', topic: 'production',
    title: 'RDB and RMB visit a tin mine and the LuNa smelter',
    summary: 'The two CEOs visited GAMICO’s Bashyamba tin mine and the LuNa tin smelter, as Rwanda works to raise cassiterite output and local smelting.',
    url: rmb('rdb-ceo-jean-guy-afrika-and-rmb-ceo-alice-uwase-jointly-visited-gamico-and-luna-smelter-1'),
  },
  {
    date: '2025-08-22', topic: 'production',
    title: 'Mining and quarrying drive economic growth',
    summary: 'Statistics from the National Institute of Statistics, reported by RMB, show a strong rebound in mining and quarrying and a growing share of GDP.',
    url: rmb('rwandas-mining-sector-emerges-as-a-key-driver-of-economic-growth-1'),
  },
  {
    date: '2025-07-23', topic: 'people',
    title: 'Alice Uwase takes over as RMB CEO',
    summary: 'Francis Kamanzi handed over the leadership of RMB to Alice Uwase at a ceremony at the board’s headquarters.',
    url: rmb('rmb-welcomes-new-ceo-alice-uwase-as-francis-kamanzi-hands-over-leadership-1'),
  },
  {
    date: '2025-07-15', topic: 'partnership',
    title: 'Ulba Metallurgical Plant delegation visits RMB',
    summary: 'The Kazakh processor of beryllium, tantalum and niobium products discussed ways to develop Rwanda’s critical-minerals sector.',
    url: rmb('rmb-executives-hosted-delegates-from-ulba-metallurgical-plant-1'),
  },
  {
    date: '2025-05-23', topic: 'production',
    title: 'President Kagame visits the Nyakabingo tungsten mine',
    summary: 'RMB reports that the Rulindo mine is Africa’s largest tungsten producer and has more than tripled its monthly output in three years, to about 120 tonnes.',
    url: rmb('president-kagame-visits-nyakabingo-mine-africas-largest-tungsten-producer-1'),
  },
  {
    date: '2025-05-06', topic: 'policy',
    title: 'Rwanda’s critical minerals and the green transition',
    summary: 'An explainer on how minerals from Rwanda’s Kibaran Belt geology are used in phones, solar panels and electric vehicles.',
    url: rmb('rwandas-critical-minerals-for-the-green-transition-1'),
  },
  {
    date: '2025-04-29', topic: 'petroleum',
    title: 'Oil, gas and Lake Kivu methane',
    summary: 'An overview of methane extraction from Lake Kivu for electricity, through the KivuWatt and Shema Power Lake Kivu projects, and of wider petroleum exploration.',
    url: rmb('oil-and-gas-in-rwanda-a-growing-potential-1'),
  },
  {
    date: '2025-04-23', topic: 'production',
    title: 'Mineral exports reach $1.75 billion in 2024',
    summary: 'RMB reports that mineral export earnings rose from $373 million in 2017 to $1.75 billion in 2024, towards the NST-2 target of $2.17 billion a year by 2029.',
    url: rmb('how-rwandas-mining-sector-is-powering-towards-the-nst-2-usd-217-billion-goal-1'),
  },
  {
    date: '2025-01-10', topic: 'people',
    title: 'Rwanda Mining Association elects a new committee',
    summary: 'Members of the association of mining companies, processors and traders elected a national executive committee for a three-year term.',
    url: rmb('rwanda-mining-association-members-elect-a-new-national-executive-committee-1'),
  },
  {
    date: '2024-12-04', topic: 'policy',
    title: 'Seventh Rwanda Mining Week: mining for community development',
    summary: 'Opened on International Mining Day, the week included site visits, among them a new geoscience laboratory for mineral analysis.',
    url: rmb('the-prime-minister-opens-the-seventh-edition-of-rwanda-mining-week-1'),
  },
  {
    date: '2024-09-27', topic: 'partnership',
    title: 'Equipment for digital work and mine safety inspections',
    summary: 'Through a GIZ programme funded by the EU and Germany, RMB received laptops, tablets and phones for staff and safety inspection tools for field inspectors.',
    url: rmb('rmb-receives-essential-equipment-to-enhance-digital-transformation-and-sustainability-in-rwandas-mining-sector-1'),
  },
  {
    date: '2024-08-01', topic: 'policy',
    title: 'New mining tax law, minimum wage and the INKOMANE platform',
    summary: 'At the Rwanda Mining Association’s assembly, RMB discussed the new mineral tax law, the mining and quarry law, a minimum living wage for miners and the INKOMANE digital platform.',
    url: rmb('ceo-kamanzi-joins-rwanda-mining-association-for-its-general-assembly-1'),
  },
  {
    date: '2024-06-07', topic: 'community',
    title: 'Mining sector marks the 30th commemoration (Kwibuka30)',
    summary: 'RMB and the Rwanda Mining Association visited the Kigali Genocide Memorial to honour the victims, including those who worked in mining.',
    url: rmb('rmb-and-rwanda-mining-association-mark-30th-commemoration-of-the-1994-genocide-against-the-tutsi-1'),
  },
  {
    date: '2024-05-15', topic: 'investment',
    title: 'Rwanda’s minerals and the automotive value chain',
    summary: 'A roundtable with the EU delegation discussed how Rwanda’s 3T minerals, beryllium, lithium and rare earths could serve the global automotive industry.',
    url: rmb('rmb-eu-delegation-to-rwanda-and-stakeholders-engage-in-roundtable-discussion-on-automotive-value-chains-1'),
  },
  {
    date: '2024-05-14', topic: 'community',
    title: 'Early childhood centres at mining sites',
    summary: 'RMB and UNICEF discussed rolling out early childhood development centres at mine sites nationwide, to support working parents.',
    url: rmb('ceo-francis-welcomes-julianna-lindsey-unicef-rwanda-country-representative-1'),
  },
  {
    date: '2024-05-13', topic: 'partnership',
    title: 'Germany and RMB discuss inspection, certification and geohazards',
    summary: 'Talks with the German ambassador covered the mineral value chain, mine inspection, a mineral certification information system and geohazard management.',
    url: rmb('ceo-kamanzi-francis-receives-german-ambassador-heike-uta-dettmann-1'),
  },
  {
    date: '2024-04-22', topic: 'policy',
    title: 'ICGLR meeting on illegal exploitation of natural resources',
    summary: 'RMB opened the 28th ICGLR regional committee meeting in Kigali on stopping the illegal exploitation of natural resources in the Great Lakes region.',
    url: rmb('ceo-francis-officially-opened-the-28th-icglr-regional-committee-meeting-1'),
  },
].map((n) => ({ ...n, source: 'RMB', verification_status: 'under_review' }));
