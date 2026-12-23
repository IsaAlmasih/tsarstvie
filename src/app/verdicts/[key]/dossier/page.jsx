import { notFound } from "next/navigation";
import { VERDICT_KEYS } from "../../../../lib/verdicts";
import { db } from "../../../../lib/db";
import DossierClient from "./DossierClient";

export default async function DossierPage({ params, searchParams }) {
  const { key } = await params;
  if (!VERDICT_KEYS.includes(key)) notFound();

  const sp = await searchParams;
  const id = Number(sp?.id);
  const mode = sp?.mode === "edit" ? "edit" : "view";
  if (!Number.isFinite(id) || id <= 0) notFound();

  const { rows } = await db.query(
    `SELECT id, surname, name, patronymic, birth_date, dossier, comment
     FROM people WHERE id = $1 AND book_key = $2`,
    [id, `book${key}`],
  );
  if (rows.length === 0) notFound();

  const p = rows[0];
  const person = {
    id: p.id,
    surname: p.surname,
    name: p.name,
    patronymic: p.patronymic,
    birthDate: p.birth_date
      ? new Date(p.birth_date).toISOString().slice(0, 10)
      : "",
    dossier: p.dossier,
    comment: p.comment,
  };

  return <DossierClient bookKey={key} initialMode={mode} person={person} />;
}
