import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../core/ui/Screen';
import { GlowCard } from '../../core/ui/GlowCard';
import { useAppStore } from '../../store/useAppStore';
import { theme, typography } from '../../core/theme/theme';
import { PrimaryButton } from '../../core/ui/PrimaryButton';
import { ProgramStyle } from '../programs/programGenerator';
import { WEEK_DAYS } from '../../core/constants/gameConfig';
import { MediaImage } from '../../core/ui/MediaImage';
import { StaggerReveal } from '../../core/ui/StaggerReveal';

const STYLES: ProgramStyle[] = ['Push Pull Legs', 'Upper Lower', 'Full Body'];

const getDayFocusLabel = (entriesForDay: { exerciseName: string }[]): string => {
  const names = entriesForDay.map((entry) => entry.exerciseName.toLowerCase()).join(' ');
  if (!names) return 'Rest Day';
  if (names.includes('squat') || names.includes('lunge') || names.includes('leg')) return 'Leg Focus';
  if (names.includes('press') || names.includes('push')) return 'Push Focus';
  if (names.includes('row') || names.includes('pull') || names.includes('lat')) return 'Pull Focus';
  if (names.includes('run') || names.includes('burpee')) return 'Conditioning';
  return 'Mixed Session';
};

export const PlannerScreen = () => {
  const entries = useAppStore((state) => state.plannerEntries);
  const exercises = useAppStore((state) => state.exercises);
  const logs = useAppStore((state) => state.workoutLogs);
  const generate = useAppStore((state) => state.generateWeeklyProgram);
  const clearWeeklyProgram = useAppStore((state) => state.clearWeeklyProgram);
  const movePlannerEntry = useAppStore((state) => state.movePlannerEntry);

  const [dayCount, setDayCount] = useState(4);
  const [style, setStyle] = useState<ProgramStyle>('Push Pull Legs');
  const [selectedMove, setSelectedMove] = useState<number | null>(null);
  const [editMode, setEditMode] = useState(false);

  const exerciseMap = useMemo(() => new Map(exercises.map((item) => [item.id, item])), [exercises]);

  const grouped = useMemo(() => {
    return WEEK_DAYS.map((day) => {
      const dayEntries = entries.filter((entry) => entry.day === day);
      const completedSet = new Set(logs.filter((log) => log.day === day).map((log) => log.exerciseId));
      const completedCount = dayEntries.filter((entry) => completedSet.has(entry.exerciseId)).length;
      const progress = dayEntries.length === 0 ? 0 : Math.round((completedCount / dayEntries.length) * 100);

      return {
        day,
        entries: dayEntries,
        completedCount,
        progress,
      };
    });
  }, [entries, logs]);

  return (
    <Screen title="Mission Planner" subtitle="Build your weekly dungeon run">
      <GlowCard>
        <Text style={styles.sectionTitle}>Weekly Planner Overview</Text>
        <Text style={styles.sectionSubtext}>Select split and frequency, then generate a realistic weekly plan.</Text>

        <View style={styles.row}>
          {[3, 4, 5, 6].map((option) => (
            <PrimaryChip
              key={option}
              active={dayCount === option}
              label={`${option} Days`}
              onPress={() => setDayCount(option)}
            />
          ))}
        </View>

        <View style={styles.rowWrap}>
          {STYLES.map((option) => (
            <PrimaryChip
              key={option}
              active={style === option}
              label={option}
              onPress={() => setStyle(option)}
            />
          ))}
        </View>
      </GlowCard>

      <View style={styles.calendarStrip}>
        {grouped.map((group) => (
          <View key={group.day} style={styles.calendarCell}>
            <Text style={styles.calendarDay}>{group.day.slice(0, 3)}</Text>
            <Text style={group.entries.length > 0 ? styles.calendarWorkout : styles.calendarRest}>
              {group.entries.length > 0 ? `${group.progress}%` : 'REST'}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.cardsSection}>
        {grouped.map((group, index) => (
          <StaggerReveal key={group.day} index={index}>
            <GlowCard>
              <View style={styles.dayHeader}>
                <View style={styles.dayTitleWrap}>
                  <Text style={styles.dayTitle}>{group.day}</Text>
                  <View style={styles.focusBadge}>
                    <Text style={styles.focusBadgeText}>{getDayFocusLabel(group.entries)}</Text>
                  </View>
                </View>
                <Text style={styles.dayMeta}>
                  {group.completedCount}/{group.entries.length} complete
                </Text>
              </View>

              {group.entries.length === 0 ? (
                <Text style={styles.empty}>Rest and recover.</Text>
              ) : (
                group.entries.map((entry) => {
                  const exercise = exerciseMap.get(entry.exerciseId);
                  const completed = logs.some((log) => log.day === entry.day && log.exerciseId === entry.exerciseId);

                  return (
                    <View key={entry.id} style={styles.exerciseCard}>
                      <MediaImage
                        primaryUri={exercise?.thumbnailImage}
                        fallbackUri={exercise?.gifPreview}
                        style={styles.thumb}
                      />

                      <View style={styles.exerciseContent}>
                        <Text style={styles.entryName}>{entry.exerciseName}</Text>
                        <Text style={styles.entryMeta}>
                          {entry.sets}x{entry.reps} • Rest {entry.restSeconds}s
                        </Text>

                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.moveRow}>
                          {WEEK_DAYS.map((day) => {
                            const active = day === entry.day;
                            const shown = editMode || selectedMove === entry.id;
                            if (!shown && !active) return null;
                            return (
                              <Pressable
                                key={`${entry.id}-${day}`}
                                style={[styles.moveChip, active && styles.moveChipActive]}
                                onPress={() => {
                                  if (active) return;
                                  void movePlannerEntry(entry.id, day);
                                  setSelectedMove(null);
                                }}
                              >
                                <Text style={[styles.moveChipText, active && styles.moveChipTextActive]}>{day.slice(0, 3)}</Text>
                              </Pressable>
                            );
                          })}
                        </ScrollView>
                      </View>

                      <View style={styles.rightRail}>
                        <Pressable
                          onPress={() => setSelectedMove(selectedMove === entry.id ? null : entry.id)}
                          style={styles.iconButton}
                        >
                          <Ionicons name="swap-horizontal" size={18} color={theme.colors.accentPrimary} />
                        </Pressable>
                        {completed ? (
                          <Ionicons name="checkmark-circle" size={22} color={theme.colors.accentSuccess} />
                        ) : (
                          <Ionicons name="ellipse-outline" size={20} color={theme.colors.textSecondary} />
                        )}
                      </View>
                    </View>
                  );
                })
              )}
            </GlowCard>
          </StaggerReveal>
        ))}
      </View>

      <GlowCard>
        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>Program Actions</Text>
          <PrimaryButton label="Generate Program" onPress={() => void generate(dayCount, style)} />
          <PrimaryButton
            label={editMode ? 'Editing Enabled' : 'Edit Program'}
            onPress={() => {
              setEditMode((value) => !value);
              setSelectedMove(null);
            }}
          />
          <PrimaryButton
            label="Reset Program"
            onPress={() => {
              setEditMode(false);
              setSelectedMove(null);
              void clearWeeklyProgram();
            }}
          />
        </View>
      </GlowCard>
    </Screen>
  );
};

const PrimaryChip = ({
  active,
  label,
  onPress,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
}) => (
  <Text onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
    {label}
  </Text>
);

const styles = StyleSheet.create({
  sectionTitle: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    marginBottom: 8,
    fontSize: 16,
  },
  sectionSubtext: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    marginBottom: 10,
    fontSize: 12,
    lineHeight: 18,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 2,
  },
  chip: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.textSecondary,
    backgroundColor: theme.colors.cardAlt,
    borderRadius: theme.radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontFamily: typography.body,
    overflow: 'hidden',
  },
  chipActive: {
    borderColor: theme.colors.accentPrimary,
    color: theme.colors.textPrimary,
    backgroundColor: 'rgba(127, 100, 255, 0.28)',
  },
  calendarStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(20, 26, 58, 0.7)',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.md,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  calendarCell: {
    alignItems: 'center',
    minWidth: 40,
  },
  calendarDay: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 11,
  },
  calendarWorkout: {
    marginTop: 4,
    color: theme.colors.accentPrimary,
    fontFamily: typography.heading,
    fontSize: 11,
  },
  calendarRest: {
    marginTop: 4,
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 11,
  },
  cardsSection: {
    gap: theme.spacing.sm,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dayTitleWrap: {
    gap: 6,
  },
  dayTitle: {
    color: theme.colors.accentPrimary,
    fontFamily: typography.heading,
    fontSize: 15,
  },
  focusBadge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: theme.colors.accentPurple,
    borderRadius: theme.radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(180, 80, 255, 0.18)',
  },
  focusBadgeText: {
    color: theme.colors.textPrimary,
    fontFamily: typography.body,
    fontSize: 10,
  },
  dayMeta: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 12,
  },
  empty: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
  },
  exerciseCard: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    backgroundColor: theme.colors.cardAlt,
    flexDirection: 'row',
    padding: 8,
    gap: 8,
  },
  thumb: {
    width: 76,
    height: 64,
    borderRadius: 8,
    backgroundColor: theme.colors.bgSecondary,
  },
  exerciseContent: {
    flex: 1,
  },
  entryName: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 13,
  },
  entryMeta: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 12,
    marginTop: 2,
  },
  rightRail: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconButton: {
    padding: 2,
  },
  moveRow: {
    marginTop: 6,
    gap: 6,
  },
  moveChip: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    borderRadius: theme.radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  moveChipActive: {
    borderColor: theme.colors.accentPrimary,
    backgroundColor: 'rgba(69, 216, 255, 0.2)',
  },
  moveChipText: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 11,
  },
  moveChipTextActive: {
    color: theme.colors.textPrimary,
  },
  actionsSection: {
    gap: theme.spacing.sm,
    paddingTop: 2,
  },
});
