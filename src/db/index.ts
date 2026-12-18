import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import path from "node:path";
import * as schema from "./schema";

const dbPath = path.join(process.cwd(), "data", "food-tracker.db");

const sqlite = new Database(dbPath);
// Wait instead of failing when another connection holds the write lock.
// `next build` collects the routes in parallel processes, each of which opens
// this database at module load and asks for WAL - switching the journal mode
// needs an exclusive lock, so without a timeout the losers of that race abort
// the whole build with SQLITE_BUSY ("Failed to collect page data").
sqlite.pragma("busy_timeout = 10000");

// Switching the journal mode needs an exclusive lock, and SQLite reports BUSY
// for it immediately - busy_timeout is bypassed to avoid a deadlock between
// two connections that both want to switch. Observed in the container build
// (v1.1.1 tag run): one of the three page-data workers lost that race while
// the same commit passed on main. WAL is persistent in the file, so only
// switch when it is not active yet, and treat a lost race as success if the
// winner left the database in WAL mode.
function enableWal() {
  if (sqlite.pragma("journal_mode", { simple: true }) === "wal") return;
  try {
    sqlite.pragma("journal_mode = WAL");
  } catch (error) {
    const busy = (error as { code?: string }).code === "SQLITE_BUSY";
    if (!busy || sqlite.pragma("journal_mode", { simple: true }) !== "wal") throw error;
  }
}
enableWal();

export const db = drizzle(sqlite, { schema });
