import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../core/ui/Screen';
import { GlowCard } from '../../core/ui/GlowCard';
import { useAppStore } from '../../store/useAppStore';
import { theme, typography } from '../../core/theme/theme';
import { WEEK_DAYS } from '../../core/constants/gameConfig';
import { PrimaryButton } from '../../core/ui/PrimaryButton';
import { MediaImage } from '../../core/ui/MediaImage';
import { RpgProgressBar } from '../../core/ui/RpgProgressBar';
import { CharacterSpeechBubble } from '../../core/ui/CharacterSpeechBubble';

export const WorkoutScreen = () => {
  const selectedDay = useAppStore((state) => state.selectedWorkoutDay);
  const setWorkoutDay = useAppStore((state) => state.setWorkoutDay);
  const entries = useAppStore((state) => state.plannerEntries);
  const completeExercise = useAppStore((state) => state.completeExercise);
  const exercises = useAppStore((state) => state.exercises);
  const logs = useAppStore((state) => state.workoutLogs);

  const dayEntries = entries.filter((entry) => entry.day === selectedDay);
  const completedExerciseIds = new Set(
    logs.filter((log) => log.day === selectedDay).map((log) => log.exerciseId),
  );
  const pendingEntries = dayEntries.filter((item) => !completedExerciseIds.has(item.exerciseId));
  const completedCount = dayEntries.filter((item) => completedExerciseIds.has(item.exerciseId)).length;

  const [popupVisible, setPopupVisible] = useState(false);
  const [popupMessage, setPopupMessage] = useState('');
  const prevPendingCountRef = useRef(-1);

  useEffect(() => {
    const prev = prevPendingCountRef.current;
    const curr = pendingEntries.length;
    prevPendingCountRef.current = curr;
    if (prev < 0) return; // skip initial mount
    if (prev > 1 && curr === 1) {
      setPopupMessage("Un seul exercice restant. Ne lâche pas maintenant, Chasseur.");
      setPopupVisible(true);
    } else if (prev > 0 && curr === 0 && dayEntries.length > 0) {
      setPopupMessage('Mission accomplie. Ta puissance grandit.');
      setPopupVisible(true);
    }
  }, [pendingEntries.length, dayEntries.length]);

  const exerciseMap = useMemo(() => {
    return new Map(exercises.map((item) => [item.id, item]));
  }, [exercises]);

  return (
    <Screen title="Active Workout" subtitle="Complete sets and earn XP" scroll={false}>
      <CharacterSpeechBubble
        visible={popupVisible}
        message={popupMessage}
        speakerName="IGRIS"
        characterImage={require('../../../assets/besoinDenleverBakground/igris.png')}
        onDismiss={() => setPopupVisible(false)}
      />
      <View style={styles.container}>
        <FlatList
          horizontal
          data={WEEK_DAYS}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.dayRow}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => {
            const active = item === selectedDay;
            return (
              <Pressable style={[styles.dayChip, active && styles.dayChipActive]} onPress={() => setWorkoutDay(item)}>
                <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>{item.slice(0, 3)}</Text>
              </Pressable>
            );
          }}
        />

        <GlowCard>
          <Text style={styles.progressTitle}>Mission Progress</Text>
          <RpgProgressBar value={completedCount} max={Math.max(1, dayEntries.length)} />
        </GlowCard>

        {dayEntries.length === 0 ? (
          <GlowCard>
            <Text style={styles.emptyTitle}>No training scheduled</Text>
            <Text style={styles.emptyBody}>Add exercises in the Exercise Codex or generate a program.</Text>
          </GlowCard>
        ) : pendingEntries.length === 0 ? (
          <GlowCard>
            <Text style={styles.emptyTitle}>Workout completed</Text>
            <Text style={styles.emptyBody}>Excellent. All exercises for today are done.</Text>
          </GlowCard>
        ) : (
          <FlatList
            data={pendingEntries}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => {
              const exercise = exerciseMap.get(item.exerciseId);
              return (
                <GlowCard>
                  <View style={styles.headRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.name}>{item.exerciseName}</Text>
                      <Text style={styles.meta}>
                        {item.sets} sets • {item.reps} reps • Rest {item.restSeconds}s
                      </Text>
                    </View>
                    {exercise ? (
                      <MediaImage primaryUri={exercise.gifPreview} fallbackUri={exercise.thumbnailImage} style={styles.gif} />
                    ) : null}
                  </View>
                  <PrimaryButton label="Complete Exercise" onPress={() => void completeExercise(item)} />
                </GlowCard>
              );
            }}
          />
        )}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  dayRow: {
    gap: 8,
    marginBottom: theme.spacing.md,
  },
  dayChip: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.cardAlt,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: theme.radii.pill,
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
  emptyTitle: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    marginBottom: 6,
  },
  emptyBody: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
  },
  progressTitle: {
    color: theme.colors.accentPrimary,
    fontFamily: typography.heading,
    marginBottom: 8,
  },
  listContent: {
    gap: theme.spacing.md,
    paddingBottom: 120,
  },
  headRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  name: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 16,
  },
  meta: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    marginTop: 4,
  },
  gif: {
    width: 86,
    height: 86,
    borderRadius: 10,
    backgroundColor: theme.colors.bgSecondary,
  },
});
