import { NextResponse } from "next/server";
import { db } from "../../../lib/db";


const ND = "нет данных";

// создание нового человека
export async function POST(req) {
  const b = await req.json();
  if (!b.bookKey) {
    return NextResponse.json({ error: "bookKey обязателен" }, { status: 400 });
  }
  const { rows } = await db.query(
    `INSERT INTO people (book_key, surname, name, patronymic, birth_date, dossier, comment)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [
      b.bookKey,
      b.surname?.trim() || ND,
      b.name?.trim() || ND,
      b.patronymic?.trim() || ND,
      b.birthDate || null,
      b.dossier?.trim() || ND,
      b.comment?.trim() || "",
    ],
  );
  return NextResponse.json({ person: rows[0] });
}

// обновление существующего: незаданные поля не трогаем
export async function PUT(req) {
  const b = await req.json();
  if (!b.id) {
    return NextResponse.json({ error: "id обязателен" }, { status: 400 });
  }
  const { rows } = await db.query(
    `UPDATE people SET
       surname    = COALESCE(NULLIF($2, ''), surname),
       name       = COALESCE(NULLIF($3, ''), name),
       patronymic = COALESCE(NULLIF($4, ''), patronymic),
       birth_date = COALESCE($5, birth_date),
       dossier    = COALESCE(NULLIF($6, ''), dossier),
       comment    = COALESCE($7, comment)
     WHERE id = $1 RETURNING *`,
    [
      b.id,
      b.surname?.trim() || null,
      b.name?.trim() || null,
      b.patronymic?.trim() || null,
      b.birthDate || null,
      b.dossier ?? null,
      b.comment ?? null,
    ],
  );
  if (rows.length === 0) {
    return NextResponse.json({ error: "не найден" }, { status: 404 });
  }
  return NextResponse.json({ person: rows[0] });
}
