import { notFound } from "next/navigation";
import { VERDICT_KEYS } from "../../../../lib/verdicts";
import { db } from "../../../../lib/db";
import DossierClient from "./DossierClient";

export default async function DossierPage({ params, searchParams }) {
  const { key } = await params;
  if (!VERDICT_KEYS.includes(key)) notFound();

  const sp = await searchParams;
  const idx = Math.max(0, parseInt(sp?.index ?? "0", 10) || 0);
  const mode = sp?.mode === "edit" ? "edit" : "view";

  const book = `book${key}`;
  const { rows } = await db.query(
    `SELECT people FROM dossiers WHERE book_key = $1 LIMIT 1`,
    [book],
  );
  const people = Array.isArray(rows[0]?.people) ? rows[0].people : [];
  const person = people[idx] || {
    surname: "",
    name: "",
    patronymic: "",
    birthDate: "",
    dossier: "",
    comment: "",
  };

  return (
    <DossierClient
      bookKey={key}
      index={idx}
      initialMode={mode}
      person={person}
      people={people}
    />
  );
}
