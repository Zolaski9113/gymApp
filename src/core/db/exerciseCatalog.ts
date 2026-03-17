export type ExerciseSeed = {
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
};

type InputExercise = {
  name: string;
  equipment: string;
  secondaryMuscles?: string[];
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  exerciseType?: 'Strength' | 'Hypertrophy' | 'Cardio' | 'HIIT' | 'Core' | 'Mobility' | 'Stretching';
};

type LibraryBlock = {
  primaryMuscle: string;
  defaultType: 'Strength' | 'Hypertrophy' | 'Cardio' | 'HIIT' | 'Core' | 'Mobility' | 'Stretching';
  entries: InputExercise[];
};

const slugify = (value: string): string => {
  return value
    .toLowerCase()
    .replace(/\+/g, ' plus ')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
};

const inferDifficulty = (name: string): 'Beginner' | 'Intermediate' | 'Advanced' => {
  const lower = name.toLowerCase();
  if (
    lower.includes('muscle-up') ||
    lower.includes('pistol') ||
    lower.includes('planche') ||
    lower.includes('handstand') ||
    lower.includes('snatch') ||
    lower.includes('clean') ||
    lower.includes('dragon flag') ||
    lower.includes('sprint interval') ||
    lower.includes('turkish get-up')
  ) {
    return 'Advanced';
  }

  if (
    lower.includes('press') ||
    lower.includes('row') ||
    lower.includes('squat') ||
    lower.includes('deadlift') ||
    lower.includes('pull-up') ||
    lower.includes('dip') ||
    lower.includes('lunge') ||
    lower.includes('thruster')
  ) {
    return 'Intermediate';
  }

  return 'Beginner';
};

const instructionByType: Record<ExerciseSeed['exerciseType'], string> = {
  Strength: 'Control the eccentric phase, keep full-body tension, and use a repeatable range of motion.',
  Hypertrophy: 'Use controlled tempo, focus on target muscle contraction, and keep consistent reps across sets.',
  Cardio: 'Maintain sustainable pacing, monitor breathing rhythm, and preserve posture throughout the effort.',
  HIIT: 'Push intensity during work intervals, recover actively, and keep technique strict under fatigue.',
  Core: 'Brace your trunk, avoid spinal compensation, and move deliberately through each rep.',
  Mobility: 'Move slowly through end ranges, breathe deeply, and avoid forcing painful positions.',
  Stretching: 'Hold the stretch with relaxed breathing and avoid bouncing or aggressive tension.',
};

const tipsByPrimary: Record<string, string> = {
  Chest: 'Keep shoulders packed and press through a stable scapular position.',
  Back: 'Lead with elbows and avoid shrugging to keep the lats engaged.',
  Legs: 'Distribute pressure through mid-foot and maintain hip-knee alignment.',
  Shoulders: 'Control humerus path and avoid excessive lower-back arching.',
  Arms: 'Stabilize upper arm position to isolate biceps and triceps effectively.',
  Core: 'Maintain abdominal pressure and neutral pelvis through all reps.',
  Cardio: 'Stay rhythmic, relax unnecessary tension, and maintain efficient movement economy.',
  HIIT: 'Prioritize movement quality before adding speed or intensity.',
  Mobility: 'Use smooth transitions and breathe into restricted positions.',
  Stretching: 'Hold each position long enough to reduce muscle guarding.',
};

const defaultMistakes = 'Using momentum, reducing range of motion, and breaking posture under fatigue.';

const EXERCISE_MEDIA_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';
const FALLBACK_MEDIA = `${EXERCISE_MEDIA_BASE}/Air_Bike/0.jpg`;

const toExerciseMediaFolder = (name: string): string => {
  return name
    .replace(/\([^)]*\)/g, '')
    .replace(/[-/]/g, ' ')
    .replace(/\+/g, ' plus ')
    .trim()
    .split(/\s+/)
    .map((word) => {
      const normalized = word.toLowerCase();
      return normalized.charAt(0).toUpperCase() + normalized.slice(1);
    })
    .join('_');
};

const imageFor = (name: string, mode: 'gif' | 'thumb'): string => {
  const folder = toExerciseMediaFolder(name);
  if (mode === 'gif') {
    return `${EXERCISE_MEDIA_BASE}/${folder}/1.jpg`;
  }
  return `${EXERCISE_MEDIA_BASE}/${folder}/0.jpg`;
};

const LIBRARY: LibraryBlock[] = [
  {
    primaryMuscle: 'Chest',
    defaultType: 'Strength',
    entries: [
      { name: 'Barbell Bench Press', equipment: 'Barbell' },
      { name: 'Incline Barbell Bench Press', equipment: 'Barbell' },
      { name: 'Decline Barbell Bench Press', equipment: 'Barbell' },
      { name: 'Dumbbell Flat Press', equipment: 'Dumbbell' },
      { name: 'Incline Dumbbell Press', equipment: 'Dumbbell' },
      { name: 'Decline Dumbbell Press', equipment: 'Dumbbell' },
      { name: 'Dumbbell Fly', equipment: 'Dumbbell', exerciseType: 'Hypertrophy' },
      { name: 'Cable Chest Fly', equipment: 'Cable', exerciseType: 'Hypertrophy' },
      { name: 'Machine Chest Press', equipment: 'Machine' },
      { name: 'Pec Deck Fly', equipment: 'Machine', exerciseType: 'Hypertrophy' },
      { name: 'Push-up', equipment: 'Bodyweight' },
      { name: 'Decline Push-up', equipment: 'Bodyweight' },
      { name: 'Deficit Push-up', equipment: 'Bodyweight' },
      { name: 'Ring Push-up', equipment: 'Rings', difficulty: 'Advanced' },
      { name: 'Single-Arm Push-up', equipment: 'Bodyweight', difficulty: 'Advanced' },
      { name: 'Landmine Press', equipment: 'Barbell' },
    ],
  },
  {
    primaryMuscle: 'Back',
    defaultType: 'Strength',
    entries: [
      { name: 'Pull-up', equipment: 'Bodyweight' },
      { name: 'Chin-up', equipment: 'Bodyweight' },
      { name: 'Neutral Grip Pull-up', equipment: 'Bodyweight' },
      { name: 'Lat Pulldown', equipment: 'Machine' },
      { name: 'Wide-Grip Lat Pulldown', equipment: 'Machine' },
      { name: 'Seated Cable Row', equipment: 'Cable' },
      { name: 'Single-Arm Cable Row', equipment: 'Cable' },
      { name: 'Barbell Bent-Over Row', equipment: 'Barbell' },
      { name: 'Pendlay Row', equipment: 'Barbell' },
      { name: 'Chest-Supported Row', equipment: 'Machine' },
      { name: 'Single-Arm Dumbbell Row', equipment: 'Dumbbell' },
      { name: 'T-Bar Row', equipment: 'Machine' },
      { name: 'Meadows Row', equipment: 'Barbell', difficulty: 'Advanced' },
      { name: 'Straight-Arm Pulldown', equipment: 'Cable', exerciseType: 'Hypertrophy' },
      { name: 'Inverted Row', equipment: 'Bodyweight' },
      { name: 'Face Pull', equipment: 'Cable', secondaryMuscles: ['Shoulders'] },
      { name: 'Back Extension', equipment: 'Bodyweight' },
      { name: 'Reverse Hyperextension', equipment: 'Machine' },
    ],
  },
  {
    primaryMuscle: 'Legs',
    defaultType: 'Strength',
    entries: [
      { name: 'Back Squat', equipment: 'Barbell' },
      { name: 'Front Squat', equipment: 'Barbell' },
      { name: 'Box Squat', equipment: 'Barbell' },
      { name: 'Hack Squat', equipment: 'Machine' },
      { name: 'Leg Press', equipment: 'Machine' },
      { name: 'Bulgarian Split Squat', equipment: 'Dumbbell' },
      { name: 'Reverse Lunge', equipment: 'Dumbbell' },
      { name: 'Walking Lunge', equipment: 'Dumbbell' },
      { name: 'Romanian Deadlift', equipment: 'Barbell' },
      { name: 'Single-Leg Romanian Deadlift', equipment: 'Dumbbell' },
      { name: 'Good Morning', equipment: 'Barbell' },
      { name: 'Hip Thrust', equipment: 'Barbell' },
      { name: 'Glute Bridge', equipment: 'Bodyweight' },
      { name: 'Leg Curl', equipment: 'Machine' },
      { name: 'Leg Extension', equipment: 'Machine' },
      { name: 'Standing Calf Raise', equipment: 'Machine' },
      { name: 'Seated Calf Raise', equipment: 'Machine' },
      { name: 'Goblet Squat', equipment: 'Dumbbell' },
      { name: 'Step-up', equipment: 'Dumbbell' },
      { name: 'Pistol Squat', equipment: 'Bodyweight', difficulty: 'Advanced' },
      { name: 'Sled Push', equipment: 'Machine', exerciseType: 'Cardio' },
      { name: 'Sled Drag', equipment: 'Machine', exerciseType: 'Cardio' },
    ],
  },
  {
    primaryMuscle: 'Shoulders',
    defaultType: 'Hypertrophy',
    entries: [
      { name: 'Standing Overhead Press', equipment: 'Barbell', exerciseType: 'Strength' },
      { name: 'Seated Dumbbell Shoulder Press', equipment: 'Dumbbell', exerciseType: 'Strength' },
      { name: 'Arnold Press', equipment: 'Dumbbell' },
      { name: 'Lateral Raise', equipment: 'Dumbbell' },
      { name: 'Cable Lateral Raise', equipment: 'Cable' },
      { name: 'Front Raise', equipment: 'Dumbbell' },
      { name: 'Rear Delt Fly', equipment: 'Dumbbell' },
      { name: 'Reverse Pec Deck', equipment: 'Machine' },
      { name: 'Face Pull to External Rotation', equipment: 'Cable' },
      { name: 'Upright Row', equipment: 'Barbell' },
      { name: 'Landmine Shoulder Press', equipment: 'Barbell' },
      { name: 'Handstand Push-up', equipment: 'Bodyweight', difficulty: 'Advanced' },
      { name: 'Scaption Raise', equipment: 'Dumbbell' },
      { name: 'Cable Y Raise', equipment: 'Cable' },
    ],
  },
  {
    primaryMuscle: 'Arms',
    defaultType: 'Hypertrophy',
    entries: [
      { name: 'Barbell Curl', equipment: 'Barbell' },
      { name: 'EZ Bar Curl', equipment: 'Barbell' },
      { name: 'Dumbbell Alternating Curl', equipment: 'Dumbbell' },
      { name: 'Hammer Curl', equipment: 'Dumbbell' },
      { name: 'Incline Dumbbell Curl', equipment: 'Dumbbell' },
      { name: 'Preacher Curl', equipment: 'Machine' },
      { name: 'Cable Curl', equipment: 'Cable' },
      { name: 'Reverse Curl', equipment: 'Barbell' },
      { name: 'Concentration Curl', equipment: 'Dumbbell' },
      { name: 'Triceps Pushdown', equipment: 'Cable' },
      { name: 'Overhead Cable Extension', equipment: 'Cable' },
      { name: 'Skullcrusher', equipment: 'Barbell' },
      { name: 'Close-Grip Bench Press', equipment: 'Barbell', exerciseType: 'Strength' },
      { name: 'Dumbbell French Press', equipment: 'Dumbbell' },
      { name: 'Bench Dip', equipment: 'Bodyweight' },
      { name: 'Parallel Bar Dip', equipment: 'Bodyweight', exerciseType: 'Strength' },
      { name: 'Rope Pushdown', equipment: 'Cable' },
      { name: 'Single-Arm Cable Pushdown', equipment: 'Cable' },
    ],
  },
  {
    primaryMuscle: 'Core',
    defaultType: 'Core',
    entries: [
      { name: 'Plank', equipment: 'Bodyweight' },
      { name: 'Side Plank', equipment: 'Bodyweight' },
      { name: 'RKC Plank', equipment: 'Bodyweight', difficulty: 'Advanced' },
      { name: 'Sit-up', equipment: 'Bodyweight' },
      { name: 'Crunch', equipment: 'Bodyweight' },
      { name: 'Cable Crunch', equipment: 'Cable' },
      { name: 'Hanging Leg Raise', equipment: 'Bodyweight' },
      { name: 'Captain Chair Leg Raise', equipment: 'Machine' },
      { name: 'Russian Twist', equipment: 'Bodyweight' },
      { name: 'Ab Wheel Rollout', equipment: 'Bodyweight', difficulty: 'Advanced' },
      { name: 'Dead Bug', equipment: 'Bodyweight' },
      { name: 'Bird Dog', equipment: 'Bodyweight' },
      { name: 'Pallof Press', equipment: 'Cable' },
      { name: 'Hollow Body Hold', equipment: 'Bodyweight' },
      { name: 'V-up', equipment: 'Bodyweight' },
      { name: 'Mountain Climber', equipment: 'Bodyweight', exerciseType: 'HIIT' },
      { name: 'Dragon Flag', equipment: 'Bodyweight', difficulty: 'Advanced' },
    ],
  },
  {
    primaryMuscle: 'Cardio',
    defaultType: 'Cardio',
    entries: [
      { name: 'Running', equipment: 'Bodyweight' },
      { name: 'Treadmill Run', equipment: 'Machine' },
      { name: 'Cycling', equipment: 'Machine' },
      { name: 'Assault Bike', equipment: 'Machine' },
      { name: 'Rowing', equipment: 'Machine' },
      { name: 'Elliptical', equipment: 'Machine' },
      { name: 'Jump Rope', equipment: 'Bodyweight' },
      { name: 'Stair Climber', equipment: 'Machine' },
      { name: 'Ski Erg', equipment: 'Machine' },
      { name: 'Power Walk', equipment: 'Bodyweight', difficulty: 'Beginner' },
      { name: 'Farmer Carry', equipment: 'Dumbbell', exerciseType: 'Cardio' },
      { name: 'Shuttle Run', equipment: 'Bodyweight', exerciseType: 'HIIT' },
    ],
  },
  {
    primaryMuscle: 'HIIT',
    defaultType: 'HIIT',
    entries: [
      { name: 'Burpee', equipment: 'Bodyweight' },
      { name: 'Burpee Box Jump', equipment: 'Bodyweight', difficulty: 'Advanced' },
      { name: 'Kettlebell Swing', equipment: 'Kettlebell' },
      { name: 'Dumbbell Thruster', equipment: 'Dumbbell' },
      { name: 'Battle Rope Slams', equipment: 'Cable' },
      { name: 'Jump Squat', equipment: 'Bodyweight' },
      { name: 'Alternating Reverse Lunge Jump', equipment: 'Bodyweight' },
      { name: 'Sprint Intervals', equipment: 'Bodyweight', difficulty: 'Advanced' },
      { name: 'High Knees', equipment: 'Bodyweight' },
      { name: 'Skater Hops', equipment: 'Bodyweight' },
      { name: 'Box Jump', equipment: 'Bodyweight', difficulty: 'Intermediate' },
      { name: 'Med Ball Slam', equipment: 'Machine' },
    ],
  },
  {
    primaryMuscle: 'Mobility',
    defaultType: 'Mobility',
    entries: [
      { name: 'World Greatest Stretch', equipment: 'Bodyweight' },
      { name: 'Hip CARs', equipment: 'Bodyweight' },
      { name: 'Thoracic Rotation on All Fours', equipment: 'Bodyweight' },
      { name: 'Ankle Dorsiflexion Rock', equipment: 'Bodyweight' },
      { name: 'Deep Squat Hold with Reach', equipment: 'Bodyweight' },
      { name: 'Couch Stretch Flow', equipment: 'Bodyweight' },
      { name: 'Shoulder CARs', equipment: 'Bodyweight' },
      { name: 'Banded Shoulder Dislocates', equipment: 'Bands' },
      { name: '90-90 Hip Switch', equipment: 'Bodyweight' },
      { name: 'Adductor Rock Back', equipment: 'Bodyweight' },
      { name: 'Scapular Wall Slide', equipment: 'Bodyweight' },
      { name: 'Cat-Cow Mobility Drill', equipment: 'Bodyweight' },
    ],
  },
  {
    primaryMuscle: 'Stretching',
    defaultType: 'Stretching',
    entries: [
      { name: 'Standing Hamstring Stretch', equipment: 'Bodyweight' },
      { name: 'Seated Hamstring Stretch', equipment: 'Bodyweight' },
      { name: 'Quad Stretch', equipment: 'Bodyweight' },
      { name: 'Calf Wall Stretch', equipment: 'Bodyweight' },
      { name: 'Chest Doorway Stretch', equipment: 'Bodyweight' },
      { name: 'Lat Stretch on Bench', equipment: 'Bodyweight' },
      { name: 'Figure-4 Glute Stretch', equipment: 'Bodyweight' },
      { name: 'Hip Flexor Kneeling Stretch', equipment: 'Bodyweight' },
      { name: 'Child Pose', equipment: 'Bodyweight' },
      { name: 'Thread the Needle Stretch', equipment: 'Bodyweight' },
      { name: 'Upper Trap Stretch', equipment: 'Bodyweight' },
      { name: 'Wrist Flexor Stretch', equipment: 'Bodyweight' },
    ],
  },
];

const legacyEssentials: ExerciseSeed[] = [
  {
    id: 'bench-press',
    name: 'Bench Press',
    primaryMuscle: 'Chest',
    secondaryMuscles: ['Shoulders', 'Arms'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    exerciseType: 'Strength',
    instructions: instructionByType.Strength,
    tips: tipsByPrimary.Chest,
    commonMistakes: defaultMistakes,
    gifPreview: imageFor('Bench Press', 'gif'),
    thumbnailImage: imageFor('Bench Press', 'thumb'),
  },
  {
    id: 'squat',
    name: 'Squat',
    primaryMuscle: 'Legs',
    secondaryMuscles: ['Core'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    exerciseType: 'Strength',
    instructions: instructionByType.Strength,
    tips: tipsByPrimary.Legs,
    commonMistakes: defaultMistakes,
    gifPreview: imageFor('Squat', 'gif'),
    thumbnailImage: imageFor('Squat', 'thumb'),
  },
  {
    id: 'deadlift',
    name: 'Deadlift',
    primaryMuscle: 'Back',
    secondaryMuscles: ['Legs', 'Core'],
    equipment: 'Barbell',
    difficulty: 'Advanced',
    exerciseType: 'Strength',
    instructions: instructionByType.Strength,
    tips: tipsByPrimary.Back,
    commonMistakes: defaultMistakes,
    gifPreview: imageFor('Deadlift', 'gif'),
    thumbnailImage: imageFor('Deadlift', 'thumb'),
  },
  {
    id: 'pullups',
    name: 'Pull-ups',
    primaryMuscle: 'Back',
    secondaryMuscles: ['Arms'],
    equipment: 'Bodyweight',
    difficulty: 'Intermediate',
    exerciseType: 'Strength',
    instructions: instructionByType.Strength,
    tips: tipsByPrimary.Back,
    commonMistakes: defaultMistakes,
    gifPreview: imageFor('Pull-ups', 'gif'),
    thumbnailImage: imageFor('Pull-ups', 'thumb'),
  },
  {
    id: 'pushups',
    name: 'Push-ups',
    primaryMuscle: 'Chest',
    secondaryMuscles: ['Shoulders', 'Arms'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    exerciseType: 'Strength',
    instructions: instructionByType.Strength,
    tips: tipsByPrimary.Chest,
    commonMistakes: defaultMistakes,
    gifPreview: imageFor('Push-ups', 'gif'),
    thumbnailImage: imageFor('Push-ups', 'thumb'),
  },
  {
    id: 'plank',
    name: 'Plank',
    primaryMuscle: 'Core',
    secondaryMuscles: ['Shoulders'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    exerciseType: 'Core',
    instructions: instructionByType.Core,
    tips: tipsByPrimary.Core,
    commonMistakes: defaultMistakes,
    gifPreview: imageFor('Plank', 'gif'),
    thumbnailImage: imageFor('Plank', 'thumb'),
  },
  {
    id: 'running',
    name: 'Running',
    primaryMuscle: 'Cardio',
    secondaryMuscles: ['Legs'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    exerciseType: 'Cardio',
    instructions: instructionByType.Cardio,
    tips: tipsByPrimary.Cardio,
    commonMistakes: defaultMistakes,
    gifPreview: imageFor('Running', 'gif'),
    thumbnailImage: imageFor('Running', 'thumb'),
  },
  {
    id: 'cycling',
    name: 'Cycling',
    primaryMuscle: 'Cardio',
    secondaryMuscles: ['Legs'],
    equipment: 'Machine',
    difficulty: 'Beginner',
    exerciseType: 'Cardio',
    instructions: instructionByType.Cardio,
    tips: tipsByPrimary.Cardio,
    commonMistakes: defaultMistakes,
    gifPreview: imageFor('Cycling', 'gif'),
    thumbnailImage: imageFor('Cycling', 'thumb'),
  },
  {
    id: 'burpees',
    name: 'Burpees',
    primaryMuscle: 'HIIT',
    secondaryMuscles: ['Cardio', 'Legs', 'Chest'],
    equipment: 'Bodyweight',
    difficulty: 'Advanced',
    exerciseType: 'HIIT',
    instructions: instructionByType.HIIT,
    tips: tipsByPrimary.HIIT,
    commonMistakes: defaultMistakes,
    gifPreview: imageFor('Burpees', 'gif'),
    thumbnailImage: imageFor('Burpees', 'thumb'),
  },
  {
    id: 'lunges',
    name: 'Lunges',
    primaryMuscle: 'Legs',
    secondaryMuscles: ['Core'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    exerciseType: 'Strength',
    instructions: instructionByType.Strength,
    tips: tipsByPrimary.Legs,
    commonMistakes: defaultMistakes,
    gifPreview: imageFor('Lunges', 'gif'),
    thumbnailImage: imageFor('Lunges', 'thumb'),
  },
];

const buildBaseCatalog = (): ExerciseSeed[] => {
  const generated: ExerciseSeed[] = [];

  for (const block of LIBRARY) {
    for (const entry of block.entries) {
      const exerciseType = entry.exerciseType ?? block.defaultType;
      const difficulty = entry.difficulty ?? inferDifficulty(entry.name);
      const id = slugify(entry.name);
      generated.push({
        id,
        name: entry.name,
        primaryMuscle: block.primaryMuscle,
        secondaryMuscles: entry.secondaryMuscles ?? [],
        equipment: entry.equipment,
        difficulty,
        exerciseType,
        instructions: instructionByType[exerciseType],
        tips: tipsByPrimary[block.primaryMuscle] ?? 'Use controlled reps and maintain stable body alignment.',
        commonMistakes: defaultMistakes,
        gifPreview: imageFor(entry.name, 'gif'),
        thumbnailImage: imageFor(entry.name, 'thumb'),
      });
    }
  }

  return generated;
};

const buildTempoVariants = (items: ExerciseSeed[]): ExerciseSeed[] => {
  const allowedTypes: ExerciseSeed['exerciseType'][] = ['Strength', 'Hypertrophy', 'Core'];
  return items
    .filter((item) => allowedTypes.includes(item.exerciseType))
    .slice(0, 60)
    .map((item) => ({
      ...item,
      id: `${item.id}_tempo`,
      name: `${item.name} (Tempo)`,
      difficulty: item.difficulty === 'Beginner' ? 'Intermediate' : item.difficulty,
      instructions: `${item.instructions} Use a 3-second lowering phase and 1-second pause before each concentric rep.`,
      tips: `${item.tips} Keep breathing controlled during the slower eccentric.`,
      gifPreview: imageFor(`${item.name} Tempo`, 'gif'),
      thumbnailImage: imageFor(`${item.name} Tempo`, 'thumb'),
    }));
};

export const getExerciseCatalog = (): ExerciseSeed[] => {
  const base = buildBaseCatalog();
  const variants = buildTempoVariants(base);
  const unique = new Map<string, ExerciseSeed>();

  for (const exercise of [...legacyEssentials, ...base, ...variants]) {
    unique.set(exercise.id, exercise);
  }

  return Array.from(unique.values()).sort((a, b) => a.name.localeCompare(b.name));
};
