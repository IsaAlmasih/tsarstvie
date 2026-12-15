import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
const rows = await sql`SELECT 1 AS ok`;
console.log("Соединение работает:", rows);
