import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getHunterRankStyle, HunterRank } from '../constants/rankSystem';
import { theme, typography } from '../theme/theme';

export const RankBadge = ({ rank }: { rank: HunterRank }) => {
  const rankStyle = getHunterRankStyle(rank);

  return (
    <View style={[styles.badge, { borderColor: rankStyle.color, shadowColor: rankStyle.color }]}>
      <Ionicons name="shield" size={14} color={rankStyle.color} />
      <Text style={[styles.label, { color: rankStyle.color }]}>{rankStyle.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: theme.radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(8, 12, 28, 0.86)',
    shadowOpacity: 0.45,
    shadowRadius: 10,
  },
  label: {
    fontFamily: typography.heading,
    fontSize: 11,
    letterSpacing: 0.5,
  },
});
