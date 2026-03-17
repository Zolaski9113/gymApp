import { SQLiteDatabase, openDatabaseAsync } from 'expo-sqlite';
import { runMigrations } from './migrations';
import { seedDatabase } from './seed';

let dbPromise: Promise<SQLiteDatabase> | null = null;

export const getDb = async (): Promise<SQLiteDatabase> => {
  if (!dbPromise) {
    dbPromise = openDatabaseAsync('solo_fitness.db');
  }
  return dbPromise;
};

export const initializeDatabase = async (): Promise<void> => {
  const db = await getDb();
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await runMigrations(db);
  await seedDatabase(db);
};
