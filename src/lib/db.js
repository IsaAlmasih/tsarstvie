import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 8000,
});

function isNetworkError(e) {
  const code = e.code || "";
  const msg = String(e.message || "");
  return (
    code === "ECONNRESET" ||
    code === "ECONNREFUSED" ||
    code === "ETIMEDOUT" ||
    code === "ENOTFOUND" ||
    msg.includes("Connection terminated") ||
    msg.includes("attempt timeout")
  );
}

export const db = {
  query: async (text, params) => {
    let lastError;
    for (let i = 1; i <= 5; i++) {
      try {
        const res = await Promise.race([
          pool.query(text, params),
          new Promise((_, rej) =>
            setTimeout(
              () =>
                rej(
                  Object.assign(new Error("attempt timeout"), {
                    code: "ETIMEDOUT",
                  }),
                ),
              8000,
            ),
          ),
        ]);
        return { rows: res.rows, rowCount: res.rowCount };
      } catch (e) {
        lastError = e;
        if (!isNetworkError(e)) throw e; // ошибки SQL не повторяем
        await new Promise((r) => setTimeout(r, Math.min(500 * i, 3000)));
      }
    }
    throw lastError;
  },
};
