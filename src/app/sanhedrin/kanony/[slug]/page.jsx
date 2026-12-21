import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES } from "../data";
import styles from "./styles.module.css";
import PapyrusToggle from "./PapyrusToggle";


export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const index = CATEGORIES.findIndex((c) => c.slug === slug);
  if (index === -1) notFound();
  const cat = CATEGORIES[index];
  const prev = CATEGORIES[(index - 1 + CATEGORIES.length) % CATEGORIES.length];
  const next = CATEGORIES[(index + 1) % CATEGORIES.length];

  return (
    <div className={styles.page}>
      <article className={styles.article}>
        <div className={styles.medallion}>{cat.title[0]}</div>
        {/* <p className={styles.overline}>Каноны</p> */}
        <h1 className={styles.title}>{cat.title}</h1>
        <div className={styles.divider} />
        <blockquote className={styles.quote}>
          «{cat.quote}»<span className={styles.quoteRef}>{cat.quoteRef}</span>
        </blockquote>
        <div className={styles.body}>
          {cat.body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>

        <div className={styles.traits}>
          {cat.traits.map((trait) => (
            <span key={trait} className={styles.trait}>
              {trait}
            </span>
          ))}
        </div>

        {(cat.pdf || cat.comment) && (
          <div className={styles.docLinks}>
            {cat.pdf && (
              <a
                href={cat.pdf}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.docLink}
              >
                PDF
              </a>
            )}
            {cat.papirus && (
              <PapyrusToggle src={cat.papirus} title={cat.title} />
            )}

            {cat.comment && (
              <Link href={cat.comment} className={styles.docLink}>
                Комментарий
              </Link>
            )}
          </div>
        )}

        <nav className={styles.navRow} aria-label="Другие описания">
          <Link
            href={`/sanhedrin/kanony/${prev.slug}`}
            className={styles.navLink}
          >
            ← {prev.title}
          </Link>
          <Link
            href={`/sanhedrin/kanony/${next.slug}`}
            className={styles.navLink}
          >
            {next.title} →
          </Link>
        </nav>
        <Link href="/sanhedrin/kanony" className={styles.back}>
          ← Все каноны
        </Link>
      </article>
    </div>
  );
}
