import { SQLiteDatabase } from 'expo-sqlite';

export const runMigrations = async (db: SQLiteDatabase): Promise<void> => {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY NOT NULL,
      level INTEGER NOT NULL,
      xp INTEGER NOT NULL,
      xp_to_next INTEGER NOT NULL,
      total_xp INTEGER NOT NULL,
      streak INTEGER NOT NULL,
      strength INTEGER NOT NULL,
      endurance INTEGER NOT NULL,
      agility INTEGER NOT NULL,
      body_weight_kg REAL,
      last_active_at TEXT
    );

    CREATE TABLE IF NOT EXISTS quests (
      id TEXT PRIMARY KEY NOT NULL,
      label TEXT NOT NULL,
      goal INTEGER NOT NULL,
      progress INTEGER NOT NULL,
      xp_reward INTEGER NOT NULL,
      completed_today INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS exercises (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      muscle_group TEXT NOT NULL,
      equipment TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      instructions TEXT NOT NULL,
      gif_url TEXT NOT NULL,
      primary_muscle TEXT NOT NULL DEFAULT 'General',
      secondary_muscles TEXT NOT NULL DEFAULT '[]',
      exercise_type TEXT NOT NULL DEFAULT 'Strength',
      tips TEXT NOT NULL DEFAULT '',
      common_mistakes TEXT NOT NULL DEFAULT '',
      gif_preview TEXT NOT NULL DEFAULT '',
      thumbnail_image TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS plan_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      sets INTEGER NOT NULL,
      reps INTEGER NOT NULL,
      rest_seconds INTEGER NOT NULL,
      source TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (exercise_id) REFERENCES exercises(id)
    );

    CREATE TABLE IF NOT EXISTS workout_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exercise_id TEXT NOT NULL,
      day TEXT NOT NULL,
      completed_sets INTEGER NOT NULL,
      xp_earned INTEGER NOT NULL,
      completed_at TEXT NOT NULL,
      FOREIGN KEY (exercise_id) REFERENCES exercises(id)
    );

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bodyweight_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      weight_kg REAL NOT NULL,
      recorded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS personal_records (
      exercise_id TEXT PRIMARY KEY NOT NULL,
      best_set_reps INTEGER NOT NULL,
      best_volume INTEGER NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (exercise_id) REFERENCES exercises(id)
    );

    CREATE INDEX IF NOT EXISTS idx_exercises_name ON exercises(name);
    CREATE INDEX IF NOT EXISTS idx_exercises_primary_muscle ON exercises(primary_muscle);
    CREATE INDEX IF NOT EXISTS idx_exercises_equipment ON exercises(equipment);
    CREATE INDEX IF NOT EXISTS idx_exercises_difficulty ON exercises(difficulty);
    CREATE INDEX IF NOT EXISTS idx_exercises_type ON exercises(exercise_type);
  `);

  const tableInfo = await db.getAllAsync<{ name: string }>('PRAGMA table_info(exercises)');
  const columns = new Set(tableInfo.map((item) => item.name));

  const ensureColumn = async (name: string, sqlType: string, defaultValue: string) => {
    if (columns.has(name)) return;
    await db.execAsync(`ALTER TABLE exercises ADD COLUMN ${name} ${sqlType} NOT NULL DEFAULT ${defaultValue};`);
  };

  await ensureColumn('primary_muscle', 'TEXT', "'General'");
  await ensureColumn('secondary_muscles', 'TEXT', "'[]'");
  await ensureColumn('exercise_type', 'TEXT', "'Strength'");
  await ensureColumn('tips', 'TEXT', "''");
  await ensureColumn('common_mistakes', 'TEXT', "''");
  await ensureColumn('gif_preview', 'TEXT', "''");
  await ensureColumn('thumbnail_image', 'TEXT', "''");

  await db.execAsync(`
    UPDATE exercises
    SET
      primary_muscle = CASE WHEN TRIM(primary_muscle) = '' THEN muscle_group ELSE primary_muscle END,
      gif_preview = CASE WHEN TRIM(gif_preview) = '' THEN gif_url ELSE gif_preview END,
      thumbnail_image = CASE WHEN TRIM(thumbnail_image) = '' THEN gif_url ELSE thumbnail_image END
  `);
};
