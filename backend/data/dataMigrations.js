// One-time content updates for databases created from an older seed.
// The seed only inserts missing rows, so existing databases (including
// production) keep old values. Each migration below:
//  - runs once per database (recorded in app_meta),
//  - changes a row ONLY if it still holds the exact old value, so anything an
//    admin has edited is left alone,
//  - never deletes anything.
import { SCENE_CONTENT } from "./ecosystemSeed.js";

// "heritage-village" texts as first seeded (before the King's Palace, Nyanza version).
export const KINGS_PALACE_OLD = {
  village: {
    title: "About this village",
    body: "This is an illustrative digital environment inspired by documented Rwandan architecture and material culture — in particular the reconstructed royal residence at the King's Palace Museum in Nyanza and collections of the Ethnographic Museum in Huye. It is not a model of a specific historical village.",
  },
  inzu: {
    title: "Inzu — the traditional house",
    body: "Traditional houses were round, with a frame of wooden poles bent into a dome and covered in thick grass thatch. Inside, woven reed screens divided the space. The reconstruction at Nyanza shows this technique on a royal scale.",
  },
  urugo: {
    title: "Urugo — the homestead",
    body: "A homestead (urugo) was enclosed by a fence or hedge. The enclosure protected the family and its cattle, and the word urugo also means the household itself.",
  },
  gathering: {
    title: "The gathering area",
    body: "Open spaces in front of houses hosted conversation, storytelling, music and dance. Many of the objects around you were part of these moments.",
  },
};

export const DATA_MIGRATIONS = [
  {
    // Plans come later: the geological 3D scene and advanced challenges are free.
    key: "2026-12-01-free-access",
    run: (client) => client.query(
      `UPDATE access_rules SET required_tier = 'free', updated_at = NOW()
       WHERE resource_key IN ('tourism.scene.geological-explorer', 'challenges.premium') AND required_tier = 'premium'`,
    ),
  },
  {
    // The heritage village became the King's Palace, Nyanza.
    key: "2026-12-01-kings-palace-texts",
    run: async (client) => {
      for (const [key, old] of Object.entries(KINGS_PALACE_OLD)) {
        const next = SCENE_CONTENT.find((c) => c.scene_slug === "heritage-village" && c.hotspot_key === key);
        if (!next) continue;
        await client.query(
          `UPDATE tourism_scene_content SET title = $3, body = $4
           WHERE scene_slug = 'heritage-village' AND hotspot_key = $1 AND title = $2 AND body = $5`,
          [key, old.title, next.title, next.body, old.body],
        );
      }
    },
  },
];
