"use client";

import styles from "./styles.module.css";
import Link from "next/link";

const ITEMS = [
  { href: "/sanhedrin/kanony/monaham", name: "Монахам" },
  { href: "/sanhedrin/kanony/svyatym-muzham", name: "Святым мужам" },
  { href: "/sanhedrin/kanony/svyatym-devam", name: "Святым девам" },
  { href: "/sanhedrin/kanony/pravednikam", name: "Праведникам" },
  { href: "/sanhedrin/kanony/milostevym", name: "Милостивым" },
];

export default function Kanony() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.blok}>
        <h1 className={styles.title}>Каноны</h1>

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
