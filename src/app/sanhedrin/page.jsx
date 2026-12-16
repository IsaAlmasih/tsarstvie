"use client";

import styles from "./styles.module.css";
import Link from "next/link";

const SECTIONS = [
  { href: "/verdicts", name: "Вердикты" },
  { href: "/sanhedrin/kanony", name: "Каноны" },
  { href: "/sanhedrin/postanovleniya", name: "Постановления" },
  { href: "/sanhedrin/prigovory", name: "Приговоры" },
];

export default function Home() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.blok}>
        <h1 className={styles.title}>Синедрион</h1>
        <p className={styles.subtitle}>
          Вердикты. Каноны. Постановления. Приговоры.
        </p>

        <nav className={styles.list}>
          {SECTIONS.map((item) => (
            <Link key={item.href} href={item.href} className={styles.item}>
              <span>{item.name}</span>
              <span className={styles.itemArrow}>→</span>
            </Link>
          ))}
        </nav>
      </div>

      <Link href="/additional" className={styles.back}>
        ← Назад
      </Link>
    </div>
  );
}
