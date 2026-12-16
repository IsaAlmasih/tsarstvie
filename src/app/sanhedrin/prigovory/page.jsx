"use client";

import styles from "./styles.module.css";
import Link from "next/link";

const ITEMS = [
  { href: "/sanhedrin/prigovory/first", name: "Приговор 1" },
  { href: "/sanhedrin/prigovory/second", name: "Приговор 2" },
];

export default function Prigovory() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.blok}>
        <h1 className={styles.title}>Приговоры</h1>

        <nav className={styles.list}>
          {ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className={styles.item}>
              <span>{item.name}</span>
              <span className={styles.itemArrow}>→</span>
            </Link>
          ))}
        </nav>
      </div>

      <Link href="/sanhedrin" className={styles.back}>
        ← Назад
      </Link>
    </div>
  );
}
