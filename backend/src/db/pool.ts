/** Shared Postgres connection pool. */
import pg from 'pg'
import { DATABASE_URL } from '../config.js'

const { Pool } = pg

export const pool = new Pool({ connectionString: DATABASE_URL })

export async function checkDbConnection(): Promise<void> {
  await pool.query('SELECT 1')
}
