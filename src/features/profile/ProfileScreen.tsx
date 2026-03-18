import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { format, parseISO, subDays } from 'date-fns';
import { Screen } from '../../core/ui/Screen';
import { SystemPanel } from '../../core/ui/SystemPanel';
import { useAppStore } from '../../store/useAppStore';
import { theme, typography } from '../../core/theme/theme';
import { MiniBarChart } from '../../core/ui/MiniBarChart';
import { PrimaryButton } from '../../core/ui/PrimaryButton';

const QUEST_LIMITS: Record<string, { min: number; max: number; step: number }> = {
  pushups: { min: 10, max: 300, step: 5 },
  situps: { min: 10, max: 300, step: 5 },
  run: { min: 1, max: 42, step: 1 },
  burpees: { min: 5, max: 200, step: 5 },
};

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

const dotStyle = (unlocked: boolean) => ({
  width: 10,
  height: 10,
  marginTop: 5,
  borderRadius: theme.radii.pill,
  backgroundColor: unlocked ? theme.colors.accentSuccess : theme.colors.cardAlt,
  borderWidth: 1,
  borderColor: unlocked ? theme.colors.accentSuccess : theme.colors.border,
});

export const ProfileScreen = () => {
  const profile = useAppStore((state) => state.profile);
  const quests = useAppStore((state) => state.quests);
  const updateQuestTarget = useAppStore((state) => state.updateQuestTarget);
  const resetPlayerStats = useAppStore((state) => state.resetPlayerStats);
  const logs = useAppStore((state) => state.workoutLogs);
  const personalRecords = useAppStore((state) => state.personalRecords);
  const bodyweightLogs = useAppStore((state) => state.bodyweightLogs);
  const logBodyweight = useAppStore((state) => state.logBodyweight);

  const [weightInput, setWeightInput] = useState('');
  const [isEditingQuests, setIsEditingQuests] = useState(false);
  const [questDrafts, setQuestDrafts] = useState<Record<string, number>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  const orderedQuests = useMemo(() => {
    const order = new Map<string, number>([
      ['pushups', 0],
      ['situps', 1],
      ['run', 2],
      ['burpees', 3],
    ]);

    return [...quests].sort((a, b) => {
      const aOrder = order.get(a.id) ?? 99;
      const bOrder = order.get(b.id) ?? 99;
      return aOrder - bOrder || a.label.localeCompare(b.label);
    });
  }, [quests]);

  if (!profile) return null;

  const achievements = [
    {
      id: 'first-workout',
      title: 'First Blood',
      description: 'Complete your first recorded workout.',
      unlocked: logs.length > 0,
    },
    {
      id: 'level-5',
      title: 'Rising Hunter',
      description: 'Reach level 5.',
      unlocked: profile.level >= 5,
    },
    {
      id: 'quest-master',
      title: 'Quest Master',
      description: 'Complete every daily quest in one day.',
      unlocked: false,
    },
  ];

  const xpPoints = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, idx) => {
      const dateValue = subDays(new Date(), 6 - idx);
      const key = format(dateValue, 'yyyy-MM-dd');
      const label = format(dateValue, 'EEE');
      const value = logs
        .filter((log) => format(parseISO(log.completedAt), 'yyyy-MM-dd') === key)
        .reduce((sum, log) => sum + log.xpEarned, 0);
      return { label, value };
    });
    return days;
  }, [logs]);

  const bodyweightPoints = useMemo(() => {
    const latest = [...bodyweightLogs]
      .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime())
      .slice(-7);

    if (latest.length === 0) {
      return Array.from({ length: 7 }, (_, idx) => ({
        label: `D${idx + 1}`,
        value: 0,
      }));
    }

    return latest.map((entry) => ({
      label: format(parseISO(entry.recordedAt), 'MM/dd'),
      value: Number(entry.weightKg.toFixed(1)),
    }));
  }, [bodyweightLogs]);

  const onLogBodyweight = async () => {
    const numeric = Number(weightInput);
    if (Number.isNaN(numeric) || numeric <= 0) return;
    await logBodyweight(Number(numeric.toFixed(1)));
    setWeightInput('');
  };

  const onStartQuestEdit = () => {
    const drafts: Record<string, number> = {};
    for (const quest of orderedQuests) {
      drafts[quest.id] = quest.goal;
    }
    setQuestDrafts(drafts);
    setIsEditingQuests(true);
  };

  const onConfirmQuestEdit = async () => {
    for (const quest of orderedQuests) {
      const limits = QUEST_LIMITS[quest.id] ?? { min: 1, max: 300, step: 1 };
      const draftGoal = questDrafts[quest.id] ?? quest.goal;
      const stepped = Math.round(draftGoal / limits.step) * limits.step;
      const nextGoal = clamp(stepped, limits.min, limits.max);
      if (nextGoal !== quest.goal) {
        await updateQuestTarget(quest.id, nextGoal);
      }
    }
    setIsEditingQuests(false);
  };

  return (
    <Screen title="SYSTEM PROFILE" subtitle="History, streaks, and achievements">
      <SystemPanel>
        <Text style={styles.panelTitle}>PLAYER INFO</Text>
        <Text style={styles.name}>Player One</Text>
        <Text style={styles.meta}>Current level: {profile.level}</Text>
        <Text style={styles.meta}>Total XP earned: {profile.totalXp}</Text>
        <Text style={styles.meta}>Current streak: {profile.streak}</Text>
        <Text style={styles.meta}>Current bodyweight: {profile.bodyWeightKg ? `${profile.bodyWeightKg} kg` : 'Not logged'}</Text>
        <View style={styles.resetWrap}>
          <PrimaryButton
            label={confirmReset ? 'Confirm Reset Stats' : 'Reset Stats'}
            onPress={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                return;
              }
              setConfirmReset(false);
              void resetPlayerStats();
            }}
            compact
          />
          {confirmReset ? (
            <Text style={styles.resetHint}>Tap again to confirm. This clears XP, level, streak, logs, weight history, and records.</Text>
          ) : null}
        </View>
      </SystemPanel>

      <SystemPanel>
        <Text style={styles.panelTitle}>7-DAY XP TREND</Text>
        <MiniBarChart title="" points={xpPoints} suffix="" />
      </SystemPanel>

      <SystemPanel>
        <Text style={styles.panelTitle}>BODYWEIGHT TREND</Text>
        <MiniBarChart title="" points={bodyweightPoints} suffix="kg" />
        <View style={styles.weightRow}>
          <TextInput
            value={weightInput}
            onChangeText={setWeightInput}
            keyboardType="decimal-pad"
            placeholder="Log weight (kg)"
            placeholderTextColor={theme.colors.textSecondary}
            style={styles.input}
          />
          <PrimaryButton label="Save" onPress={() => void onLogBodyweight()} compact />
        </View>
      </SystemPanel>

      <SystemPanel>
        <Text style={styles.panelTitle}>DAILY QUEST TARGETS</Text>
        {!isEditingQuests ? (
          <View style={styles.questSummaryWrap}>
            {orderedQuests.slice(0, 3).map((quest) => (
              <Text key={quest.id} style={styles.itemDescription}>
                {quest.label}: {quest.goal} target
              </Text>
            ))}
            <PrimaryButton label="Edit Quests" onPress={onStartQuestEdit} compact />
          </View>
        ) : (
          <View style={styles.questEditorWrap}>
            {orderedQuests.map((quest) => {
              const limits = QUEST_LIMITS[quest.id] ?? { min: 1, max: 300, step: 1 };
              const draft = questDrafts[quest.id] ?? quest.goal;

              return (
                <View key={quest.id} style={styles.questEditorRow}>
                  <View style={styles.questEditorHead}>
                    <Text style={styles.itemTitle}>{quest.label}</Text>
                    <Text style={styles.itemDescription}>{quest.progress} / {quest.goal} completed</Text>
                  </View>

                  <View style={styles.questAdjustRow}>
                    <Pressable
                      style={styles.adjustButton}
                      onPress={() =>
                        setQuestDrafts((prev) => ({
                          ...prev,
                          [quest.id]: clamp(draft - limits.step, limits.min, limits.max),
                        }))
                      }
                    >
                      <Text style={styles.adjustButtonLabel}>-</Text>
                    </Pressable>

                    <TextInput
                      value={String(draft)}
                      keyboardType="number-pad"
                      style={styles.questTargetInput}
                      onChangeText={(value) => {
                        const parsed = Number.parseInt(value, 10);
                        if (Number.isNaN(parsed)) return;
                        setQuestDrafts((prev) => ({
                          ...prev,
                          [quest.id]: clamp(parsed, limits.min, limits.max),
                        }));
                      }}
                    />

                    <Pressable
                      style={styles.adjustButton}
                      onPress={() =>
                        setQuestDrafts((prev) => ({
                          ...prev,
                          [quest.id]: clamp(draft + limits.step, limits.min, limits.max),
                        }))
                      }
                    >
                      <Text style={styles.adjustButtonLabel}>+</Text>
                    </Pressable>
                  </View>

                  <Slider
                    value={draft}
                    minimumValue={limits.min}
                    maximumValue={limits.max}
                    step={limits.step}
                    minimumTrackTintColor={theme.colors.accentPrimary}
                    maximumTrackTintColor={theme.colors.border}
                    thumbTintColor={theme.colors.accentSecondary}
                    onValueChange={(value) => {
                      setQuestDrafts((prev) => ({
                        ...prev,
                        [quest.id]: value,
                      }));
                    }}
                  />
                </View>
              );
            })}

            <PrimaryButton label="OK" onPress={() => void onConfirmQuestEdit()} />
          </View>
        )}
      </SystemPanel>

      <SystemPanel>
        <Text style={styles.panelTitle}>ACHIEVEMENTS</Text>
        {achievements.map((achievement) => (
          <View key={achievement.id} style={styles.itemRow}>
            <View style={dotStyle(achievement.unlocked)} />
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{achievement.title}</Text>
              <Text style={styles.itemDescription}>{achievement.description}</Text>
            </View>
          </View>
        ))}
      </SystemPanel>

      <SystemPanel>
        <Text style={styles.panelTitle}>PERSONAL RECORDS</Text>
        {personalRecords.length === 0 ? (
          <Text style={styles.itemDescription}>No personal records yet. Complete workouts to create them.</Text>
        ) : (
          personalRecords.slice(0, 8).map((record) => (
            <View key={record.exerciseId} style={styles.itemRow}>
              <View style={dotStyle(true)} />
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{record.exerciseName}</Text>
                <Text style={styles.itemDescription}>
                  Best reps: {record.bestSetReps} • Best volume: {record.bestVolume}
                </Text>
              </View>
            </View>
          ))
        )}
      </SystemPanel>

      <SystemPanel>
        <Text style={styles.panelTitle}>RECENT WORKOUTS</Text>
        {logs.length === 0 ? (
          <Text style={styles.itemDescription}>No workouts logged yet.</Text>
        ) : (
          logs.slice(0, 8).map((log) => (
            <View key={log.id} style={styles.itemRow}>
              <View style={dotStyle(true)} />
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{log.exerciseName}</Text>
                <Text style={styles.itemDescription}>
                  {log.completedSets} sets • +{log.xpEarned} XP • {format(new Date(log.completedAt), 'MMM d, HH:mm')}
                </Text>
              </View>
            </View>
          ))
        )}
      </SystemPanel>
    </Screen>
  );
};

const styles = StyleSheet.create({
  panelTitle: {
    color: '#3ca8ff',
    fontFamily: typography.title,
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: 1.2,
    textShadowColor: '#3ca8ff',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
    textTransform: 'uppercase',
  },
  name: {
    color: theme.colors.textPrimary,
    fontFamily: typography.title,
    fontSize: 22,
    marginBottom: 10,
  },
  meta: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    marginBottom: 4,
  },
  sectionTitle: {
    color: theme.colors.accentPrimary,
    fontFamily: typography.heading,
    fontSize: 16,
    marginBottom: 10,
  },
  itemRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  itemTitle: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 14,
  },
  itemDescription: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 12,
    flexShrink: 1,
  },
  weightRow: {
    marginTop: 10,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  resetWrap: {
    marginTop: 10,
    gap: 6,
  },
  resetHint: {
    color: theme.colors.danger,
    fontFamily: typography.body,
    fontSize: 11,
    lineHeight: 16,
  },
  questSummaryWrap: {
    gap: 8,
  },
  questEditorWrap: {
    gap: 12,
  },
  questEditorRow: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.cardAlt,
    padding: 10,
    gap: 8,
  },
  questEditorHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  questAdjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  adjustButton: {
    width: 30,
    height: 30,
    borderRadius: theme.radii.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.card,
  },
  adjustButtonLabel: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 16,
    lineHeight: 16,
  },
  questTargetInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.sm,
    backgroundColor: theme.colors.bgSecondary,
    color: theme.colors.textPrimary,
    fontFamily: typography.body,
    textAlign: 'center',
    paddingVertical: 7,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.cardAlt,
    color: theme.colors.textPrimary,
    fontFamily: typography.body,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
});
