import Link from "next/link";
import { notFound } from "next/navigation";
import { VERDICTS } from "../../../lib/verdicts";
import styles from "./styles.module.css";

export function generateStaticParams() {
  return VERDICTS.map((v) => ({ key: v.key }));
}

export default async function VerdictPage({ params }) {
  const { key } = await params;
  const verdict = VERDICTS.find((v) => v.key === key);
  if (!verdict) notFound();

  return (
    <main className={styles.main}>
      <h1 className={styles.heading}>{verdict.heading}</h1>
      <p className={styles.text}>{verdict.text}</p>
      <Link href={`/verdicts/${verdict.key}/form`} className={styles.cta}>
        Для ознакомления кликните для перехода на страницу с данными
      </Link>
      <Link href="/verdicts" className={styles.backLink}>
        ← Ко всем вердиктам
      </Link>
    </main>
  );
}
