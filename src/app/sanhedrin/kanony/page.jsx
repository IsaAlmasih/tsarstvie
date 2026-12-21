"use client";

import styles from "./styles.module.css";
import Link from "next/link";

import { CATEGORIES } from "./data";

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
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/sanhedrin/kanony/${cat.slug}`}
              className={styles.item}
            >
              <span>{cat.title}</span>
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
