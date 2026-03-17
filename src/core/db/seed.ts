import { SQLiteDatabase } from 'expo-sqlite';
import { format } from 'date-fns';
import { GAME_CONFIG } from '../constants/gameConfig';
import { getExerciseCatalog } from './exerciseCatalog';

const EXERCISE_CATALOG_VERSION = '2026-03-13-v2-media-fix';

const DEFAULT_QUESTS = [
  { id: 'pushups', label: 'Pushups', goal: 100, xpReward: 80 },
  { id: 'situps', label: 'Situps', goal: 100, xpReward: 80 },
  { id: 'run', label: 'Distance Running (km)', goal: 10, xpReward: 120 },
  { id: 'burpees', label: 'Burpees', goal: 50, xpReward: 110 },
];

export const seedDatabase = async (db: SQLiteDatabase): Promise<void> => {
  const today = format(new Date(), 'yyyy-MM-dd');
  const exercises = getExerciseCatalog();

  if (exercises.length < 100) {
    throw new Error(`Exercise catalog too small: expected 100+, got ${exercises.length}`);
  }

  const profileCount = (await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM profiles'));

  if (!profileCount || profileCount.count === 0) {
    await db.runAsync(
      `INSERT INTO profiles
      (id, level, xp, xp_to_next, total_xp, streak, strength, endurance, agility, body_weight_kg, last_active_at)
      VALUES (1, 1, 0, ?, 0, 0, 5, 5, 5, NULL, NULL)`,
      [GAME_CONFIG.baseXpToNextLevel],
    );
  }

  for (const quest of DEFAULT_QUESTS) {
    await db.runAsync(
      `INSERT OR IGNORE INTO quests (id, label, goal, progress, xp_reward, completed_today)
      VALUES (?, ?, ?, 0, ?, 0)`,
      [quest.id, quest.label, quest.goal, quest.xpReward],
    );
  }

  // Remove deprecated quest lines from older app versions.
  await db.runAsync(`DELETE FROM quests WHERE id IN ('squats', 'pullups')`);

  const versionRow = await db.getFirstAsync<{ value: string }>(
    `SELECT value FROM app_meta WHERE key = 'exercise_catalog_version'`,
  );

  if (versionRow?.value !== EXERCISE_CATALOG_VERSION) {
    await db.withTransactionAsync(async () => {
      for (const exercise of exercises) {
        await db.runAsync(
          `INSERT OR REPLACE INTO exercises
          (id, name, muscle_group, equipment, difficulty, instructions, gif_url,
           primary_muscle, secondary_muscles, exercise_type, tips, common_mistakes, gif_preview, thumbnail_image)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            exercise.id,
            exercise.name,
            exercise.primaryMuscle,
            exercise.equipment,
            exercise.difficulty,
            exercise.instructions,
            exercise.gifPreview,
            exercise.primaryMuscle,
            JSON.stringify(exercise.secondaryMuscles),
            exercise.exerciseType,
            exercise.tips,
            exercise.commonMistakes,
            exercise.gifPreview,
            exercise.thumbnailImage,
          ],
        );
      }

      await db.runAsync(
        `INSERT INTO app_meta (key, value)
         VALUES ('exercise_catalog_version', ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        [EXERCISE_CATALOG_VERSION],
      );
    });
  }

  await db.runAsync(
    `INSERT OR IGNORE INTO app_meta (key, value)
     VALUES ('daily_reset_date', ?)` ,
    [today],
  );
};
