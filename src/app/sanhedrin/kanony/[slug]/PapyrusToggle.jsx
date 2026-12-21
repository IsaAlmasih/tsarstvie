"use client";

import { useState, useEffect } from "react";
import styles from "./styles.module.css";

export default function PapyrusToggle({ src, title }) {
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        setZoom(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={styles.docLink}
        style={
          open
            ? {
                position: "fixed",
                top: "18px",
                left: "50%",
                transform: "translateX(-50%)",
                zIndex: 200,
              }
            : undefined
        }
        onClick={() => {
          setOpen(!open);
          setZoom(false);
        }}
      >
        {open ? "Скрыть папирус" : "Папирус"}
      </button>
      {open && (
        <div className={styles.lightbox} role="button" tabIndex={-1}>
          <img
            src={src}
            alt={`Фото документа: ${title}`}
            className={zoom ? styles.lightboxImgZoom : styles.lightboxImg}
            onClick={() => setZoom(!zoom)}
          />
        </div>
      )}
    </>
  );
}
