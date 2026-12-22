import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import EmbeddedPostgres from 'embedded-postgres'

const databaseDir = resolve('.local/postgres')
const port = 5433
const user = 'starter'
const password = 'local-dev-only'
const database = 'starter'
const databaseUrl = `postgresql://${user}:${password}@127.0.0.1:${port}/${database}`

const postgres = new EmbeddedPostgres({
  databaseDir,
  port,
  user,
  password,
  postgresFlags: ['-c', 'listen_addresses=127.0.0.1'],
})

let child
let shuttingDown = false

function requestShutdown() {
  shuttingDown = true
  child?.kill()
}

process.on('SIGINT', requestShutdown)
process.on('SIGTERM', requestShutdown)

function runPnpm(...args) {
  return new Promise((resolve, reject) => {
    child = spawn('pnpm', args, {
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: 'inherit',
      shell: process.platform === 'win32',
    })
    child.once('error', reject)
    child.once('exit', (code) => {
      child = undefined
      if (code === 0 || shuttingDown) resolve()
      else reject(new Error(`pnpm ${args.join(' ')} failed (exit code ${code})`))
    })
  })
}

async function ensureDatabase() {
  const client = postgres.getPgClient('postgres', '127.0.0.1')
  await client.connect()
  try {
    const { rowCount } = await client.query('select 1 from pg_database where datname = $1', [database])
    if (!rowCount) await client.query(`create database ${client.escapeIdentifier(database)}`)
  } finally {
    await client.end()
  }
}

async function main() {
  if (!existsSync(resolve(databaseDir, 'PG_VERSION'))) {
    await postgres.initialise()
  }
  try {
    await postgres.start()
  } catch (error) {
    throw new Error(`Could not start local PostgreSQL on port ${port}. See the PostgreSQL output above.`, { cause: error })
  }

  try {
    if (!shuttingDown) await ensureDatabase()
    if (!shuttingDown) await runPnpm('db:migrate')
    if (!shuttingDown) await runPnpm('dev')
  } finally {
    await postgres.stop()
  }
}

await main()
