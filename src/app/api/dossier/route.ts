import { NextResponse } from "next/server";
import { db } from "../../../lib/db";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const book = searchParams.get("book");
  if (!book) {
    return NextResponse.json({ error: "book required" }, { status: 400 });
  }
  const { rows } = await db.query(
    `SELECT people FROM dossiers WHERE book_key = $1 LIMIT 1`,
    [book],
  );
  return NextResponse.json({
    people: Array.isArray(rows[0]?.people) ? rows[0].people : [],
  });
}

export async function POST(request) {
  const body = await request.json();
  const book = body?.book;
  const people = body?.people;

  if (!book || !Array.isArray(people)) {
    return NextResponse.json(
      { error: "book and people required" },
      { status: 400 },
    );
  }

  try {
    await db.query(
      `INSERT INTO dossiers (book_key, people)
       VALUES ($1, $2::jsonb)
       ON CONFLICT (book_key)
       DO UPDATE SET people = $2::jsonb`,
      [book, JSON.stringify(people)],
    );
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("dossier save failed", e);
    return NextResponse.json({ error: "save failed" }, { status: 500 });
  }
}
