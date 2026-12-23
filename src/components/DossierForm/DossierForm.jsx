"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./styles.module.css";

const EMPTY_ROW = {
  id: null,
  surname: "",
  name: "",
  patronymic: "",
  birthDate: "",
  dossier: "",
  comment: "",
};

const toEditable = (p) => ({
  id: p.id ?? null,
  surname: p.surname === "нет данных" ? "" : p.surname || "",
  name: p.name === "нет данных" ? "" : p.name || "",
  patronymic: p.patronymic === "нет данных" ? "" : p.patronymic || "",
  birthDate: p.birthDate || "",
  dossier: p.dossier === "нет данных" ? "" : p.dossier || "",
  comment: p.comment || "",
});

export default function DossierForm({ bookKey, rows = [], withDraft = false }) {
  const router = useRouter();
  const [list, setList] = useState(rows.map(toEditable));
  const [draft, setDraft] = useState(EMPTY_ROW);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    setList(rows.map(toEditable));
  }, [rows]);

  const updateRow = (id, field, value) => {
    setList((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    setStatus("idle");
  };

  const updateDraft = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    setStatus("idle");
  };

  const saveRow = async (row) => {
    setStatus("saving");
    try {
      const res = await fetch("/api/people", {
        method: row.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: row.id,
          bookKey: `book${bookKey}`,
          surname: row.surname,
          name: row.name,
          patronymic: row.patronymic,
          birthDate: row.birthDate || null,
          dossier: row.dossier,
          comment: row.comment,
        }),
      });
      if (!res.ok) throw new Error();
      const { person } = await res.json();
      if (row.id) {
        setList((prev) =>
          prev.map((r) => (r.id === row.id ? toEditable(person) : r)),
        );
      } else {
        setList((prev) => [...prev, toEditable(person)]);
        setDraft(EMPTY_ROW);
      }
      setStatus("saved");
      router.refresh();
    } catch {
      setStatus("error");
    }
  };

  const cell = (row, field, label, type = "text") => (
    <td className={styles.td}>
      <input
        type={type}
        className={styles.input}
        value={row[field]}
        onChange={(e) =>
          row.id
            ? updateRow(row.id, field, e.target.value)
            : updateDraft(field, e.target.value)
        }
        aria-label={`${label}${row.id ? "" : ", новый человек"}`}
      />
    </td>
  );

  const rowCells = (row) => (
    <>
      {cell(row, "surname", "Фамилия")}
      {cell(row, "name", "Имя")}
      {cell(row, "patronymic", "Отчество")}
      {cell(row, "birthDate", "Дата рождения", "date")}
      <td className={styles.td}>
        {row.id && (
          <Link
            href={`/verdicts/${bookKey}/dossier?id=${row.id}&mode=edit`}
            className={styles.dossierLink}
          >
            Дополнить
          </Link>
        )}
      </td>
      <td className={styles.td}>
        {row.id && (
          <Link
            href={`/verdicts/${bookKey}/dossier?id=${row.id}`}
            className={styles.dossierLink}
          >
            {row.dossier ? "Посмотреть" : "Создать"}
          </Link>
        )}
      </td>
      <td className={styles.td}>
        <button
          type="button"
          className={styles.rowSaveButton}
          onClick={() => saveRow(row)}
        >
          Сохранить
        </button>
      </td>
    </>
  );

  return (
    <div className={styles.page}>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th}>Фамилия</th>
              <th className={styles.th}>Имя</th>
              <th className={styles.th}>Отчество</th>
              <th className={styles.th}>Дата рождения</th>
              <th className={styles.th}>Дополнить досье</th>
              <th className={styles.th}>Посмотреть досье</th>
              <th className={styles.th}>Сохранить</th>
            </tr>
          </thead>
          <tbody>
            {list.map((row) => (
              <tr key={row.id}>{rowCells(row)}</tr>
            ))}
            {withDraft && <tr>{rowCells(draft)}</tr>}
          </tbody>
        </table>
      </div>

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
      </div>
    </div>
  );
}
