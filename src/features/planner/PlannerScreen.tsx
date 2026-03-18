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
import { RpgProgressBar } from '../../core/ui/RpgProgressBar';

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
  const [editing, setEditing] = useState(false);
  const [selectedMove, setSelectedMove] = useState<number | null>(null);

  const exerciseMap = useMemo(() => new Map(exercises.map((item) => [item.id, item])), [exercises]);

  const grouped = useMemo(() => {
    return WEEK_DAYS.map((day) => {
      const dayEntries = entries.filter((entry) => entry.day === day);
      const completedSet = new Set(logs.filter((log) => log.day === day).map((log) => log.exerciseId));
      const completedCount = dayEntries.filter((entry) => completedSet.has(entry.exerciseId)).length;
      const progress = dayEntries.length === 0 ? 0 : Math.round((completedCount / dayEntries.length) * 100);
      return { day, entries: dayEntries, completedCount, progress };
    });
  }, [entries, logs]);

  const weeklyTotal = entries.length;
  const weeklyCompleted = grouped.reduce((sum, item) => sum + item.completedCount, 0);

  return (
    <Screen title="SYSTEM PLANNER" subtitle="Weekly command board">
      <GlowCard>
        <Text style={styles.panelLabel}>WEEK STATUS</Text>
        <View style={styles.overviewRow}>
          <View style={styles.statusBlock}>
            <Text style={styles.statusKey}>TOTAL</Text>
            <Text style={styles.statusValue}>{weeklyTotal}</Text>
          </View>
          <View style={styles.statusBlock}>
            <Text style={styles.statusKey}>DONE</Text>
            <Text style={styles.statusValue}>{weeklyCompleted}</Text>
          </View>
          <View style={styles.statusBlock}>
            <Text style={styles.statusKey}>MODE</Text>
            <Text style={styles.statusValueSmall}>{editing ? 'EDIT' : 'VIEW'}</Text>
          </View>
        </View>
        <RpgProgressBar value={weeklyCompleted} max={Math.max(1, weeklyTotal)} label="Weekly completion" />
      </GlowCard>

      <GlowCard>
        <Text style={styles.panelLabel}>PROGRAM CONFIG</Text>

        <View style={styles.row}>
          {[3, 4, 5, 6].map((option) => (
            <Pressable
              key={option}
              style={[styles.chip, dayCount === option && styles.chipActive]}
              onPress={() => setDayCount(option)}
            >
              <Text style={[styles.chipText, dayCount === option && styles.chipTextActive]}>{option} DAYS</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.rowWrap}>
          {STYLES.map((option) => (
            <Pressable
              key={option}
              style={[styles.chip, style === option && styles.chipActive]}
              onPress={() => setStyle(option)}
            >
              <Text style={[styles.chipText, style === option && styles.chipTextActive]}>{option.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.actionsColumn}>
          <PrimaryButton label="GENERATE PROGRAM" onPress={() => void generate(dayCount, style)} />
          <PrimaryButton
            label={editing ? 'EXIT EDIT MODE' : 'ENTER EDIT MODE'}
            onPress={() => {
              setEditing((value) => !value);
              setSelectedMove(null);
            }}
          />
          <PrimaryButton
            label="RESET PROGRAM"
            onPress={() => {
              setEditing(false);
              setSelectedMove(null);
              void clearWeeklyProgram();
            }}
          />
        </View>
      </GlowCard>

      <GlowCard>
        <Text style={styles.panelLabel}>WEEKLY BOARD</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.boardRow}>
          {grouped.map((group) => (
            <View key={group.day} style={styles.boardCell}>
              <Text style={styles.boardDay}>{group.day.slice(0, 3).toUpperCase()}</Text>
              <Text style={styles.boardCount}>{group.entries.length}</Text>
              <Text style={styles.boardProgress}>{group.entries.length > 0 ? `${group.progress}%` : 'REST'}</Text>
            </View>
          ))}
        </ScrollView>
      </GlowCard>

      {grouped.map((group) => (
        <GlowCard key={group.day}>
          <View style={styles.dayHeader}>
            <View>
              <Text style={styles.dayTitle}>{group.day.toUpperCase()}</Text>
              <Text style={styles.dayFocus}>{getDayFocusLabel(group.entries)}</Text>
            </View>
            <Text style={styles.dayMeta}>{group.completedCount}/{group.entries.length} DONE</Text>
          </View>

          {group.entries.length === 0 ? (
            <Text style={styles.restText}>No exercise scheduled.</Text>
          ) : (
            <View style={styles.dayEntriesWrap}>
              {group.entries.map((entry) => {
                const exercise = exerciseMap.get(entry.exerciseId);
                const completed = logs.some((log) => log.day === entry.day && log.exerciseId === entry.exerciseId);
                const showMove = editing || selectedMove === entry.id;

                return (
                  <View key={entry.id} style={styles.entryCard}>
                    <MediaImage
                      primaryUri={exercise?.thumbnailImage}
                      fallbackUri={exercise?.gifPreview}
                      style={styles.thumb}
                    />

                    <View style={styles.entryContent}>
                      <Text style={styles.entryName} numberOfLines={2}>{entry.exerciseName}</Text>
                      <Text style={styles.entryMeta}>{entry.sets}x{entry.reps} • REST {entry.restSeconds}s</Text>

                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.moveRow}>
                        {WEEK_DAYS.map((targetDay) => {
                          const active = targetDay === entry.day;
                          if (!showMove && !active) return null;

                          return (
                            <Pressable
                              key={`${entry.id}-${targetDay}`}
                              style={[styles.moveChip, active && styles.moveChipActive]}
                              onPress={() => {
                                if (active) return;
                                void movePlannerEntry(entry.id, targetDay);
                                setSelectedMove(null);
                              }}
                            >
                              <Text style={[styles.moveChipText, active && styles.moveChipTextActive]}>{targetDay.slice(0, 3).toUpperCase()}</Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>
                    </View>

                    <View style={styles.entryRight}>
                      <Pressable
                        style={styles.swapButton}
                        onPress={() => setSelectedMove(selectedMove === entry.id ? null : entry.id)}
                      >
                        <Ionicons name="swap-horizontal" size={16} color={theme.colors.accentPrimary} />
                      </Pressable>
                      <Ionicons
                        name={completed ? 'checkmark-circle' : 'ellipse-outline'}
                        size={20}
                        color={completed ? theme.colors.accentSuccess : theme.colors.textSecondary}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </GlowCard>
      ))}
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
  overviewRow: {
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
  statusValueSmall: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 13,
    marginTop: 8,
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
  },
  chip: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: 'rgba(9, 24, 44, 0.84)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  chipActive: {
    borderColor: theme.colors.accentPrimary,
    backgroundColor: 'rgba(38, 108, 220, 0.5)',
  },
  chipText: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 11,
  },
  chipTextActive: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
  },
  actionsColumn: {
    gap: 8,
    marginTop: 10,
  },
  boardRow: {
    gap: 8,
  },
  boardCell: {
    width: 78,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: 'rgba(9, 24, 44, 0.84)',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  boardDay: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 10,
  },
  boardCount: {
    marginTop: 4,
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 18,
  },
  boardProgress: {
    marginTop: 2,
    color: theme.colors.accentPrimary,
    fontFamily: typography.body,
    fontSize: 10,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  dayTitle: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 15,
    letterSpacing: 0.5,
  },
  dayFocus: {
    marginTop: 2,
    color: theme.colors.accentPrimary,
    fontFamily: typography.body,
    fontSize: 11,
  },
  dayMeta: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 11,
    marginTop: 2,
  },
  restText: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
  },
  dayEntriesWrap: {
    gap: 8,
  },
  entryCard: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    backgroundColor: 'rgba(8, 22, 41, 0.82)',
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
  thumb: {
    width: 74,
    height: 68,
    borderRadius: 8,
    backgroundColor: theme.colors.bgSecondary,
  },
  entryContent: {
    flex: 1,
  },
  entryName: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 13,
    minHeight: 34,
  },
  entryMeta: {
    marginTop: 3,
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 11,
  },
  moveRow: {
    marginTop: 7,
    gap: 6,
  },
  moveChip: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    backgroundColor: 'rgba(7, 20, 36, 0.95)',
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  moveChipActive: {
    borderColor: theme.colors.accentPrimary,
    backgroundColor: 'rgba(38, 108, 220, 0.5)',
  },
  moveChipText: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 10,
  },
  moveChipTextActive: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
  },
  entryRight: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  swapButton: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: 'rgba(7, 20, 36, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
