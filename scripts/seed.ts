/**
 * Fyller databasen med demodata så att SeaLog går att testa direkt:
 *   npm run seed
 *
 * Demokonton:
 *   Båtägare:  demo@sealog.se / sealogdemo
 *   Företag:   nyckel slk_demo0000000000000000000000000000000000000000
 *   Admin:     lösenord admin123 (SEALOG_ADMIN_PASSWORD)
 *   Demobåt:   tag-ID demo1234
 */
import bcrypt from "bcryptjs";
import { getDb } from "../lib/db";
import { appendEntry, hashKey, generateSigningSecret } from "../lib/chain";

const DEMO_COMPANY_KEY = "slk_demo0000000000000000000000000000000000000000";
const DEMO_TAG = "demo1234";

const db = getDb();

const existing = db
  .prepare("SELECT id FROM boats WHERE tag_id = ?")
  .get(DEMO_TAG);
if (existing) {
  console.log("Demodata finns redan – hoppar över.");
  process.exit(0);
}

const userId = Number(
  db
    .prepare("INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)")
    .run("demo@sealog.se", bcrypt.hashSync("sealogdemo", 10), "Demo Ägare")
    .lastInsertRowid
);

const companyId = Number(
  db
    .prepare(
      `INSERT INTO companies (name, org_nr, email, status, key_hash, signing_secret)
       VALUES (?, ?, ?, 'approved', ?, ?)`
    )
    .run(
      "Skärgårdens Marinservice AB",
      "556677-8899",
      "service@skargardsmarin.se",
      hashKey(DEMO_COMPANY_KEY),
      generateSigningSecret()
    ).lastInsertRowid
);

const signingSecret = (
  db.prepare("SELECT signing_secret FROM companies WHERE id = ?").get(companyId) as {
    signing_secret: string;
  }
).signing_secret;

const boatId = Number(
  db
    .prepare(
      `INSERT INTO boats (owner_id, name, model, engine_type, engine_model, year, tag_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(userId, "Maria II", "Nimbus 305 Coupé", "inombordare", "Volvo Penta D4-300", 2018, DEMO_TAG)
    .lastInsertRowid
);

appendEntry(
  {
    boat_id: boatId,
    type: "verifierad_service",
    author_company_id: companyId,
    author_user_id: null,
    title: "Vårservice & konservering",
    description:
      "Oljebyte motor och backslag, nya bränslefilter, impellerbyte, kontroll av drev och bälgar. Motorn provkörd – inga anmärkningar.",
    engine_hours: 412,
    service_date: "2025-04-15",
    corrects_entry_id: null,
  },
  signingSecret
);

appendEntry({
  boat_id: boatId,
  type: "agarnotering",
  author_company_id: null,
  author_user_id: userId,
  title: "Bytt batterier",
  description: "Bytte båda förbrukningsbatterierna till AGM 100 Ah inför säsongen.",
  engine_hours: 415,
  service_date: "2025-05-02",
  corrects_entry_id: null,
});

appendEntry(
  {
    boat_id: boatId,
    type: "verifierad_service",
    author_company_id: companyId,
    author_user_id: null,
    title: "100-timmarsservice",
    description:
      "Fullständig 100-timmarsservice enligt Volvo Pentas schema. Byte av olja, filter och zinkanoder. Kontroll av kylsystem och avgasböj.",
    engine_hours: 510,
    service_date: "2025-08-20",
    corrects_entry_id: null,
  },
  signingSecret
);

console.log("Demodata skapad!");
console.log(`  Båtägare:   demo@sealog.se / sealogdemo`);
console.log(`  Företag:    ${DEMO_COMPANY_KEY}`);
console.log(`  Demobåt:    /b/${DEMO_TAG}`);
