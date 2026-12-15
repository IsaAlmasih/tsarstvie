import Link from "next/link";
import { VERDICTS } from "../../lib/verdicts";
import styles from "./styles.module.css";

export default function VerdictsIndex() {
  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Вердикты</h1>
      <ul className={styles.list}>
        {VERDICTS.map((v) => (
          <li key={v.key}>
            <Link href={`/verdicts/${v.key}`} className={styles.item}>
              {v.title}
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/additional" className={styles.backLink}>
        ← Назад
      </Link>
    </main>
  );
}
