"use client";
import React, { useEffect, useRef, useState } from "react";
import styles from "./styles.module.css";
import HTMLFlipBook from "react-pageflip";
import DossierForm from "../../components/DossierForm/DossierForm";

// резерв под навигацию, селектор страниц и отступы
const NAV_RESERVE = 130;

const Book = (props) => {
  const bookKey = props.bookKey ?? "bookone";
  const pages = props.pages?.length
    ? props.pages
    : [
        <DossierForm key="dossier" bookKey={bookKey} />,
        "html второй страницы",
        "html третьей страницы",
      ];
  const pageCount = pages.length;

  const bookRef = useRef(null);
  const wrapperRef = useRef(null);
  const pendingPageSelectionRef = useRef(null);
  const [viewport, setViewport] = useState(null);
  const [area, setArea] = useState({ width: 0, height: 0 });
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedPage, setSelectedPage] = useState(0);

  useEffect(() => {
    const updateViewport = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  // меряем реальную высоту родителя книги (bookArea), а не окна целиком
  useEffect(() => {
    const el = wrapperRef.current?.parentElement;
    if (!el) return;
    const updateArea = () => {
      setArea({ width: el.clientWidth, height: el.clientHeight });
    };
    updateArea();
    const observer = new ResizeObserver(updateArea);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // ждём первый замер окна — иначе первый рендер идёт с догадочными 1920x1080
  if (!viewport) {
    return <div className={styles.wrapper} ref={wrapperRef} />;
  }

  const isMobile = viewport.width <= 768 || viewport.height <= 500;

  // если родитель ещё не измерен — fallback на окно с запасом
  const availW = area.width || viewport.width;
  const availH =
    area.height ||
    Math.max(300, viewport.height - (props.fitViewport ? 280 : 160));

  // ширина: не шире родителя и не больше 1000
  const pageWidth = Math.floor(
    isMobile
      ? Math.max(160, Math.min(500, availW - 16))
      : Math.max(320, Math.min(1000, availW - 16)),
  );

  // высота: на мобильном меряем от окна — родитель (bookArea) сжимается
  // вместе с книгой, его замер для capH непригоден
  const capH = isMobile
    ? viewport.height - NAV_RESERVE
    : props.fitViewport
      ? availH - NAV_RESERVE
      : 600;

  const pageHeight = Math.floor(
    isMobile
      ? Math.max(180, Math.min(600, capH, pageWidth * 1.7))
      : Math.max(300, Math.min(600, capH)),
  );

  // одна страница — один selector
  const selectorCount = pageCount;

  const handleFlip = (event) => {
    setCurrentPage(event.data);
    if (pendingPageSelectionRef.current !== null) {
      setSelectedPage(pendingPageSelectionRef.current);
      pendingPageSelectionRef.current = null;
    } else {
      setSelectedPage(event.data);
    }
  };

  const selectPage = (pageIndex) => {
    const target = Math.min(pageIndex, pageCount - 1);
    setSelectedPage(target);
    if (target === currentPage) return;
    pendingPageSelectionRef.current = target;
    bookRef.current?.pageFlip().turnToPage(target);
  };

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <div className={styles.bookContainer}>
        <HTMLFlipBook
          key={`${pageWidth}x${pageHeight}-${isMobile}`}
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
              {...(typeof page === "string"
                ? { dangerouslySetInnerHTML: { __html: page } }
                : null)}
            >
              {typeof page !== "string" ? page : null}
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
        {Array.from({ length: selectorCount }, (_, pageIndex) => (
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
