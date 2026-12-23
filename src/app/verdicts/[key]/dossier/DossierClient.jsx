"use client";
import React, { useState } from "react";
import Link from "next/link";
import styles from "./styles.module.css";

export default function DossierClient({ bookKey, initialMode, person }) {
  const [mode, setMode] = useState(initialMode);
  const [text, setText] = useState(
    person.dossier === "нет данных" ? "" : person.dossier || "",
  );
  const [comment, setComment] = useState(person.comment || "");
  const [status, setStatus] = useState("idle");

  const fio =
    [person.surname, person.name, person.patronymic]
      .filter((v) => v && v !== "нет данных")
      .join(" ") || "нет данных";

  const save = async () => {
    setStatus("saving");
    try {
      const res = await fetch("/api/people", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: person.id, dossier: text, comment }),
      });
      if (res.ok) {
        setStatus("saved");
        setMode("view");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  const backLink = (
    <Link href={`/verdicts/${bookKey}`} className={styles.backLink}>
      ← Назад к вердикту
    </Link>
  );

  if (mode === "edit") {
    return (
      <div className={styles.page}>
        <div className={styles.fio}>{fio}</div>
        <textarea
          className={styles.dossier}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setStatus("idle");
          }}
          placeholder="Текст досье"
        />
        <div className={styles.commentLabel}>Комментарий судьи</div>
        <textarea
          className={styles.commentInput}
          value={comment}
          onChange={(e) => {
            setComment(e.target.value);
            setStatus("idle");
          }}
          rows={4}
          placeholder="За что и почему такой приговор"
        />
        <div className={styles.footer}>
          <span className={styles.status}>
            {status === "saving"
              ? "Сохраняем…"
              : status === "saved"
                ? "Сохранено ✓"
                : status === "error"
                  ? "Ошибка сохранения"
                  : ""}
          </span>
          <button type="button" className={styles.saveButton} onClick={save}>
            Сохранить
          </button>
          <button
            type="button"
            className={styles.saveButton}
            onClick={() => setMode("view")}
          >
            Отмена
          </button>
        </div>
        {backLink}
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.fio}>{fio}</div>
      <div className={styles.value}>
        Дата рождения: {person.birthDate || "нет данных"}
      </div>
      {person.dossier && person.dossier !== "нет данных" ? (
        <div className={styles.dossier}>{person.dossier}</div>
      ) : (
        <div className={styles.empty}>
          Досье пока пустое.
          <button
            type="button"
            className={styles.saveButton}
            onClick={() => setMode("edit")}
          >
            Создать досье
          </button>
        </div>
      )}
      {person.comment ? (
        <div className={styles.commentBlock}>
          <div className={styles.commentLabel}>Комментарий судьи</div>
          <div className={styles.commentText}>{person.comment}</div>
        </div>
      ) : null}
      <div className={styles.footer}>
        <button
          type="button"
          className={styles.saveButton}
          onClick={() => setMode("edit")}
        >
          Дополнить досье
        </button>
      </div>
      {backLink}
    </div>
  );
}
