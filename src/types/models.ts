import { WeekDay } from '../core/constants/gameConfig';

export interface UserProfile {
  id: number;
  level: number;
  xp: number;
  xpToNext: number;
  totalXp: number;
  streak: number;
  strength: number;
  endurance: number;
  agility: number;
  bodyWeightKg: number | null;
  lastActiveAt: string | null;
}

export interface QuestTask {
  id: string;
  label: string;
  goal: number;
  progress: number;
  xpReward: number;
  completedToday: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  primaryMuscle: string;
  secondaryMuscles: string[];
  equipment: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  exerciseType: 'Strength' | 'Hypertrophy' | 'Cardio' | 'HIIT' | 'Core' | 'Mobility' | 'Stretching';
  instructions: string;
  tips: string;
  commonMistakes: string;
  gifPreview: string;
  thumbnailImage: string;
  overview?: string;
  videoPreviewUrl?: string | null;
  keywords?: string[];
  source?: 'api' | 'local';
}

export interface ExerciseQueryFilters {
  search: string;
  primaryMuscle: string;
  equipment: string;
  difficulty: string;
  exerciseType: string;
}

export interface ExerciseFilterOptions {
  primaryMuscles: string[];
  equipment: string[];
  difficulties: string[];
  exerciseTypes: string[];
}

export type ExerciseCatalogSource = 'api' | 'local';

export interface ExerciseCatalogResult {
  exercises: Exercise[];
  filterOptions: ExerciseFilterOptions;
  source: ExerciseCatalogSource;
  notice: string | null;
}

export interface PlanEntry {
  id: number;
  day: WeekDay;
  exerciseId: string;
  exerciseName: string;
  sets: number;
  reps: number;
  restSeconds: number;
  source: 'manual' | 'generated';
}

export interface WorkoutLog {
  id: number;
  exerciseId: string;
  exerciseName: string;
  day: WeekDay;
  completedSets: number;
  xpEarned: number;
  completedAt: string;
}

export interface BodyweightLog {
  id: number;
  weightKg: number;
  recordedAt: string;
}

export interface PersonalRecord {
  exerciseId: string;
  exerciseName: string;
  bestSetReps: number;
  bestVolume: number;
  updatedAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}
