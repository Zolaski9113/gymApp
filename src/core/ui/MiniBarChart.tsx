import { StyleSheet, Text, View } from 'react-native';
import { theme, typography } from '../theme/theme';

interface ChartPoint {
  label: string;
  value: number;
}

interface Props {
  title: string;
  points: ChartPoint[];
  suffix?: string;
}

export const MiniBarChart = ({ title, points, suffix = '' }: Props) => {
  const max = Math.max(...points.map((item) => item.value), 1);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      <View style={styles.row}>
        {points.map((point) => {
          const height = Math.max(8, Math.round((point.value / max) * 70));
          return (
            <View key={point.label} style={styles.column}>
              <Text style={styles.value}>{point.value}{suffix}</Text>
              <View style={[styles.bar, { height }]} />
              <Text style={styles.label}>{point.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  column: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  value: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 10,
  },
  bar: {
    width: '100%',
    borderRadius: 6,
    backgroundColor: theme.colors.accentPrimary,
    borderWidth: 1,
    borderColor: theme.colors.accentSecondary,
  },
  label: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 10,
  },
});
