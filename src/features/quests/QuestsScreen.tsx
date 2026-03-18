import { useEffect, useRef, useState } from 'react';

import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '../../core/ui/Screen';
import { useAppStore } from '../../store/useAppStore';
import { QuestTaskRow } from '../../core/ui/QuestTaskRow';
import { theme, typography } from '../../core/theme/theme';
import { SystemPanel } from '../../core/ui/SystemPanel';
import { PrimaryButton } from '../../core/ui/PrimaryButton';


export const QuestsScreen = () => {
  const quests = useAppStore((state) => state.quests);
  const incrementQuest = useAppStore((state) => state.incrementQuest);
  const allDone = quests.length > 0 && quests.every((quest) => quest.completedToday);

  return (
    <Screen title="SYSTEM QUESTS" subtitle="Daily quest info">
      <SystemPanel>
        <Text style={styles.panelTitle}>QUEST INFO</Text>
        <View style={styles.questInfoRow}>
          <Text style={styles.questLabel}>DAILY QUEST : TRAIN TO BECOME A FORMIDABLE CHALLENGER</Text>
        </View>
        <View style={styles.questListHeader}>
          <Text style={styles.questListTitle}>GOALS</Text>
        </View>
        <View style={styles.questListWrap}>
          {quests.map((quest) => (
            <View key={quest.id} style={styles.questRow}>
              <Text style={styles.questName}>{quest.label.toUpperCase()}</Text>
              <Text style={[styles.questProgress, quest.completedToday && styles.questDone]}>{quest.progress} / {quest.goal}</Text>
              <Text style={styles.questReward}>+{quest.xpReward} XP</Text>
              <PrimaryButton
                compact
                label={quest.completedToday ? 'COMPLETED' : '+1'}
                onPress={() => incrementQuest(quest.id, 1)}
                disabled={quest.completedToday}
                style={styles.questButton}
              />
            </View>
          ))}
        </View>
        <View style={styles.rewardRow}>
          <Text style={styles.rewardLabel}>Reward :</Text>
          <Text style={styles.rewardValue}>{quests.reduce((sum, q) => sum + q.xpReward, 0)} XP</Text>
        </View>
      </SystemPanel>
      {/* Removed bottom buttons for minimal Solo Leveling system window look */}
    </Screen>
  );
};

const styles = StyleSheet.create({
  panelTitle: {
    color: '#3ca8ff',
    fontFamily: typography.title,
    fontSize: 22,
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: 1.2,
    textShadowColor: '#3ca8ff',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  questInfoRow: {
    marginBottom: 10,
  },
  questLabel: {
    color: theme.colors.textSecondary,
    fontFamily: typography.heading,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 2,
  },
  questListHeader: {
    marginBottom: 6,
  },
  questListTitle: {
    color: '#57f287',
    fontFamily: typography.heading,
    fontSize: 15,
    textAlign: 'center',
    letterSpacing: 1.1,
  },
  questListWrap: {
    gap: 10,
    marginBottom: 10,
  },
  questRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(20, 40, 70, 0.85)',
    borderRadius: 10,
    borderWidth: 1.2,
    borderColor: '#3ca8ff',
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 8,
  },
  questName: {
    color: '#3ca8ff',
    fontFamily: typography.heading,
    fontSize: 13,
    flex: 1,
  },
  questProgress: {
    color: theme.colors.textPrimary,
    fontFamily: typography.body,
    fontSize: 13,
    minWidth: 54,
    textAlign: 'center',
  },
  questDone: {
    color: '#57f287',
    fontWeight: 'bold',
  },
  questReward: {
    color: '#f4b860',
    fontFamily: typography.body,
    fontSize: 12,
    minWidth: 44,
    textAlign: 'center',
  },
  questButton: {
    minWidth: 38,
    marginLeft: 4,
  },
  rewardRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  rewardLabel: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 13,
  },
  rewardValue: {
    color: '#57f287',
    fontFamily: typography.heading,
    fontSize: 15,
    marginLeft: 4,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    gap: 10,
    paddingHorizontal: 2,
  },
  bottomButton: {
    flex: 1,
    marginHorizontal: 2,
  },
});
