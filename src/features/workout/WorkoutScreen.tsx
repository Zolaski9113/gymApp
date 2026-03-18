import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
  const profile = useAppStore((state) => state.profile);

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
    if (prev < 0) return;
    if (prev > 1 && curr === 1) {
      setPopupMessage("Un seul exercice restant. Termine la mission.");
      setPopupVisible(true);
    } else if (prev > 0 && curr === 0 && dayEntries.length > 0) {
      setPopupMessage('Mission journaliere completee. Bon travail.');
      setPopupVisible(true);
    }
  }, [pendingEntries.length, dayEntries.length]);

  const exerciseMap = useMemo(() => {
    return new Map(exercises.map((item) => [item.id, item]));
  }, [exercises]);

  const completionRate = dayEntries.length === 0 ? 0 : Math.round((completedCount / dayEntries.length) * 100);

  return (
    <Screen title="SYSTEM WORKOUT" subtitle="Daily mission control">
      <CharacterSpeechBubble
        visible={popupVisible}
        message={popupMessage}
        speakerName="IGRIS"
        characterImage={require('../../../assets/besoinDenleverBakground/igris.png')}
        onDismiss={() => setPopupVisible(false)}
      />

      <GlowCard>
        <Text style={styles.panelLabel}>STATUS</Text>
        <View style={styles.statusRow}>
          <View style={styles.statusBlock}>
            <Text style={styles.statusKey}>LEVEL</Text>
            <Text style={styles.statusValue}>{profile?.level ?? '--'}</Text>
          </View>
          <View style={styles.statusBlock}>
            <Text style={styles.statusKey}>DAY</Text>
            <Text style={styles.statusValue}>{selectedDay.slice(0, 3).toUpperCase()}</Text>
          </View>
          <View style={styles.statusBlock}>
            <Text style={styles.statusKey}>LEFT</Text>
            <Text style={styles.statusValue}>{pendingEntries.length}</Text>
          </View>
        </View>
        <RpgProgressBar value={completedCount} max={Math.max(1, dayEntries.length)} label={`Progress ${completionRate}%`} />
      </GlowCard>

      <GlowCard>
        <Text style={styles.panelLabel}>SELECT DAY</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayRow}>
          {WEEK_DAYS.map((item) => {
            const active = item === selectedDay;
            const dayTotal = entries.filter((entry) => entry.day === item).length;
            return (
              <Pressable key={item} style={[styles.dayChip, active && styles.dayChipActive]} onPress={() => setWorkoutDay(item)}>
                <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>{item.slice(0, 3).toUpperCase()}</Text>
                <Text style={styles.dayChipCount}>{dayTotal}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </GlowCard>

      {dayEntries.length === 0 ? (
        <GlowCard>
          <Text style={styles.emptyTitle}>NO SCHEDULED TRAINING</Text>
          <Text style={styles.emptyBody}>Va dans Planner pour generer ta semaine, puis reviens ici.</Text>
        </GlowCard>
      ) : null}

      {dayEntries.length > 0 && pendingEntries.length === 0 ? (
        <GlowCard>
          <Text style={styles.emptyTitle}>ALL MISSIONS CLEARED</Text>
          <Text style={styles.emptyBody}>Tous les exercices du jour sont valides. Tu peux passer au prochain jour.</Text>
        </GlowCard>
      ) : null}

      {pendingEntries.length > 0 ? (
        <GlowCard>
          <Text style={styles.panelLabel}>ACTIVE MISSIONS</Text>
          <View style={styles.listWrap}>
            {pendingEntries.map((item, index) => {
              const exercise = exerciseMap.get(item.exerciseId);
              return (
                <View key={item.id} style={styles.missionCard}>
                  <View style={styles.missionTop}>
                    <Text style={styles.missionIndex}>#{index + 1}</Text>
                    <Text style={styles.missionName} numberOfLines={2}>{item.exerciseName}</Text>
                  </View>

                  <View style={styles.missionBody}>
                    <View style={styles.missionMetaWrap}>
                      <Text style={styles.missionMeta}>SETS: {item.sets}</Text>
                      <Text style={styles.missionMeta}>REPS: {item.reps}</Text>
                      <Text style={styles.missionMeta}>REST: {item.restSeconds}s</Text>
                    </View>
                    {exercise ? (
                      <MediaImage primaryUri={exercise.gifPreview} fallbackUri={exercise.thumbnailImage} style={styles.gif} />
                    ) : null}
                  </View>

                  <PrimaryButton label="CLAIM CLEAR" onPress={() => void completeExercise(item)} />
                </View>
              );
            })}
          </View>
        </GlowCard>
      ) : null}
    </Screen>
  );
};

const styles = StyleSheet.create({
  panelLabel: {
    color: theme.colors.accentPrimary,
    fontFamily: typography.heading,
    letterSpacing: 1.2,
    fontSize: 11,
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  statusBlock: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: 'rgba(9, 24, 44, 0.84)',
    borderRadius: theme.radii.md,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  statusKey: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 10,
    letterSpacing: 0.7,
  },
  statusValue: {
    color: theme.colors.textPrimary,
    fontFamily: typography.title,
    fontSize: 20,
    marginTop: 4,
  },
  dayRow: {
    gap: 8,
  },
  dayChip: {
    minWidth: 70,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: 'rgba(9, 24, 44, 0.84)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  dayChipActive: {
    borderColor: theme.colors.accentPrimary,
    backgroundColor: 'rgba(38, 108, 220, 0.5)',
  },
  dayChipText: {
    color: theme.colors.textSecondary,
    fontFamily: typography.heading,
    fontSize: 11,
  },
  dayChipTextActive: {
    color: theme.colors.textPrimary,
  },
  dayChipCount: {
    marginTop: 3,
    color: theme.colors.accentPrimary,
    fontFamily: typography.body,
    fontSize: 10,
  },
  emptyTitle: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  emptyBody: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    lineHeight: 19,
  },
  listWrap: {
    gap: 10,
  },
  missionCard: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    backgroundColor: 'rgba(8, 22, 41, 0.82)',
    padding: 10,
    gap: 8,
  },
  missionTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  missionIndex: {
    minWidth: 34,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: theme.colors.accentPrimary,
    borderRadius: 8,
    paddingVertical: 3,
    color: theme.colors.accentPrimary,
    fontFamily: typography.heading,
    fontSize: 11,
  },
  missionName: {
    flex: 1,
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 14,
  },
  missionBody: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  missionMetaWrap: {
    flex: 1,
    gap: 4,
  },
  missionMeta: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 12,
    letterSpacing: 0.3,
  },
  gif: {
    width: 86,
    height: 76,
    borderRadius: 8,
    backgroundColor: theme.colors.bgSecondary,
  },
});
