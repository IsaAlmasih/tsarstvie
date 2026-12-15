"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./styles.module.css";

const EMPTY_ROW = {
  surname: "",
  name: "",
  patronymic: "",
  birthDate: "",
  dossier: "",
};

export default function DossierForm({
  bookKey,
  people,
  start,
  perPage,
  isLast,
}) {
  const router = useRouter();
  const [list, setList] = useState(people);
  const [draft, setDraft] = useState(EMPTY_ROW);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    setList(people);
  }, [people]);

  const updateRow = (index, field, value) => {
    setList((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
    setStatus("idle");
  };

  const updateDraft = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    setStatus("idle");
  };

  // withDraft: true — сохраняем из пустой строки (новый человек),
  // false — сохраняем существующие строки, черновик не трогаем
  const save = async (withDraft) => {
    const updated = withDraft ? [...list, draft] : list;
    if (updated.length === 0) {
      setStatus("empty");
      return;
    }
    setStatus("saving");
    try {
      const res = await fetch("/api/dossier", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ book: `book${bookKey}`, people: updated }),
      });
      if (res.ok) {
        setList(updated);
        if (withDraft) setDraft(EMPTY_ROW);
        setStatus("saved");
        router.refresh();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  const chunk = list.slice(start, start + perPage);

  return (
    <div className={styles.page}>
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
          {chunk.map((row, i) => {
            const index = start + i;
            return (
              <tr key={index}>
                <td className={styles.td}>
                  <input
                    className={styles.input}
                    value={row.surname}
                    onChange={(e) =>
                      updateRow(index, "surname", e.target.value)
                    }
                    aria-label={`Фамилия, строка ${index + 1}`}
                  />
                </td>
                <td className={styles.td}>
                  <input
                    className={styles.input}
                    value={row.name}
                    onChange={(e) => updateRow(index, "name", e.target.value)}
                    aria-label={`Имя, строка ${index + 1}`}
                  />
                </td>
                <td className={styles.td}>
                  <input
                    className={styles.input}
                    value={row.patronymic}
                    onChange={(e) =>
                      updateRow(index, "patronymic", e.target.value)
                    }
                    aria-label={`Отчество, строка ${index + 1}`}
                  />
                </td>
                <td className={styles.td}>
                  <input
                    type="date"
                    className={styles.input}
                    value={row.birthDate}
                    onChange={(e) =>
                      updateRow(index, "birthDate", e.target.value)
                    }
                    aria-label={`Дата рождения, строка ${index + 1}`}
                  />
                </td>
                <td className={styles.td}>
                  <Link
                    href={`/verdicts/${bookKey}/dossier?index=${index}&mode=edit`}
                    className={styles.dossierLink}
                  >
                    Дополнить
                  </Link>
                </td>
                <td className={styles.td}>
                  <Link
                    href={`/verdicts/${bookKey}/dossier?index=${index}`}
                    className={styles.dossierLink}
                  >
                    {row.dossier ? "Посмотреть" : "Создать"}
                  </Link>
                </td>
                <td className={styles.td}>
                  <button
                    type="button"
                    className={styles.rowSaveButton}
                    onClick={() => save(false)}
                  >
                    Сохранить
                  </button>
                </td>
              </tr>
            );
          })}

          {isLast && (
            <tr>
              <td className={styles.td}>
                <input
                  className={styles.input}
                  value={draft.surname}
                  onChange={(e) => updateDraft("surname", e.target.value)}
                  aria-label="Фамилия, новый человек"
                />
              </td>
              <td className={styles.td}>
                <input
                  className={styles.input}
                  value={draft.name}
                  onChange={(e) => updateDraft("name", e.target.value)}
                  aria-label="Имя, новый человек"
                />
              </td>
              <td className={styles.td}>
                <input
                  className={styles.input}
                  value={draft.patronymic}
                  onChange={(e) => updateDraft("patronymic", e.target.value)}
                  aria-label="Отчество, новый человек"
                />
              </td>
              <td className={styles.td}>
                <input
                  type="date"
                  className={styles.input}
                  value={draft.birthDate}
                  onChange={(e) => updateDraft("birthDate", e.target.value)}
                  aria-label="Дата рождения, новый человек"
                />
              </td>
              <td className={styles.td}></td>
              <td className={styles.td}></td>
              <td className={styles.td}>
                <button
                  type="button"
                  className={styles.rowSaveButton}
                  onClick={() => save(true)}
                >
                  Сохранить
                </button>
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className={styles.footer}>
        <span className={styles.status}>
          {status === "saving"
            ? "Сохраняем…"
            : status === "saved"
              ? "Сохранено ✓"
              : status === "error"
                ? "Ошибка сохранения"
                : status === "empty"
                  ? "Введите фамилию или имя"
                  : ""}
        </span>
      </div>
    </div>
  );
}
