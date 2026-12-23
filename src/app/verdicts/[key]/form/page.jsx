import Link from "next/link";
import { notFound } from "next/navigation";
import { VERDICT_KEYS } from "../../../../lib/verdicts";
import Book from "../../../../components/book/Book";
import { db } from "../../../../lib/db";

import styles from "./styles.module.css";

export default async function VerdictFormPage({ params }) {
  const { key } = await params;
  if (!VERDICT_KEYS.includes(key)) notFound();

  const { rows } = await db.query(
    `SELECT id, surname, name, patronymic, birth_date, dossier, comment
     FROM people WHERE book_key = $1 ORDER BY id`,
    [`book${key}`],
  );
  const people = rows.map((p) => ({
    id: p.id,
    surname: p.surname,
    name: p.name,
    patronymic: p.patronymic,
    birthDate: p.birth_date
      ? new Date(p.birth_date).toISOString().slice(0, 10)
      : "",
    dossier: p.dossier,
    comment: p.comment,
  }));

  return (
    <div className={styles.page}>
      <div className={styles.bookArea}>
        <Book bookKey={key} people={people} fitViewport />
      </div>
      <Link href={`/verdicts/${key}`} className={styles.backLink}>
        ← Назад к вердикту
      </Link>
    </div>
  );
}
