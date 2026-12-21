import Link from "next/link";
import { notFound } from "next/navigation";
import { VERDICT_KEYS, getVerdictByKey } from "../../../../lib/verdicts";
import Book from "../../../../components/book/Book";
import DossierForm from "../../../../components/DossierForm/DossierForm";
import { db } from "../../../../lib/db";

import styles from "./styles.module.css";

// сколько строк досье помещается на один лист книги
const ROWS_PER_PAGE = 12;

export default async function VerdictPage({ params }) {
  const { key } = await params;
  if (!VERDICT_KEYS.includes(key)) notFound();

  const verdict = getVerdictByKey(key);
  const { rows } = await db.query(`SELECT * FROM ${verdict.table} ORDER BY id`);
  const textPages = rows.map((row) => row.content);

  const { rows: dossierRows } = await db.query(
    `SELECT people FROM dossiers WHERE book_key = $1 LIMIT 1`,
    [`book${key}`],
  );
  const people = Array.isArray(dossierRows[0]?.people)
    ? dossierRows[0].people
    : [];

  const dossierPagesCount = Math.max(
    1,
    Math.ceil(people.length / ROWS_PER_PAGE),
  );
  const dossierPages = Array.from({ length: dossierPagesCount }, (_, ci) => (
    <DossierForm
      key={`dossier-${ci}`}
      bookKey={key}
      people={people}
      start={ci * ROWS_PER_PAGE}
      perPage={ROWS_PER_PAGE}
      isLast={ci === dossierPagesCount - 1}
    />
  ));

  const pages = [...textPages, ...dossierPages];

  return (
    <div className={styles.page}>
      <div className={styles.bookArea}>
        <Book bookKey={key} pages={pages} fitViewport />
      </div>
      <Link href="/verdicts" className={styles.backLink}>
        ← Назад к вердиктам
      </Link>
    </div>
  );
}
