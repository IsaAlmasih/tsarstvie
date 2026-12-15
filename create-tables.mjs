import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const sql = (strings, ...values) =>
  pool.query({
    text: strings.reduce(
      (acc, part, i) => acc + part + (i < values.length ? `$${i + 1}` : ""),
      "",
    ),
    values,
  });

sql.query = (text, values) => pool.query(text, values);

async function run(label, fn) {
  for (let attempt = 1; attempt <= 8; attempt++) {
    try {
      await fn();
      console.log(`${label} — готово`);
      return;
    } catch (e) {
      console.log(
        `${label} — попытка ${attempt} сорвалась (${e.code || e.message}), жду 2 сек.`,
      );
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error(`${label}: не удалось после 8 попыток`);
}

await run(
  "dossiers",
  () => sql`
    CREATE TABLE IF NOT EXISTS dossiers (
        user_id    integer,
        book_key   text NOT NULL,
        people     jsonb NOT NULL DEFAULT '[]'::jsonb,
        updated_at timestamptz NOT NULL DEFAULT now(),
        comment    text NOT NULL DEFAULT '',
        CONSTRAINT dossiers_book_key_unique UNIQUE (book_key)
    )`,
);

for (const t of [
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
]) {
  await run(`book${t}`, () =>
    sql.query(
      `CREATE TABLE IF NOT EXISTS book${t} (id serial PRIMARY KEY, content text)`,
    ),
  );
}

console.log("Готово");
