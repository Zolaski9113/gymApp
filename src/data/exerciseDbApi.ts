import {
  Exercise,
  ExerciseCatalogResult,
  ExerciseFilterOptions,
  ExerciseQueryFilters,
} from '../types/models';

// free-exercise-db — static JSON dataset, no API key required.
// Repo: https://github.com/yuhonas/free-exercise-db
const FREE_DB_JSON_URL =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
const FREE_DB_IMAGES_BASE =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';

const CACHE_TTL_MS = 15 * 60 * 1000;

let cachedExercises: Exercise[] | null = null;
let cachedAt = 0;
let inflightRequest: Promise<Exercise[]> | null = null;

const normalizeWhitespace = (value: string): string => value.replace(/\s+/g, ' ').trim();

const toTitleCase = (value: string): string =>
  normalizeWhitespace(value)
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const uniqueSorted = (values: string[]): string[] =>
  [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));

const joinLines = (values: string[], mode: 'numbered' | 'bullet'): string => {
  if (values.length === 0) return '';
  return values
    .map((value, index) => (mode === 'numbered' ? `${index + 1}. ${value}` : `• ${value}`))
    .join('\n');
};

const normalizeDifficulty = (level: string): Exercise['difficulty'] => {
  const source = level.toLowerCase();
  if (source.includes('beginner')) return 'Beginner';
  if (source.includes('advanced')) return 'Advanced';
  return 'Intermediate';
};

const normalizeMuscleGroup = (value?: string): string => {
  const source = (value ?? '').toLowerCase();
  if (!source) return 'Full Body';
  if (source.includes('chest') || source.includes('pector')) return 'Chest';
  if (source.includes('back') || source.includes('lat') || source.includes('trap') || source.includes('rhomboid')) return 'Back';
  if (source.includes('shoulder') || source.includes('deltoid') || source.includes('neck')) return 'Shoulders';
  if (source.includes('arm') || source.includes('bicep') || source.includes('tricep') || source.includes('forearm')) return 'Arms';
  if (
    source.includes('leg') ||
    source.includes('quad') ||
    source.includes('hamstring') ||
    source.includes('glute') ||
    source.includes('calf') ||
    source.includes('adductor') ||
    source.includes('abductor')
  ) {
    return 'Legs';
  }
  if (source.includes('waist') || source.includes('abs') || source.includes('abdom') || source.includes('core') || source.includes('oblique')) {
    return 'Core';
  }
  if (source.includes('cardio')) return 'Cardio';
  if (source.includes('mobility')) return 'Mobility';
  if (source.includes('stretch')) return 'Stretching';
  return toTitleCase(source);
};

const normalizeExerciseType = (category: string, name: string): Exercise['exerciseType'] => {
  const source = `${category} ${name}`.toLowerCase();
  if (source.includes('stretch')) return 'Stretching';
  if (source.includes('mobility')) return 'Mobility';
  if (source.includes('plyometric') || source.includes('hiit') || source.includes('interval')) return 'HIIT';
  if (source.includes('cardio')) return 'Cardio';
  if (source.includes('olympic weightlifting') || source.includes('powerlifting') || source.includes('strongman')) return 'Strength';
  return 'Strength';
};

// free-exercise-db exercise shape (subset of fields we use)
interface FreeDbExercise {
  id: string;
  name: string;
  level: string;
  category: string;
  equipment: string | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  images: string[];
  force?: string | null;
  mechanic?: string | null;
}

const mapFreeDbExercise = (item: FreeDbExercise): Exercise => {
  const primaryMuscles = item.primaryMuscles.map(normalizeMuscleGroup);
  const secondaryMuscles = item.secondaryMuscles.map(normalizeMuscleGroup);
  const primaryMuscle = primaryMuscles[0] ?? 'Full Body';
  const mergedSecondary = uniqueSorted(secondaryMuscles.filter((m) => m !== primaryMuscle));

  // Images in the repo are stored as "{id}/0.jpg", "{id}/1.jpg".
  const thumb = `${FREE_DB_IMAGES_BASE}/${item.id}/0.jpg`;
  const preview = `${FREE_DB_IMAGES_BASE}/${item.id}/1.jpg`;

  return {
    id: item.id,
    name: item.name,
    primaryMuscle,
    secondaryMuscles: mergedSecondary,
    equipment: item.equipment ? toTitleCase(item.equipment) : 'Bodyweight',
    difficulty: normalizeDifficulty(item.level),
    exerciseType: normalizeExerciseType(item.category, item.name),
    instructions:
      joinLines(item.instructions, 'numbered') ||
      'Instructions are not available for this exercise yet.',
    tips: 'Maintain controlled tempo and breathing throughout each rep.',
    commonMistakes: 'Avoid sacrificing range of motion and posture for speed.',
    thumbnailImage: thumb,
    gifPreview: preview,
    videoPreviewUrl: null,
    keywords: [...item.primaryMuscles, ...item.secondaryMuscles],
    source: 'api',
  };
};

const fetchRemoteExercises = async (): Promise<Exercise[]> => {
  const now = Date.now();
  if (cachedExercises && now - cachedAt < CACHE_TTL_MS) {
    return cachedExercises;
  }

  if (inflightRequest) {
    return inflightRequest;
  }

  inflightRequest = (async () => {
    const response = await fetch(FREE_DB_JSON_URL, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`free-exercise-db fetch failed with status ${response.status}`);
    }

    const payload = (await response.json()) as FreeDbExercise[];
    const exercises = payload
      .filter((item) => item && item.id && item.name)
      .map(mapFreeDbExercise);

    if (exercises.length === 0) {
      throw new Error('free-exercise-db returned an empty catalog.');
    }

    cachedExercises = exercises;
    cachedAt = Date.now();
    return exercises;
  })();

  try {
    return await inflightRequest;
  } finally {
    inflightRequest = null;
  }
};

const matchesSearch = (exercise: Exercise, search: string): boolean => {
  if (!search) return true;
  const source = [
    exercise.name,
    exercise.primaryMuscle,
    exercise.equipment,
    exercise.exerciseType,
    ...(exercise.secondaryMuscles ?? []),
    ...(exercise.keywords ?? []),
  ]
    .join(' ')
    .toLowerCase();
  return source.includes(search.toLowerCase());
};

const applyFilters = (exercises: Exercise[], filters: ExerciseQueryFilters): Exercise[] => {
  return exercises
    .filter((exercise) => matchesSearch(exercise, filters.search))
    .filter((exercise) => filters.primaryMuscle === 'All' || exercise.primaryMuscle === filters.primaryMuscle)
    .filter((exercise) => filters.equipment === 'All' || exercise.equipment === filters.equipment)
    .filter((exercise) => filters.difficulty === 'All' || exercise.difficulty === filters.difficulty)
    .filter((exercise) => filters.exerciseType === 'All' || exercise.exerciseType === filters.exerciseType)
    .sort((a, b) => a.name.localeCompare(b.name));
};

const buildFilterOptions = (exercises: Exercise[]): ExerciseFilterOptions => ({
  primaryMuscles: ['All', ...uniqueSorted(exercises.map((exercise) => exercise.primaryMuscle))],
  equipment: ['All', ...uniqueSorted(exercises.map((exercise) => exercise.equipment))],
  difficulties: ['All', ...uniqueSorted(exercises.map((exercise) => exercise.difficulty))],
  exerciseTypes: ['All', ...uniqueSorted(exercises.map((exercise) => exercise.exerciseType))],
});

// free-exercise-db is always available — no API key required.
export const isExerciseDbConfigured = (): boolean => true;

export const getRemoteExerciseCatalog = async (filters: ExerciseQueryFilters): Promise<ExerciseCatalogResult> => {
  const exercises = await fetchRemoteExercises();
  return {
    exercises: applyFilters(exercises, filters),
    filterOptions: buildFilterOptions(exercises),
    source: 'api',
    notice: `Free Exercise DB catalog active — ${exercises.length} exercises loaded.`,
  };
};