import { WEEK_DAYS, WeekDay } from '../../core/constants/gameConfig';
import { Exercise } from '../../types/models';

export type ProgramStyle = 'Push Pull Legs' | 'Upper Lower' | 'Full Body';

export interface GeneratedEntry {
  day: WeekDay;
  exerciseId: string;
  sets: number;
  reps: number;
  restSeconds: number;
  source: 'generated';
}

export const getBalancedWorkoutDays = (dayCount: number): WeekDay[] => {
  const clamped = Math.max(1, Math.min(7, dayCount));
  const presets: Record<number, WeekDay[]> = {
    1: ['Monday'],
    2: ['Monday', 'Thursday'],
    3: ['Monday', 'Wednesday', 'Friday'],
    4: ['Monday', 'Tuesday', 'Thursday', 'Saturday'],
    5: ['Monday', 'Tuesday', 'Wednesday', 'Friday', 'Sunday'],
    6: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    7: [...WEEK_DAYS],
  };

  return presets[clamped];
};

type FocusTag =
  | 'push-chest'
  | 'push-shoulders'
  | 'push-triceps'
  | 'pull-lats'
  | 'pull-upper-back'
  | 'pull-biceps'
  | 'legs-quads'
  | 'legs-hamstrings'
  | 'legs-glutes'
  | 'legs-calves'
  | 'core'
  | 'bodyweight';

type DayTemplate = {
  label: string;
  minExercises: number;
  maxExercises: number;
  requiredFocuses: FocusTag[];
  optionalFocuses: FocusTag[];
};

const PPL_TEMPLATE: DayTemplate[] = [
  {
    label: 'Push Day',
    minExercises: 5,
    maxExercises: 7,
    requiredFocuses: ['push-chest', 'push-shoulders', 'push-triceps'],
    optionalFocuses: ['push-chest', 'push-shoulders', 'push-triceps', 'core'],
  },
  {
    label: 'Pull Day',
    minExercises: 5,
    maxExercises: 7,
    requiredFocuses: ['pull-lats', 'pull-upper-back', 'pull-biceps'],
    optionalFocuses: ['pull-lats', 'pull-upper-back', 'pull-biceps', 'core'],
  },
  {
    label: 'Leg Day',
    minExercises: 5,
    maxExercises: 7,
    requiredFocuses: ['legs-quads', 'legs-hamstrings', 'legs-glutes', 'legs-calves'],
    optionalFocuses: ['legs-quads', 'legs-hamstrings', 'legs-glutes', 'legs-calves', 'core'],
  },
  {
    label: 'Recap Day',
    minExercises: 5,
    maxExercises: 7,
    requiredFocuses: ['push-chest', 'pull-lats', 'core', 'bodyweight'],
    optionalFocuses: ['push-chest', 'pull-upper-back', 'push-shoulders', 'core', 'bodyweight'],
  },
];

const UPPER_LOWER_TEMPLATE: DayTemplate[] = [
  {
    label: 'Upper Day',
    minExercises: 5,
    maxExercises: 7,
    requiredFocuses: ['push-chest', 'pull-upper-back', 'push-shoulders', 'pull-biceps'],
    optionalFocuses: ['push-triceps', 'pull-lats', 'core'],
  },
  {
    label: 'Lower Day',
    minExercises: 5,
    maxExercises: 7,
    requiredFocuses: ['legs-quads', 'legs-hamstrings', 'legs-glutes'],
    optionalFocuses: ['legs-calves', 'core'],
  },
];

const FULL_BODY_TEMPLATE: DayTemplate[] = [
  {
    label: 'Full Body Day',
    minExercises: 5,
    maxExercises: 7,
    requiredFocuses: ['legs-quads', 'push-chest', 'pull-lats', 'push-shoulders', 'core'],
    optionalFocuses: ['legs-hamstrings', 'pull-upper-back', 'pull-biceps', 'push-triceps'],
  },
];

const getTemplateForStyle = (style: ProgramStyle): DayTemplate[] => {
  if (style === 'Push Pull Legs') return PPL_TEMPLATE;
  if (style === 'Upper Lower') return UPPER_LOWER_TEMPLATE;
  return FULL_BODY_TEMPLATE;
};

const normalizeText = (value: string): string => value.toLowerCase();

const getExerciseText = (exercise: Exercise): string => {
  return [
    normalizeText(exercise.name),
    normalizeText(exercise.primaryMuscle),
    ...exercise.secondaryMuscles.map(normalizeText),
    ...(exercise.keywords ?? []).map(normalizeText),
  ].join(' ');
};

const hasAny = (text: string, candidates: string[]): boolean => {
  return candidates.some((candidate) => text.includes(candidate));
};

const matchesFocus = (exercise: Exercise, focus: FocusTag): boolean => {
  const text = getExerciseText(exercise);

  switch (focus) {
    case 'push-chest':
      return exercise.primaryMuscle === 'Chest' || hasAny(text, ['chest', 'bench press', 'fly']);
    case 'push-shoulders':
      return exercise.primaryMuscle === 'Shoulders' || hasAny(text, ['shoulder', 'deltoid', 'overhead press', 'lateral raise']);
    case 'push-triceps':
      return hasAny(text, ['triceps', 'dip', 'pushdown', 'skull crusher']) || (exercise.primaryMuscle === 'Arms' && hasAny(text, ['press', 'dip']));
    case 'pull-lats':
      return hasAny(text, ['lat', 'pull-up', 'pulldown', 'chin-up']);
    case 'pull-upper-back':
      return exercise.primaryMuscle === 'Back' || hasAny(text, ['row', 'upper back', 'rear delt', 'face pull', 'rhomboid']);
    case 'pull-biceps':
      return hasAny(text, ['biceps', 'curl', 'hammer curl']) || (exercise.primaryMuscle === 'Arms' && hasAny(text, ['curl']));
    case 'legs-quads':
      return hasAny(text, ['quad', 'front squat', 'leg press', 'split squat', 'lunge']) || (exercise.primaryMuscle === 'Legs' && hasAny(text, ['squat', 'press']));
    case 'legs-hamstrings':
      return hasAny(text, ['hamstring', 'romanian deadlift', 'rdl', 'leg curl', 'stiff-leg']);
    case 'legs-glutes':
      return hasAny(text, ['glute', 'hip thrust', 'bridge', 'lunge']);
    case 'legs-calves':
      return hasAny(text, ['calf']);
    case 'core':
      return exercise.exerciseType === 'Core' || hasAny(text, ['plank', 'ab', 'core', 'sit-up', 'crunch', 'leg raise']);
    case 'bodyweight':
      return normalizeText(exercise.equipment).includes('bodyweight') || hasAny(text, ['push-up', 'pull-up', 'burpee']);
    default:
      return false;
  }
};

const isCompoundMovement = (exercise: Exercise): boolean => {
  const text = getExerciseText(exercise);
  return hasAny(text, [
    'squat',
    'deadlift',
    'row',
    'bench press',
    'overhead press',
    'pull-up',
    'pulldown',
    'lunge',
    'dip',
    'leg press',
    'hip thrust',
  ]);
};

const scoreForFocus = (exercise: Exercise, focus: FocusTag): number => {
  if (!matchesFocus(exercise, focus)) return -999;

  let score = 0;
  score += isCompoundMovement(exercise) ? 6 : 2;
  score += exercise.difficulty === 'Beginner' ? 1 : 0;
  score += exercise.exerciseType === 'Mobility' || exercise.exerciseType === 'Stretching' ? -3 : 0;
  return score;
};

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

const randomInt = (min: number, max: number): number => {
  const span = max - min + 1;
  return min + Math.floor(Math.random() * span);
};

const shuffle = <T>(items: T[]): T[] => {
  const cloned = [...items];
  for (let i = cloned.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = cloned[i];
    cloned[i] = cloned[j];
    cloned[j] = temp;
  }
  return cloned;
};

const getTargetExerciseCount = (template: DayTemplate): number => {
  return randomInt(template.minExercises, template.maxExercises);
};

const pickForFocus = (
  exercises: Exercise[],
  focus: FocusTag,
  usedIds: Set<string>,
  usageCount: Map<string, number>,
): Exercise | null => {
  const scored = exercises
    .filter((exercise) => !usedIds.has(exercise.id))
    .map((exercise) => ({
      exercise,
      score: scoreForFocus(exercise, focus) - (usageCount.get(exercise.id) ?? 0) * 4,
    }))
    .filter((item) => item.score > -100)
    .sort((a, b) => b.score - a.score || a.exercise.name.localeCompare(b.exercise.name));

  if (scored.length === 0) return null;

  // Keep quality high while still producing variety from run to run.
  const topPool = scored.slice(0, Math.min(8, scored.length));
  const weightSum = topPool.reduce((sum, item) => sum + Math.max(1, item.score + 12), 0);
  let roll = Math.random() * weightSum;

  for (const item of topPool) {
    roll -= Math.max(1, item.score + 12);
    if (roll <= 0) return item.exercise;
  }

  return topPool[topPool.length - 1].exercise;
};

const buildDayExerciseList = (
  template: DayTemplate,
  allExercises: Exercise[],
  usageCount: Map<string, number>,
): Exercise[] => {
  const targetCount = getTargetExerciseCount(template);
  const picked: Exercise[] = [];
  const usedIds = new Set<string>();

  for (const focus of shuffle(template.requiredFocuses)) {
    const selected = pickForFocus(allExercises, focus, usedIds, usageCount);
    if (!selected) continue;
    picked.push(selected);
    usedIds.add(selected.id);
  }

  const optionalFocuses = shuffle(template.optionalFocuses);
  for (let i = 0; picked.length < targetCount && i < optionalFocuses.length * 2; i += 1) {
    const focus = optionalFocuses[i % optionalFocuses.length];
    const selected = pickForFocus(allExercises, focus, usedIds, usageCount);
    if (!selected) continue;
    picked.push(selected);
    usedIds.add(selected.id);
  }

  if (picked.length < targetCount) {
    const fallbacks = allExercises
      .filter((exercise) => !usedIds.has(exercise.id))
      .sort((a, b) => {
        const scoreA = (usageCount.get(a.id) ?? 0) + (isCompoundMovement(a) ? -1 : 0);
        const scoreB = (usageCount.get(b.id) ?? 0) + (isCompoundMovement(b) ? -1 : 0);
        return scoreA - scoreB || a.name.localeCompare(b.name);
      });
    for (const fallback of fallbacks) {
      if (picked.length >= targetCount) break;
      picked.push(fallback);
      usedIds.add(fallback.id);
    }
  }

  const compounds = picked.filter(isCompoundMovement);
  const accessories = picked.filter((exercise) => !isCompoundMovement(exercise));
  return [...compounds, ...accessories].slice(0, targetCount);
};

const getPrescription = (exercise: Exercise): { sets: number; reps: number; restSeconds: number } => {
  if (exercise.exerciseType === 'Cardio') return { sets: 1, reps: 1, restSeconds: 30 };
  if (exercise.exerciseType === 'HIIT') return { sets: 4, reps: 12, restSeconds: 45 };
  if (exercise.exerciseType === 'Mobility' || exercise.exerciseType === 'Stretching') {
    return { sets: 2, reps: 10, restSeconds: 30 };
  }
  if (exercise.exerciseType === 'Core') return { sets: 3, reps: 15, restSeconds: 45 };
  if (exercise.difficulty === 'Advanced') return { sets: 5, reps: 6, restSeconds: 120 };
  if (exercise.difficulty === 'Intermediate') return { sets: 4, reps: 8, restSeconds: 90 };
  return { sets: 3, reps: 10, restSeconds: 75 };
};

export const generateProgram = (
  days: WeekDay[],
  style: ProgramStyle,
  allExercises: Exercise[],
): GeneratedEntry[] => {
  const styleTemplate = getTemplateForStyle(style);
  const entries: GeneratedEntry[] = [];
  const usageCount = new Map<string, number>();
  const randomStart = randomInt(0, Math.max(0, styleTemplate.length - 1));

  days.forEach((day, index) => {
    const focus = styleTemplate[(index + randomStart) % styleTemplate.length];
    const selected = buildDayExerciseList(focus, allExercises, usageCount);

    selected.forEach((exercise) => {
      const prescription = getPrescription(exercise);
      usageCount.set(exercise.id, (usageCount.get(exercise.id) ?? 0) + 1);
      entries.push({
        day,
        exerciseId: exercise.id,
        sets: prescription.sets,
        reps: prescription.reps,
        restSeconds: prescription.restSeconds,
        source: 'generated',
      });
    });
  });

  return entries;
};
