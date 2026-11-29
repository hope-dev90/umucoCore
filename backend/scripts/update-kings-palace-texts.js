/**
 * update-kings-palace-texts.js — bring existing databases in line with the
 * King's Palace, Nyanza version of the "heritage-village" 3D scene.
 *
 * The seed only inserts missing rows (ON CONFLICT DO NOTHING), so databases
 * created before this change keep the old "Cultural Heritage Village" texts.
 * This script updates the title and body of four hotspots:
 *   village, inzu, urugo, gathering
 *
 * Safety:
 *  - Dry run by default: it only prints what it would change.
 *  - With --apply it updates a row ONLY if its title and body are still exactly
 *    the original seed text, so anything edited by hand is left alone.
 *  - No rows are deleted and no columns change. Runs in one transaction.
 *  - The old texts are printed (and kept in this file) so the change can be reversed.
 *
 * Usage:
 *   node backend/scripts/update-kings-palace-texts.js            # dry run
 *   node backend/scripts/update-kings-palace-texts.js --apply    # write
 */
import pg from "pg";
import config from "../config/env.js";
import { SCENE_CONTENT } from "../data/ecosystemSeed.js";

const SCENE = "heritage-village";

// The texts as first seeded (before the King's Palace version).
const OLD = {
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

const apply = process.argv.includes("--apply");

const pool = new pg.Pool({ ...config.db, max: 1 });   // same connection settings (incl. TLS) as the API

const client = await pool.connect();
try {
  await client.query("BEGIN");
  let changed = 0;
  for (const [key, old] of Object.entries(OLD)) {
    const next = SCENE_CONTENT.find((c) => c.scene_slug === SCENE && c.hotspot_key === key);
    if (!next) throw new Error(`No new seed text for ${key}`);
    const { rows } = await client.query(
      "SELECT title, body FROM tourism_scene_content WHERE scene_slug = $1 AND hotspot_key = $2",
      [SCENE, key],
    );
    if (!rows.length) { console.log(`- ${key}: no row (the seed will insert the new text)`); continue; }
    const row = rows[0];
    if (row.title === next.title && row.body === next.body) { console.log(`- ${key}: already up to date`); continue; }
    if (row.title !== old.title || row.body !== old.body) { console.log(`- ${key}: edited by hand, left unchanged`); continue; }
    console.log(`- ${key}: "${old.title}" -> "${next.title}"`);
    if (apply) {
      const res = await client.query(
        `UPDATE tourism_scene_content SET title = $3, body = $4
           WHERE scene_slug = $1 AND hotspot_key = $2 AND title = $5 AND body = $6`,
        [SCENE, key, next.title, next.body, old.title, old.body],
      );
      changed += res.rowCount;
    }
  }
  if (apply) { await client.query("COMMIT"); console.log(`\nUpdated ${changed} row(s).`); }
  else { await client.query("ROLLBACK"); console.log("\nDry run: nothing written. Re-run with --apply to update."); }
} catch (err) {
  await client.query("ROLLBACK");
  console.error("Failed, nothing written:", err.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
