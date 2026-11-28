// Non-interactive schema setup, run as the Railway pre-deploy command.
// Mirrors src/db/schema.ts. Safe to run on every deploy.
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();
await client.query(`
  CREATE TABLE IF NOT EXISTS tracks (
    id serial PRIMARY KEY,
    slug text NOT NULL UNIQUE,
    title text NOT NULL,
    artist text NOT NULL DEFAULT '',
    mime_type text NOT NULL,
    size integer NOT NULL,
    plays integer NOT NULL DEFAULT 0,
    data bytea NOT NULL,
    created_at timestamp NOT NULL DEFAULT now()
  )
`);
// Columns added after the first release; safe to repeat.
await client.query(`
  ALTER TABLE tracks
    ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'Uncategorized',
    ADD COLUMN IF NOT EXISTS cover_mime text,
    ADD COLUMN IF NOT EXISTS cover bytea,
    ADD COLUMN IF NOT EXISTS audio_key text,
    ADD COLUMN IF NOT EXISTS cover_key text
`);
// Files can live in the storage bucket instead of the database.
await client.query("ALTER TABLE tracks ALTER COLUMN data DROP NOT NULL");
await client.query(`
  CREATE TABLE IF NOT EXISTS settings (
    key text PRIMARY KEY,
    mime text,
    data bytea,
    updated_at timestamp NOT NULL DEFAULT now()
  )
`);
// One-time rename of the category "Jazz" to "Smooth Jazz"; the marker row keeps it from re-running.
const marker = await client.query(
  "INSERT INTO settings (key) VALUES ('migrated_smooth_jazz') ON CONFLICT (key) DO NOTHING RETURNING key",
);
if (marker.rowCount) {
  const r = await client.query("UPDATE tracks SET category = 'Smooth Jazz' WHERE category = 'Jazz'");
  console.log(`renamed ${r.rowCount} track(s) from Jazz to Smooth Jazz`);
}
// Genres for the upload dropdown. Seeded once with the built-in list plus every
// category already in use; the marker row keeps deleted genres from coming back.
await client.query("CREATE TABLE IF NOT EXISTS genres (name text PRIMARY KEY)");
const genreMarker = await client.query(
  "INSERT INTO settings (key) VALUES ('seeded_genres') ON CONFLICT (key) DO NOTHING RETURNING key",
);
if (genreMarker.rowCount) {
  const defaults = ["Pop", "Rock", "Hip-Hop", "Electronic", "Smooth Jazz", "Classical", "Podcast", "Other"];
  await client.query(
    `INSERT INTO genres (name)
     SELECT name FROM unnest($1::text[]) AS name
     UNION SELECT DISTINCT category FROM tracks WHERE category <> 'Uncategorized'
     ON CONFLICT DO NOTHING`,
    [defaults],
  );
  console.log("seeded genres");
}
// Move any files still stored in Postgres into the bucket. A failure here must not
// block startup: the app still reads whatever remains in the database.
try {
  const { migrateToBucket } = await import("./migrate-to-bucket.mjs");
  await migrateToBucket(client);
} catch (err) {
  console.error("bucket migration error:", err.message);
}
await client.end();
console.log("tracks table ready");
