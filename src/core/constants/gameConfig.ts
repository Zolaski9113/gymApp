export const GAME_CONFIG = {
  xpPerSet: 8,
  xpPerQuestCompletion: 80,
  xpPerWorkoutCompletion: 120,
  xpPerWeeklyPlanCompletion: 300,
  baseXpToNextLevel: 220,
  xpGrowthFactor: 1.24,
};

export const WEEK_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export type WeekDay = (typeof WEEK_DAYS)[number];
