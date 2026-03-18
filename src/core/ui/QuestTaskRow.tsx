import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { QuestTask } from '../../types/models';
import { theme, typography } from '../theme/theme';
import { PrimaryButton } from './PrimaryButton';
import { RpgProgressBar } from './RpgProgressBar';

interface Props {
  quest: QuestTask;
  onIncrement: (amount: number) => void;
}

const getQuestIcon = (questId: string): keyof typeof Ionicons.glyphMap => {
  switch (questId) {
    case 'pushups':
      return 'barbell';
    case 'situps':
      return 'body';
    case 'burpees':
      return 'flash';
    case 'run':
      return 'walk';
    default:
      return 'fitness';
  }
};

export const QuestTaskRow = ({ quest, onIncrement }: Props) => {
  const incrementValue = quest.id === 'run' ? 1 : 10;
  const progressText = `${quest.progress} / ${quest.goal} completed`;
  const icon = getQuestIcon(quest.id);

  return (
    <View style={styles.container}>
      <View style={styles.headlineRow}>
        <View style={styles.labelWrap}>
          <View style={styles.iconBadge}>
            <Ionicons name={icon} size={13} color={theme.colors.accentPrimary} />
          </View>
          <Text style={styles.label}>{quest.label}</Text>
        </View>
        <Text style={styles.reward}>+{quest.xpReward} XP</Text>
      </View>

      <Text style={styles.progressText}>{progressText}</Text>
      <RpgProgressBar value={quest.progress} max={quest.goal} compact />

      <View style={styles.actions}>
        {quest.completedToday ? (
          <View style={styles.doneBadge}>
            <Ionicons name="checkmark-circle" size={16} color={theme.colors.accentSuccess} />
            <Text style={styles.doneText}>DONE</Text>
          </View>
        ) : null}
        <PrimaryButton
          compact
          label={quest.completedToday ? 'Completed' : `+${incrementValue}`}
          onPress={() => onIncrement(incrementValue)}
          disabled={quest.completedToday}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: theme.radii.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.cardAlt,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  headlineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  labelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  iconBadge: {
    width: 24,
    height: 24,
    borderRadius: theme.radii.pill,
    borderWidth: 1,
    borderColor: theme.colors.accentPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(69, 216, 255, 0.12)',
  },
  label: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 14,
    flexShrink: 1,
  },
  reward: {
    color: theme.colors.accentSuccess,
    fontFamily: typography.body,
    fontSize: 12,
    flexShrink: 0,
  },
  progressText: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 11,
  },
  actions: {
    alignItems: 'flex-end',
    gap: 8,
    marginTop: 2,
  },
  doneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: theme.colors.accentSuccess,
    borderRadius: theme.radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(87, 242, 135, 0.15)',
    shadowColor: theme.colors.accentSuccess,
    shadowOpacity: 0.45,
    shadowRadius: 8,
  },
  doneText: {
    color: theme.colors.accentSuccess,
    fontFamily: typography.heading,
    fontSize: 11,
  },
});
