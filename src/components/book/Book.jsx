"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./styles.module.css";
import HTMLFlipBook from "react-pageflip";
import DossierForm from "../../components/DossierForm/DossierForm";

const NAV_RESERVE = 130;
const PER_PAGE_DESKTOP = 12;
const PER_PAGE_MOBILE = 4;

const norm = (v) => (v === "нет данных" ? "" : v || "");

const Book = (props) => {
  const bookKey = props.bookKey ?? "bookone";
  const people = props.people ?? [];

  const bookRef = useRef(null);
  const wrapperRef = useRef(null);
  const pendingPageSelectionRef = useRef(null);
  const [viewport, setViewport] = useState(null);
  const [area, setArea] = useState({ width: 0, height: 0 });
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedPage, setSelectedPage] = useState(0);
  const [query, setQuery] = useState("");
  const [dateQuery, setDateQuery] = useState("");

  useEffect(() => {
    const updateAll = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
      const el = wrapperRef.current?.parentElement;
      if (el) {
        setArea({ width: el.clientWidth, height: el.clientHeight });
      }
    };
    updateAll();
    window.addEventListener("resize", updateAll);
    return () => window.removeEventListener("resize", updateAll);
  }, []);

  if (!viewport) {
    return <div className={styles.wrapper} ref={wrapperRef} />;
  }

  const isMobile = viewport.width <= 768 || viewport.height <= 500;

  const availW = area.width || viewport.width;
  const availH =
    area.height ||
    Math.max(300, viewport.height - (props.fitViewport ? 280 : 160));

  const capH = isMobile
    ? viewport.height - NAV_RESERVE
    : props.fitViewport
      ? availH - NAV_RESERVE - 140
      : 600;

  const step = (n, s = 20) => Math.floor(n / s) * s;

  const pageWidth = step(
    Math.floor(
      isMobile
        ? Math.max(160, Math.min(500, availW - 16))
        : Math.max(320, Math.min(1000, availW - 16)),
    ),
  );

  const pageHeight = step(
    Math.floor(
      isMobile
        ? Math.max(180, Math.min(600, capH, pageWidth * 1.7))
        : Math.max(300, Math.min(620, capH)),
    ),
  );

  const handleFlip = (event) => {
    setCurrentPage(event.data);
    if (pendingPageSelectionRef.current !== null) {
      setSelectedPage(pendingPageSelectionRef.current);
      pendingPageSelectionRef.current = null;
    } else {
      setSelectedPage(event.data);
    }
  };

  const goToPage = (target) => {
    const pf = bookRef.current?.pageFlip();
    if (!pf) return;
    try {
      pf.flip(target);
    } catch {
      // если анимация ещё не закончилась — просто мгновенный переход
      try {
        pf.turnToPage(target);
      } catch {
        /* пользователь нажмёт ещё раз */
      }
    }
  };

  // поиск по ФИО и дате — здесь, на уровне книги
  const q = query.trim().toLowerCase();
  const dq = dateQuery.trim().toLowerCase();
  const dqDigits = dq.replace(/\D/g, "");

  const filtered = people.filter((p) => {
    const fio = [norm(p.surname), norm(p.name), norm(p.patronymic)]
      .join(" ")
      .toLowerCase();
    const fioOk = q ? fio.includes(q) : true;

    let dateOk = true;
    if (dq) {
      const iso = p.birthDate || "";
      const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      const ru = m ? `${m[3]}.${m[2]}.${m[1]}` : "";
      dateOk =
        iso.includes(dq) ||
        (ru && ru.includes(dq)) ||
        (dqDigits && ru && ru.replace(/\D/g, "").includes(dqDigits));
    }
    return fioOk && dateOk;
  });

  // на мобильном карточки высокие — кладём меньше записей на страницу
  const perPage = isMobile ? PER_PAGE_MOBILE : PER_PAGE_DESKTOP;

  // нарезаем найденных на страницы
  const chunks = [];
  for (let i = 0; i < filtered.length; i += perPage) {
    chunks.push(filtered.slice(i, i + perPage));
  }
  if (chunks.length === 0) chunks.push([]);

  const pages = chunks.map((chunk, index) => (
    <DossierForm
      key={`page${index}`}
      bookKey={bookKey}
      rows={chunk}
      withDraft={index === chunks.length - 1}
    />
  ));
  const pageCount = pages.length;

  const selectPage = (pageIndex) => {
    const target = Math.min(Math.max(0, pageIndex), pageCount - 1);
    setSelectedPage(target);
    if (target === currentPage) return;
    pendingPageSelectionRef.current = target;
    goToPage(target);
  };

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <div className={styles.searchRow}>
        <input
          className={styles.searchInput}
          placeholder="Поиск по фамилии, имени, отчеству…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <input
          className={styles.searchInputDate}
          placeholder="Дата: 25.12.1980 или 1980"
          value={dateQuery}
          onChange={(e) => setDateQuery(e.target.value)}
        />
        {(query || dateQuery) && (
          <button
            type="button"
            className={styles.resetButton}
            onClick={() => {
              setQuery("");
              setDateQuery("");
            }}
          >
            Сбросить
          </button>
        )}
      </div>

      <div className={styles.bookContainer}>
        <HTMLFlipBook
          key={`${pageWidth}x${pageHeight}-${isMobile}-${q}-${dq}`}
          width={pageWidth}
          height={pageHeight}
          className={styles.book}
          ref={bookRef}
          usePortrait={true}
          useMouseEvents={false}
          onFlip={handleFlip}
          onInit={() => {
            setCurrentPage(0);
            setSelectedPage(0);
            pendingPageSelectionRef.current = null;
          }}
        >
          {pages.map((page, index) => (
            <div
              key={index}
              className={index % 2 === 0 ? styles.firstPage : styles.secondPage}
            >
              {page}
            </div>
          ))}
        </HTMLFlipBook>
        <div className={styles.navigation}>
          <button
            type="button"
            className={styles.navigationButton}
            onClick={() => bookRef.current?.pageFlip().flipPrev()}
            disabled={currentPage === 0}
            aria-label="Предыдущая страница"
          >
            ←
          </button>
          <button
            type="button"
            className={styles.navigationButton}
            onClick={() => bookRef.current?.pageFlip().flipNext()}
            disabled={currentPage >= pageCount - 1}
            aria-label="Следующая страница"
          >
            →
          </button>
        </div>
      </div>
      <nav className={styles.pageSelector} aria-label="Выбор страницы">
        {pages.map((_, pageIndex) => (
          <button
            key={pageIndex}
            type="button"
            className={styles.pageButton}
            onClick={() => selectPage(pageIndex)}
            aria-label={`Перейти на страницу ${pageIndex + 1}`}
            aria-current={selectedPage === pageIndex ? "page" : undefined}
          >
            {pageIndex + 1}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Book;
