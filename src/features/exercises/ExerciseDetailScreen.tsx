import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { Screen } from '../../core/ui/Screen';
import { GlowCard } from '../../core/ui/GlowCard';
import { theme, typography } from '../../core/theme/theme';
import { PrimaryButton } from '../../core/ui/PrimaryButton';
import { WEEK_DAYS, WeekDay } from '../../core/constants/gameConfig';
import { useAppStore } from '../../store/useAppStore';
import { ExerciseStackParamList } from './navigationTypes';
import { ExerciseMediaPreview } from '../../core/ui/ExerciseMediaPreview';

export const ExerciseDetailScreen = () => {
  const route = useRoute<RouteProp<ExerciseStackParamList, 'ExerciseDetail'>>();
  const { exercise } = route.params;

  const addExerciseToDay = useAppStore((state) => state.addExerciseToDay);

  const [open, setOpen] = useState(false);
  const [day, setDay] = useState<WeekDay>('Monday');
  const [sets, setSets] = useState('4');
  const [reps, setReps] = useState('10');
  const [rest, setRest] = useState('90');

  const summary = useMemo(
    () => `${exercise.primaryMuscle} • ${exercise.equipment} • ${exercise.difficulty} • ${exercise.exerciseType}`,
    [exercise],
  );

  const onAdd = async () => {
    const parsedSets = Math.max(1, Number(sets || '0'));
    const parsedReps = Math.max(1, Number(reps || '0'));
    const parsedRest = Math.max(10, Number(rest || '0'));

    if (Number.isNaN(parsedSets) || Number.isNaN(parsedReps) || Number.isNaN(parsedRest)) return;

    await addExerciseToDay(day, exercise.id, {
      sets: parsedSets,
      reps: parsedReps,
      restSeconds: parsedRest,
    });
    setOpen(false);
  };

  return (
    <Screen title="Exercise Detail" subtitle={exercise.name}>
      <GlowCard>
        <ExerciseMediaPreview
          imageUri={exercise.thumbnailImage}
          fallbackImageUri={exercise.gifPreview}
          videoUri={exercise.videoPreviewUrl}
          style={styles.heroImage}
        />
        <Text style={styles.summary}>{summary}</Text>
        {exercise.source === 'api' ? <Text style={styles.sourceNote}>Live media and metadata powered by ExerciseDB.</Text> : null}
      </GlowCard>

      <GlowCard>
        {exercise.overview ? (
          <>
            <Text style={styles.sectionTitle}>Overview</Text>
            <Text style={styles.body}>{exercise.overview}</Text>
          </>
        ) : null}
        <Text style={styles.sectionTitle}>Primary Muscle</Text>
        <Text style={styles.body}>{exercise.primaryMuscle}</Text>
        <Text style={styles.sectionTitle}>Secondary Muscles</Text>
        <Text style={styles.body}>{exercise.secondaryMuscles.length > 0 ? exercise.secondaryMuscles.join(', ') : 'None'}</Text>
      </GlowCard>

      <GlowCard>
        <Text style={styles.sectionTitle}>Instructions</Text>
        <Text style={styles.body}>{exercise.instructions}</Text>
        <Text style={styles.sectionTitle}>Coaching Tips</Text>
        <Text style={styles.body}>{exercise.tips}</Text>
        <Text style={styles.sectionTitle}>Common Mistakes</Text>
        <Text style={styles.body}>{exercise.commonMistakes}</Text>
      </GlowCard>

      <PrimaryButton label="Add To Workout Plan" onPress={() => setOpen(true)} />

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <GlowCard>
            <Text style={styles.modalTitle}>Configure Workout Entry</Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayRow}>
              {WEEK_DAYS.map((item) => {
                const active = item === day;
                return (
                  <Pressable key={item} onPress={() => setDay(item)} style={[styles.dayChip, active && styles.dayChipActive]}>
                    <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>{item.slice(0, 3)}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.inputRow}>
              <InputField label="Sets" value={sets} onChangeText={setSets} />
              <InputField label="Reps" value={reps} onChangeText={setReps} />
              <InputField label="Rest" value={rest} onChangeText={setRest} suffix="sec" />
            </View>

            <View style={styles.buttonRow}>
              <PrimaryButton label="Cancel" onPress={() => setOpen(false)} compact />
              <PrimaryButton label="Save" onPress={() => void onAdd()} compact />
            </View>
          </GlowCard>
        </View>
      </Modal>
    </Screen>
  );
};

const InputField = ({
  label,
  value,
  onChangeText,
  suffix,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  suffix?: string;
}) => (
  <View style={styles.inputWrap}>
    <Text style={styles.inputLabel}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      keyboardType="number-pad"
      style={styles.input}
    />
    {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  heroImage: {
    width: '100%',
    height: 220,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.bgSecondary,
    marginBottom: 8,
  },
  summary: {
    color: theme.colors.accentPrimary,
    fontFamily: typography.body,
    fontSize: 12,
  },
  sourceNote: {
    marginTop: 6,
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 11,
  },
  sectionTitle: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 14,
    marginBottom: 4,
    marginTop: 6,
  },
  body: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    lineHeight: 20,
  },
  overlay: {
    flex: 1,
    padding: 24,
    backgroundColor: 'rgba(2, 6, 14, 0.78)',
    justifyContent: 'center',
  },
  modalTitle: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 16,
  },
  dayRow: {
    marginTop: 10,
    gap: 8,
    paddingBottom: 4,
  },
  dayChip: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.cardAlt,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  dayChipActive: {
    borderColor: theme.colors.accentPrimary,
    backgroundColor: 'rgba(52, 209, 255, 0.2)',
  },
  dayChipText: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
  },
  dayChipTextActive: {
    color: theme.colors.textPrimary,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  inputWrap: {
    flex: 1,
  },
  inputLabel: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    marginBottom: 4,
    fontSize: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.cardAlt,
    borderRadius: theme.radii.md,
    color: theme.colors.textPrimary,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontFamily: typography.body,
  },
  suffix: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 11,
    marginTop: 2,
  },
  buttonRow: {
    marginTop: 14,
    flexDirection: 'row',
    gap: 8,
  },
});
