import { Pool } from 'pg';

if (!process.env.DB_USER || !process.env.DB_PASSWORD || !process.env.DB_NAME) {
  throw new Error("❌ Database environment variables are missing. Check .env.local file.");
}

const globalForPool = global as unknown as {
  pool: Pool | undefined;
};

export const pool =
  globalForPool.pool ??
  new Pool({
    user: process.env.DB_USER,
    host: 'localhost',
    database: process.env.DB_NAME,
    password: String(process.env.DB_PASSWORD),
    port: 5432,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPool.pool = pool;
}

export default pool;
