import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

function getPool(): Pool {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
  }
  if (!globalForDb.__arenaNextJsPostgresqlPool) {
    globalForDb.__arenaNextJsPostgresqlPool = new Pool({
      connectionString: databaseUrl,
    });
  }
  return globalForDb.__arenaNextJsPostgresqlPool;
}

const createDb = () => drizzle(getPool());
let _db: ReturnType<typeof createDb> | undefined;

export const pool = new Proxy({} as Pool, {
  get(_target, prop) {
    const real = getPool() as any;
    const value = real[prop];
    return typeof value === "function" ? value.bind(real) : value;
  },
});

export const db = new Proxy({} as ReturnType<typeof createDb>, {
  get(_target, prop) {
    if (!_db) _db = createDb();
    const real = _db as any;
    const value = real[prop];
    return typeof value === "function" ? value.bind(real) : value;
  },
});
