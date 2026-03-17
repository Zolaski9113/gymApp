import { create } from 'zustand';
import { format, formatISO, isSameDay, parseISO, subDays } from 'date-fns';
import { initializeDatabase } from '../core/db/client';
import { GAME_CONFIG, WEEK_DAYS, WeekDay } from '../core/constants/gameConfig';
import {
  appMetaRepository,
  bodyweightRepository,
  exerciseRepository,
  plannerRepository,
  personalRecordRepository,
  profileRepository,
  questRepository,
  workoutRepository,
} from '../data/repositories';
import {
  BodyweightLog,
  Exercise,
  ExerciseCatalogSource,
  ExerciseFilterOptions,
  PersonalRecord,
  PlanEntry,
  QuestTask,
  UserProfile,
  WorkoutLog,
} from '../types/models';
import { generateProgram, getBalancedWorkoutDays, ProgramStyle } from '../features/programs/programGenerator';

type FeedbackEvent = {
  id: string;
  title: string;
  subtitle?: string;
};

const QUEST_BASELINES: Record<string, { goal: number; xpReward: number; min: number; max: number; step: number }> = {
  pushups: { goal: 100, xpReward: 80, min: 10, max: 300, step: 5 },
  situps: { goal: 100, xpReward: 80, min: 10, max: 300, step: 5 },
  run: { goal: 10, xpReward: 120, min: 1, max: 42, step: 1 },
  burpees: { goal: 50, xpReward: 110, min: 5, max: 200, step: 5 },
};

const scaleQuestXp = (questId: string, goal: number): number => {
  const baseline = QUEST_BASELINES[questId];
  if (!baseline) {
    return Math.max(30, Math.round((goal / 10) * 8));
  }

  const ratio = goal / baseline.goal;
  const scaled = Math.round(baseline.xpReward * Math.pow(ratio, 0.9));
  return Math.max(25, Math.min(350, scaled));
};

const clampQuestGoal = (questId: string, goal: number): number => {
  const baseline = QUEST_BASELINES[questId];
  if (!baseline) return Math.max(1, Math.round(goal));
  return Math.max(baseline.min, Math.min(baseline.max, Math.round(goal / baseline.step) * baseline.step));
};

type StoreState = {
  isBootstrapped: boolean;
  profile: UserProfile | null;
  quests: QuestTask[];
  exercises: Exercise[];
  plannerEntries: PlanEntry[];
  workoutLogs: WorkoutLog[];
  bodyweightLogs: BodyweightLog[];
  personalRecords: PersonalRecord[];
  exerciseSearch: string;
  isExercisesLoading: boolean;
  exerciseSource: ExerciseCatalogSource;
  exerciseSourceNotice: string | null;
  selectedPrimaryMuscle: string;
  selectedEquipment: string;
  selectedDifficulty: string;
  selectedExerciseType: string;
  exerciseFilterOptions: ExerciseFilterOptions;
  selectedWorkoutDay: WeekDay;
  levelUpQueue: number[];
  feedbackEvents: FeedbackEvent[];
  initialize: () => Promise<void>;
  refreshExercises: () => Promise<void>;
  setExerciseSearch: (value: string) => Promise<void>;
  setSelectedPrimaryMuscle: (value: string) => Promise<void>;
  setSelectedEquipment: (value: string) => Promise<void>;
  setSelectedDifficulty: (value: string) => Promise<void>;
  setSelectedExerciseType: (value: string) => Promise<void>;
  gainXp: (amount: number) => Promise<void>;
  incrementQuest: (questId: string, amount: number) => Promise<void>;
  updateQuestTarget: (questId: string, goal: number) => Promise<void>;
  addExerciseToDay: (
    day: WeekDay,
    exerciseId: string,
    params: { sets: number; reps: number; restSeconds: number },
  ) => Promise<void>;
  generateWeeklyProgram: (dayCount: number, style: ProgramStyle) => Promise<void>;
  clearWeeklyProgram: () => Promise<void>;
  resetPlayerStats: () => Promise<void>;
  movePlannerEntry: (entryId: number, targetDay: WeekDay) => Promise<void>;
  completeExercise: (entry: PlanEntry) => Promise<void>;
  logBodyweight: (weightKg: number) => Promise<void>;
  setWorkoutDay: (day: WeekDay) => void;
  clearLevelUp: () => void;
  pushFeedbackEvent: (title: string, subtitle?: string) => void;
  consumeFeedbackEvent: () => void;
};

const xpToNext = (level: number): number => {
  return Math.floor(GAME_CONFIG.baseXpToNextLevel * Math.pow(GAME_CONFIG.xpGrowthFactor, level - 1));
};

const statBoost = (profile: UserProfile): UserProfile => ({
  ...profile,
  strength: profile.strength + 1,
  endurance: profile.endurance + 1,
  agility: profile.agility + 1,
});

const formatDayKey = (dateValue: Date) => format(dateValue, 'yyyy-MM-dd');

const isYesterday = (dateValue: Date): boolean => {
  return isSameDay(dateValue, subDays(new Date(), 1));
};

let initializePromise: Promise<void> | null = null;

export const useAppStore = create<StoreState>((set, get) => ({
  isBootstrapped: false,
  profile: null,
  quests: [],
  exercises: [],
  plannerEntries: [],
  workoutLogs: [],
  bodyweightLogs: [],
  personalRecords: [],
  exerciseSearch: '',
  isExercisesLoading: false,
  exerciseSource: 'local',
  exerciseSourceNotice: null,
  selectedPrimaryMuscle: 'All',
  selectedEquipment: 'All',
  selectedDifficulty: 'All',
  selectedExerciseType: 'All',
  exerciseFilterOptions: {
    primaryMuscles: ['All'],
    equipment: ['All'],
    difficulties: ['All'],
    exerciseTypes: ['All'],
  },
  selectedWorkoutDay: WEEK_DAYS[0],
  levelUpQueue: [],
  feedbackEvents: [],

  initialize: async () => {
    if (get().isBootstrapped) return;
    if (initializePromise) {
      await initializePromise;
      return;
    }

    set({ isExercisesLoading: true });

    initializePromise = (async () => {
      await initializeDatabase();

      const today = formatDayKey(new Date());
      const lastResetDate = await appMetaRepository.getValue('daily_reset_date');
      if (lastResetDate !== today) {
        await questRepository.resetDaily();
        await appMetaRepository.setValue('daily_reset_date', today);
      }

      const [
        profile,
        quests,
        exerciseCatalog,
        plannerEntries,
        workoutLogs,
        bodyweightLogs,
        personalRecords,
      ] = await Promise.all([
        profileRepository.get(),
        questRepository.list(),
        exerciseRepository.loadCatalog({
          search: '',
          primaryMuscle: 'All',
          equipment: 'All',
          difficulty: 'All',
          exerciseType: 'All',
        }),
        plannerRepository.listEntries(),
        workoutRepository.list(),
        bodyweightRepository.list(),
        personalRecordRepository.list(),
      ]);

      set({
        profile,
        quests,
        exerciseFilterOptions: exerciseCatalog.filterOptions,
        exercises: exerciseCatalog.exercises,
        exerciseSource: exerciseCatalog.source,
        exerciseSourceNotice: exerciseCatalog.notice,
        plannerEntries,
        workoutLogs,
        bodyweightLogs,
        personalRecords,
        isExercisesLoading: false,
        isBootstrapped: true,
      });
    })();

    try {
      await initializePromise;
    } finally {
      initializePromise = null;
    }
  },

  refreshExercises: async () => {
    const {
      exerciseSearch,
      selectedPrimaryMuscle,
      selectedEquipment,
      selectedDifficulty,
      selectedExerciseType,
    } = get();

    set({ isExercisesLoading: true });

    const catalog = await exerciseRepository.loadCatalog({
      search: exerciseSearch,
      primaryMuscle: selectedPrimaryMuscle,
      equipment: selectedEquipment,
      difficulty: selectedDifficulty,
      exerciseType: selectedExerciseType,
    });
    set({
      exercises: catalog.exercises,
      exerciseFilterOptions: catalog.filterOptions,
      exerciseSource: catalog.source,
      exerciseSourceNotice: catalog.notice,
      isExercisesLoading: false,
    });
  },

  setExerciseSearch: async (value) => {
    set({ exerciseSearch: value });
    await get().refreshExercises();
  },

  setSelectedPrimaryMuscle: async (value) => {
    set({ selectedPrimaryMuscle: value });
    await get().refreshExercises();
  },

  setSelectedEquipment: async (value) => {
    set({ selectedEquipment: value });
    await get().refreshExercises();
  },

  setSelectedDifficulty: async (value) => {
    set({ selectedDifficulty: value });
    await get().refreshExercises();
  },

  setSelectedExerciseType: async (value) => {
    set({ selectedExerciseType: value });
    await get().refreshExercises();
  },

  gainXp: async (amount) => {
    const current = get().profile;
    if (!current) return;

    let level = current.level;
    let xp = current.xp + amount;
    let xpThreshold = current.xpToNext;
    let updated: UserProfile = {
      ...current,
      totalXp: current.totalXp + amount,
      lastActiveAt: formatISO(new Date()),
    };

    if (!current.lastActiveAt) {
      updated.streak = 1;
    } else {
      const lastActiveDate = parseISO(current.lastActiveAt);
      if (isSameDay(lastActiveDate, new Date())) {
        updated.streak = current.streak;
      } else if (isYesterday(lastActiveDate)) {
        updated.streak = current.streak + 1;
      } else {
        updated.streak = 1;
      }
    }

    const queue: number[] = [];

    while (xp >= xpThreshold) {
      xp -= xpThreshold;
      level += 1;
      xpThreshold = xpToNext(level);
      updated = statBoost(updated);
      queue.push(level);
      get().pushFeedbackEvent('LEVEL UP', `Level ${level} achieved`);
    }

    updated = {
      ...updated,
      level,
      xp,
      xpToNext: xpThreshold,
    };

    await profileRepository.update(updated);
    set((state) => ({
      profile: updated,
      levelUpQueue: [...state.levelUpQueue, ...queue],
    }));
  },

  incrementQuest: async (questId, amount) => {
    const quests = get().quests;
    const quest = quests.find((item) => item.id === questId);
    if (!quest) return;

    const progress = Math.min(quest.goal, quest.progress + amount);
    const completedToday = progress >= quest.goal;
    const wasCompleted = quest.completedToday;

    await questRepository.updateProgress(questId, progress, completedToday);

    const next = quests.map((item) =>
      item.id === questId ? { ...item, progress, completedToday } : item,
    );
    set({ quests: next });

    if (completedToday && !wasCompleted) {
      get().pushFeedbackEvent('QUEST COMPLETE', `${quest.label} cleared`);
      await get().gainXp(quest.xpReward + GAME_CONFIG.xpPerQuestCompletion);
    }
  },

  updateQuestTarget: async (questId, goal) => {
    const current = get().quests.find((quest) => quest.id === questId);
    if (!current) return;

    const clampedGoal = clampQuestGoal(questId, goal);
    const scaledXp = scaleQuestXp(questId, clampedGoal);
    const progress = Math.min(current.progress, clampedGoal);
    const completedToday = progress >= clampedGoal;

    await questRepository.updateGoalAndReward(questId, clampedGoal, scaledXp);
    await questRepository.updateProgress(questId, progress, completedToday);

    const quests = get().quests.map((quest) =>
      quest.id === questId
        ? {
            ...quest,
            goal: clampedGoal,
            xpReward: scaledXp,
            progress,
            completedToday,
          }
        : quest,
    );

    set({ quests });
    get().pushFeedbackEvent('QUEST UPDATED', `${current.label}: target ${clampedGoal}`);
  },

  addExerciseToDay: async (day, exerciseId, params) => {
    await plannerRepository.addEntry({
      day,
      exerciseId,
      sets: params.sets,
      reps: params.reps,
      restSeconds: params.restSeconds,
      source: 'manual',
    });
    const plannerEntries = await plannerRepository.listEntries();
    set({ plannerEntries });
  },

  generateWeeklyProgram: async (dayCount, style) => {
    const selectedDays = getBalancedWorkoutDays(dayCount);
    const allExercises = await exerciseRepository.list({
      search: '',
      primaryMuscle: 'All',
      equipment: 'All',
      difficulty: 'All',
      exerciseType: 'All',
    });

    const generated = generateProgram(selectedDays, style, allExercises);
    await plannerRepository.replaceAll(generated);
    const plannerEntries = await plannerRepository.listEntries();
    set({ plannerEntries });
  },

  clearWeeklyProgram: async () => {
    await plannerRepository.replaceAll([]);
    const plannerEntries = await plannerRepository.listEntries();
    set({ plannerEntries });
    get().pushFeedbackEvent('PROGRAM RESET', 'Weekly planner cleared');
  },

  resetPlayerStats: async () => {
    const profile = get().profile;
    if (!profile) return;

    await Promise.all([
      workoutRepository.clearAll(),
      bodyweightRepository.clearAll(),
      personalRecordRepository.clearAll(),
      questRepository.resetDaily(),
    ]);

    const resetProfile: UserProfile = {
      ...profile,
      level: 1,
      xp: 0,
      xpToNext: GAME_CONFIG.baseXpToNextLevel,
      totalXp: 0,
      streak: 0,
      strength: 5,
      endurance: 5,
      agility: 5,
      bodyWeightKg: null,
      lastActiveAt: null,
    };

    await profileRepository.update(resetProfile);

    const [quests, workoutLogs, bodyweightLogs, personalRecords] = await Promise.all([
      questRepository.list(),
      workoutRepository.list(),
      bodyweightRepository.list(),
      personalRecordRepository.list(),
    ]);

    set({
      profile: resetProfile,
      quests,
      workoutLogs,
      bodyweightLogs,
      personalRecords,
      levelUpQueue: [],
      feedbackEvents: [],
    });
  },

  movePlannerEntry: async (entryId, targetDay) => {
    await plannerRepository.moveEntry(entryId, targetDay);
    const plannerEntries = await plannerRepository.listEntries();
    set({ plannerEntries });
    get().pushFeedbackEvent('MISSION MOVED', `Shifted to ${targetDay}`);
  },

  completeExercise: async (entry) => {
    const completedAt = formatISO(new Date());
    const xpEarned = entry.sets * GAME_CONFIG.xpPerSet + GAME_CONFIG.xpPerWorkoutCompletion;

    await workoutRepository.addLog({
      exerciseId: entry.exerciseId,
      day: entry.day,
      completedSets: entry.sets,
      xpEarned,
      completedAt,
    });

    await personalRecordRepository.upsert(entry.exerciseId, entry.reps, entry.sets, completedAt);

    get().pushFeedbackEvent('SET COMPLETE', `+${xpEarned} XP`);
    await get().gainXp(xpEarned);

    const normalized = entry.exerciseName.toLowerCase();
    if (normalized.includes('push')) await get().incrementQuest('pushups', entry.sets * entry.reps);
    if (normalized.includes('sit')) await get().incrementQuest('situps', entry.sets * entry.reps);
    if (normalized.includes('burpee')) await get().incrementQuest('burpees', entry.sets * entry.reps);
    if (normalized.includes('run')) await get().incrementQuest('run', Math.max(1, Math.floor(entry.reps / 2)));

    const [workoutLogs, personalRecords, plannerEntries] = await Promise.all([
      workoutRepository.list(),
      personalRecordRepository.list(),
      plannerRepository.listEntries(),
    ]);
    set({ workoutLogs, personalRecords });

    const dayEntries = plannerEntries.filter((item) => item.day === entry.day);
    const dayIds = new Set(dayEntries.map((item) => item.id));
    const completedIds = new Set(
      workoutLogs
        .filter((log) => log.day === entry.day)
        .map((log) => log.exerciseId),
    );
    const doneCount = dayEntries.filter((item) => completedIds.has(item.exerciseId)).length;
    if (dayEntries.length > 0 && doneCount >= Math.max(1, Math.floor(dayIds.size * 0.8))) {
      get().pushFeedbackEvent('WORKOUT FINISHED', `${entry.day} mission cleared`);
    }
  },

  logBodyweight: async (weightKg) => {
    const profile = get().profile;
    if (!profile || Number.isNaN(weightKg) || weightKg <= 0) return;

    const recordedAt = formatISO(new Date());
    await bodyweightRepository.addEntry(weightKg, recordedAt);

    const updatedProfile: UserProfile = {
      ...profile,
      bodyWeightKg: weightKg,
    };
    await profileRepository.update(updatedProfile);

    const bodyweightLogs = await bodyweightRepository.list();
    set({ bodyweightLogs, profile: updatedProfile });
  },

  setWorkoutDay: (day) => set({ selectedWorkoutDay: day }),

  clearLevelUp: () => {
    set((state) => ({ levelUpQueue: state.levelUpQueue.slice(1) }));
  },

  pushFeedbackEvent: (title, subtitle) => {
    set((state) => ({
      feedbackEvents: [...state.feedbackEvents, { id: `${Date.now()}-${Math.random()}`, title, subtitle }],
    }));
  },

  consumeFeedbackEvent: () => {
    set((state) => ({ feedbackEvents: state.feedbackEvents.slice(1) }));
  },
}));
