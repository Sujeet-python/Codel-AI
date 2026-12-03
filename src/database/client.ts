import * as SQLite from "expo-sqlite";

let databaseInstance: SQLite.SQLiteDatabase | undefined;

async function ensureColumn(
  database: SQLite.SQLiteDatabase,
  table: string,
  column: string,
  definition: string,
) {
  const columns = await database.getAllAsync<{ name: string }>("PRAGMA table_info(" + table + ")");
  if (!columns.some((item) => item.name === column)) {
    await database.execAsync("ALTER TABLE " + table + " ADD COLUMN " + column + " " + definition);
  }
}

export async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (databaseInstance) return databaseInstance;

  const database = await SQLite.openDatabaseAsync("codel-ai.db");
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS project_files (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      path TEXT NOT NULL,
      content TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(project_id, path)
    );
    CREATE TABLE IF NOT EXISTS preferences (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS file_versions (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      path TEXT NOT NULL,
      content TEXT NOT NULL,
      reason TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS usage_records (
      id TEXT PRIMARY KEY,
      conversation_id TEXT,
      project_id TEXT,
      provider TEXT NOT NULL,
      model TEXT NOT NULL,
      input_tokens INTEGER,
      output_tokens INTEGER,
      total_tokens INTEGER,
      estimated_cost REAL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS task_runs (
      id TEXT PRIMARY KEY,
      conversation_id TEXT,
      project_id TEXT,
      task_type TEXT NOT NULL,
      status TEXT NOT NULL,
      summary TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  await ensureColumn(database, "messages", "status", "TEXT NOT NULL DEFAULT 'complete'");
  await ensureColumn(database, "messages", "provider", "TEXT");
  await ensureColumn(database, "messages", "model", "TEXT");
  await ensureColumn(database, "messages", "usage_json", "TEXT");
  await ensureColumn(database, "projects", "summary", "TEXT");
  await ensureColumn(database, "projects", "project_type", "TEXT");

  await database.runAsync(
    "INSERT OR IGNORE INTO schema_migrations(version, applied_at) VALUES(1, ?)",
    [new Date().toISOString()],
  );

  databaseInstance = database;
  return database;
}

export async function database(): Promise<SQLite.SQLiteDatabase> {
  return databaseInstance ?? initializeDatabase();
}
