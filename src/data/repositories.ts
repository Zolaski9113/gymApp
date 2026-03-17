import { getDb } from '../core/db/client';
import { getRemoteExerciseCatalog, isExerciseDbConfigured } from './exerciseDbApi';
import {
  BodyweightLog,
  ExerciseCatalogResult,
  ExerciseFilterOptions,
  ExerciseQueryFilters,
  PlanEntry,
  PersonalRecord,
  QuestTask,
  UserProfile,
  Exercise,
  WorkoutLog,
} from '../types/models';
import { WeekDay } from '../core/constants/gameConfig';

const DEFAULT_EXERCISE_FILTERS: ExerciseQueryFilters = {
  search: '',
  primaryMuscle: 'All',
  equipment: 'All',
  difficulty: 'All',
  exerciseType: 'All',
};

export const appMetaRepository = {
  async getValue(key: string): Promise<string | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM app_meta WHERE key = ?', [key]);
    return row?.value ?? null;
  },

  async setValue(key: string, value: string): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO app_meta (key, value)
       VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [key, value],
    );
  },
};

export const profileRepository = {
  async get(): Promise<UserProfile> {
    const db = await getDb();
    const row = await db.getFirstAsync<any>('SELECT * FROM profiles WHERE id = 1');
    return {
      id: row.id,
      level: row.level,
      xp: row.xp,
      xpToNext: row.xp_to_next,
      totalXp: row.total_xp,
      streak: row.streak,
      strength: row.strength,
      endurance: row.endurance,
      agility: row.agility,
      bodyWeightKg: row.body_weight_kg,
      lastActiveAt: row.last_active_at,
    };
  },

  async update(profile: UserProfile): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `UPDATE profiles
       SET level = ?, xp = ?, xp_to_next = ?, total_xp = ?, streak = ?,
           strength = ?, endurance = ?, agility = ?, body_weight_kg = ?, last_active_at = ?
       WHERE id = 1`,
      [
        profile.level,
        profile.xp,
        profile.xpToNext,
        profile.totalXp,
        profile.streak,
        profile.strength,
        profile.endurance,
        profile.agility,
        profile.bodyWeightKg,
        profile.lastActiveAt,
      ],
    );
  },
};

export const questRepository = {
  async list(): Promise<QuestTask[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<any>('SELECT * FROM quests ORDER BY label ASC');
    return rows.map((row) => ({
      id: row.id,
      label: row.label,
      goal: row.goal,
      progress: row.progress,
      xpReward: row.xp_reward,
      completedToday: Boolean(row.completed_today),
    }));
  },

  async updateProgress(id: string, progress: number, completedToday: boolean): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE quests SET progress = ?, completed_today = ? WHERE id = ?', [
      progress,
      completedToday ? 1 : 0,
      id,
    ]);
  },

  async updateGoalAndReward(id: string, goal: number, xpReward: number): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE quests SET goal = ?, xp_reward = ? WHERE id = ?', [goal, xpReward, id]);
  },

  async resetDaily(): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE quests SET progress = 0, completed_today = 0');
  },
};

export const exerciseRepository = {
  async loadCatalog(filters: ExerciseQueryFilters): Promise<ExerciseCatalogResult> {
    if (isExerciseDbConfigured()) {
      try {
        return await getRemoteExerciseCatalog(filters);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown ExerciseDB API error';
        return {
          exercises: await listLocalExercises(filters),
          filterOptions: await getLocalFilterOptions(),
          source: 'local',
          notice: `ExerciseDB live sync failed (${message}). Using the offline catalog instead.`,
        };
      }
    }

    return {
      exercises: await listLocalExercises(filters),
      filterOptions: await getLocalFilterOptions(),
      source: 'local',
      notice: 'ExerciseDB API is not configured. Add EXPO_PUBLIC_EXERCISEDB_API_KEY to enable live exercises and media.',
    };
  },

  async list(filters: ExerciseQueryFilters): Promise<Exercise[]> {
    const result = await this.loadCatalog(filters);
    return result.exercises;
  },

  async getFilterOptions(): Promise<ExerciseFilterOptions> {
    const result = await this.loadCatalog(DEFAULT_EXERCISE_FILTERS);
    return result.filterOptions;
  },
};

const listLocalExercises = async (filters: ExerciseQueryFilters): Promise<Exercise[]> => {
    const {
      search,
      primaryMuscle,
      equipment,
      difficulty,
      exerciseType,
    } = filters;

    const db = await getDb();
    const rows = await db.getAllAsync<any>(
      `SELECT * FROM exercises
       WHERE (
         LOWER(name) LIKE LOWER(?)
         OR LOWER(primary_muscle) LIKE LOWER(?)
         OR LOWER(equipment) LIKE LOWER(?)
       )
         AND (? = 'All' OR primary_muscle = ?)
         AND (? = 'All' OR equipment = ?)
         AND (? = 'All' OR difficulty = ?)
         AND (? = 'All' OR exercise_type = ?)
       ORDER BY name ASC`,
      [
        `%${search}%`,
        `%${search}%`,
        `%${search}%`,
        primaryMuscle,
        primaryMuscle,
        equipment,
        equipment,
        difficulty,
        difficulty,
        exerciseType,
        exerciseType,
      ],
    );

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      primaryMuscle: row.primary_muscle,
      secondaryMuscles: JSON.parse(row.secondary_muscles || '[]'),
      equipment: row.equipment,
      difficulty: row.difficulty,
      exerciseType: row.exercise_type,
      instructions: row.instructions,
      tips: row.tips,
      commonMistakes: row.common_mistakes,
      gifPreview: row.gif_preview,
      thumbnailImage: row.thumbnail_image,
      overview: undefined,
      videoPreviewUrl: null,
      keywords: [],
      source: 'local',
    }));
};

const getLocalFilterOptions = async (): Promise<ExerciseFilterOptions> => {
  const db = await getDb();
  const [muscles, equipment, difficulties, types] = await Promise.all([
    db.getAllAsync<{ value: string }>('SELECT DISTINCT primary_muscle as value FROM exercises ORDER BY value'),
    db.getAllAsync<{ value: string }>('SELECT DISTINCT equipment as value FROM exercises ORDER BY value'),
    db.getAllAsync<{ value: string }>('SELECT DISTINCT difficulty as value FROM exercises ORDER BY value'),
    db.getAllAsync<{ value: string }>('SELECT DISTINCT exercise_type as value FROM exercises ORDER BY value'),
  ]);

  return {
    primaryMuscles: ['All', ...muscles.map((row) => row.value)],
    equipment: ['All', ...equipment.map((row) => row.value)],
    difficulties: ['All', ...difficulties.map((row) => row.value)],
    exerciseTypes: ['All', ...types.map((row) => row.value)],
  };
};

export const plannerRepository = {
  async listEntries(): Promise<PlanEntry[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<any>(
      `SELECT p.id, p.day, p.exercise_id, p.sets, p.reps, p.rest_seconds, p.source,
              COALESCE(e.name, REPLACE(p.exercise_id, '_', ' ')) as exercise_name
       FROM plan_entries p
       LEFT JOIN exercises e ON p.exercise_id = e.id
       ORDER BY p.day, p.id`,
    );

    return rows.map((row) => ({
      id: row.id,
      day: row.day,
      exerciseId: row.exercise_id,
      exerciseName: row.exercise_name,
      sets: row.sets,
      reps: row.reps,
      restSeconds: row.rest_seconds,
      source: row.source,
    }));
  },

  async addEntry(entry: Omit<PlanEntry, 'id' | 'exerciseName'>): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO plan_entries (day, exercise_id, sets, reps, rest_seconds, source)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [entry.day, entry.exerciseId, entry.sets, entry.reps, entry.restSeconds, entry.source],
    );
  },

  async replaceAll(entries: Omit<PlanEntry, 'id' | 'exerciseName'>[]): Promise<void> {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM plan_entries');
      for (const entry of entries) {
        await db.runAsync(
          `INSERT INTO plan_entries (day, exercise_id, sets, reps, rest_seconds, source)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [entry.day, entry.exerciseId, entry.sets, entry.reps, entry.restSeconds, entry.source],
        );
      }
    });
  },

  async moveEntry(entryId: number, targetDay: WeekDay): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE plan_entries SET day = ? WHERE id = ?', [targetDay, entryId]);
  },
};

export const workoutRepository = {
  async addLog(input: {
    exerciseId: string;
    day: WeekDay;
    completedSets: number;
    xpEarned: number;
    completedAt: string;
  }): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO workout_logs (exercise_id, day, completed_sets, xp_earned, completed_at)
       VALUES (?, ?, ?, ?, ?)`,
      [input.exerciseId, input.day, input.completedSets, input.xpEarned, input.completedAt],
    );
  },

  async list(): Promise<WorkoutLog[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<any>(
      `SELECT w.id, w.exercise_id, w.day, w.completed_sets, w.xp_earned, w.completed_at, e.name as exercise_name
       FROM workout_logs w
       INNER JOIN exercises e ON w.exercise_id = e.id
       ORDER BY w.completed_at DESC
       LIMIT 120`,
    );

    return rows.map((row) => ({
      id: row.id,
      exerciseId: row.exercise_id,
      exerciseName: row.exercise_name,
      day: row.day,
      completedSets: row.completed_sets,
      xpEarned: row.xp_earned,
      completedAt: row.completed_at,
    }));
  },

  async clearAll(): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM workout_logs');
  },
};

export const bodyweightRepository = {
  async addEntry(weightKg: number, recordedAt: string): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO bodyweight_logs (weight_kg, recorded_at)
       VALUES (?, ?)`,
      [weightKg, recordedAt],
    );
  },

  async list(limit = 30): Promise<BodyweightLog[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<any>(
      `SELECT id, weight_kg, recorded_at
       FROM bodyweight_logs
       ORDER BY recorded_at DESC
       LIMIT ?`,
      [limit],
    );

    return rows.map((row) => ({
      id: row.id,
      weightKg: row.weight_kg,
      recordedAt: row.recorded_at,
    }));
  },

  async clearAll(): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM bodyweight_logs');
  },
};

export const personalRecordRepository = {
  async upsert(exerciseId: string, reps: number, sets: number, updatedAt: string): Promise<void> {
    const db = await getDb();
    const current = await db.getFirstAsync<{ best_set_reps: number; best_volume: number }>(
      `SELECT best_set_reps, best_volume
       FROM personal_records
       WHERE exercise_id = ?`,
      [exerciseId],
    );

    const volume = reps * sets;
    const bestSetReps = Math.max(current?.best_set_reps ?? 0, reps);
    const bestVolume = Math.max(current?.best_volume ?? 0, volume);

    await db.runAsync(
      `INSERT INTO personal_records (exercise_id, best_set_reps, best_volume, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(exercise_id) DO UPDATE
       SET best_set_reps = excluded.best_set_reps,
           best_volume = excluded.best_volume,
           updated_at = excluded.updated_at`,
      [exerciseId, bestSetReps, bestVolume, updatedAt],
    );
  },

  async list(): Promise<PersonalRecord[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<any>(
      `SELECT p.exercise_id, p.best_set_reps, p.best_volume, p.updated_at, e.name as exercise_name
       FROM personal_records p
       INNER JOIN exercises e ON e.id = p.exercise_id
       ORDER BY p.best_volume DESC`,
    );

    return rows.map((row) => ({
      exerciseId: row.exercise_id,
      exerciseName: row.exercise_name,
      bestSetReps: row.best_set_reps,
      bestVolume: row.best_volume,
      updatedAt: row.updated_at,
    }));
  },

  async clearAll(): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM personal_records');
  },
};
