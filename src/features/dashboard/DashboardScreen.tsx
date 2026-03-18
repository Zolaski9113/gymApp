import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../core/ui/Screen';
import { useAppStore } from '../../store/useAppStore';
import { RpgProgressBar } from '../../core/ui/RpgProgressBar';
import { theme, typography } from '../../core/theme/theme';
import { getHunterRank } from '../../core/constants/rankSystem';
import { RankBadge } from '../../core/ui/RankBadge';
import { StaggerReveal } from '../../core/ui/StaggerReveal';
import { SystemPanel } from '../../core/ui/SystemPanel';

export const DashboardScreen = () => {
  const profile = useAppStore((state) => state.profile);
  const quests = useAppStore((state) => state.quests);

  if (!profile) return null;

  const completedQuests = quests.filter((quest) => quest.completedToday).length;
  const rank = getHunterRank(profile.level);
  const bossProgress = Math.min(100, Math.round((completedQuests / Math.max(1, quests.length)) * 100));

  return (
    <Screen title="SYSTEM DASHBOARD" subtitle="Hunter status overview">
      <StaggerReveal index={0}>
        <SystemPanel>
          <Text style={styles.panelTitle}>RANK & LEVEL</Text>
          <View style={styles.rankHeader}>
            <View>
              <Text style={styles.smallLabel}>Current Rank</Text>
              <Text style={styles.level}>Level {profile.level}</Text>
            </View>
            <RankBadge rank={rank} />
          </View>
          <RpgProgressBar value={profile.xp} max={profile.xpToNext} label="XP To Next Ascension" />
        </SystemPanel>
      </StaggerReveal>

      <StaggerReveal index={1}>
        <SystemPanel>
          <Text style={styles.panelTitle}>COMBAT STATS</Text>
          <View style={styles.statsRow}>
            <Stat title="STR" value={profile.strength} />
            <Stat title="END" value={profile.endurance} />
            <Stat title="AGI" value={profile.agility} />
          </View>
        </SystemPanel>
      </StaggerReveal>

      <StaggerReveal index={2}>
        <SystemPanel>
          <Text style={styles.panelTitle}>DAILY QUEST STATUS</Text>
          <Text style={styles.secondary}>
            {completedQuests}/{quests.length} quests cleared
          </Text>
          <View style={styles.questWrap}>
            {quests.map((quest) => (
              <View key={quest.id} style={styles.questPill}>
                <Text style={styles.questPillText}>{quest.label}</Text>
                <Text style={quest.completedToday ? styles.complete : styles.pending}>
                  {quest.completedToday ? 'COMPLETE' : `${quest.progress}/${quest.goal}`}
                </Text>
              </View>
            ))}
          </View>
        </SystemPanel>
      </StaggerReveal>

      <StaggerReveal index={3}>
        <SystemPanel>
          <View style={styles.bossHeader}>
            <View style={styles.bossIconWrap}>
              <Ionicons name="skull" size={16} color={theme.colors.accentWarning} />
            </View>
            <Text style={styles.panelTitle}>WEEKLY BOSS MISSION</Text>
          </View>
          <Text style={styles.secondary}>Clear all daily quests for 5 days this week.</Text>
          <RpgProgressBar value={bossProgress} max={100} label="Boss Raid Progress" compact />
        </SystemPanel>
      </StaggerReveal>

      <StaggerReveal index={4}>
        <SystemPanel>
          <Text style={styles.panelTitle}>PROGRESSION</Text>
          <Text style={styles.secondary}>Total XP: {profile.totalXp}</Text>
          <Text style={styles.secondary}>Streak: {profile.streak} day(s)</Text>
          <Text style={styles.secondary}>Body Weight: {profile.bodyWeightKg ? `${profile.bodyWeightKg} kg` : 'Not set'}</Text>
        </SystemPanel>
      </StaggerReveal>

    </Screen>
  );
};

const Stat = ({ title, value }: { title: string; value: number }) => (
  <View style={styles.statCard}>
    <Text style={styles.statTitle}>{title}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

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
  rankHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  smallLabel: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 11,
  },
  level: {
    color: theme.colors.accentPrimary,
    fontFamily: typography.title,
    fontSize: 36,
    marginTop: 4,
    marginBottom: 14,
  },
  sectionTitle: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 16,
    marginBottom: 6,
  },
  secondary: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    marginBottom: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  bossHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  bossIconWrap: {
    width: 24,
    height: 24,
    borderRadius: theme.radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.accentWarning,
    backgroundColor: 'rgba(244, 184, 96, 0.12)',
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.cardAlt,
    alignItems: 'center',
    paddingVertical: 12,
    gap: 4,
  },
  statTitle: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 12,
  },
  statValue: {
    color: theme.colors.accentPrimary,
    fontFamily: typography.heading,
    fontSize: 22,
  },
  questWrap: {
    marginTop: 10,
    gap: 8,
  },
  questPill: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.cardAlt,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  questPillText: {
    color: theme.colors.textPrimary,
    fontFamily: typography.body,
    flex: 1,
  },
  complete: {
    color: theme.colors.accentSuccess,
    fontFamily: typography.heading,
    fontSize: 11,
    flexShrink: 0,
  },
  pending: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 11,
    flexShrink: 0,
  },
});
