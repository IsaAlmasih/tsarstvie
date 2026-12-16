"use client";

import styles from "./styles.module.css";
import Link from "next/link";

const ITEMS = [
  { href: "/sanhedrin/postanovleniya/pervoe", name: "Постановление 1" },
  { href: "/sanhedrin/postanovleniya/vtoroe", name: "Постановление 2" },
  { href: "/sanhedrin/postanovleniya/tretie", name: "Постановление 3" },
  { href: "/sanhedrin/postanovleniya/chetvertoe", name: "Постановление 4" },
];

export default function Postanovleniya() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.blok}>
        <h1 className={styles.title}>Постановления</h1>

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
