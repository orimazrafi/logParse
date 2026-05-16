/** Runs db/schema.sql on startup (CREATE TABLE IF NOT EXISTS, indexes). */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { pool } from './pool.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/** Applies db/schema.sql on startup (idempotent CREATE TABLE / indexes). */
export async function ensureSchema(): Promise<void> {
  const schemaPath = path.resolve(__dirname, '../../db/schema.sql')
  const sql = fs.readFileSync(schemaPath, 'utf8')
  await pool.query(sql)
}
