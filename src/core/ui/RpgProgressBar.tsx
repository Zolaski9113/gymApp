import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { theme, typography } from '../theme/theme';

interface Props {
  value: number;
  max: number;
  label?: string;
  compact?: boolean;
}

export const RpgProgressBar = ({ value, max, label, compact = false }: Props) => {
  const progress = Math.min(1, Math.max(0, value / Math.max(max, 1)));
  const animated = useRef(new Animated.Value(progress)).current;

  useEffect(() => {
    Animated.timing(animated, {
      toValue: progress,
      duration: 420,
      useNativeDriver: false,
    }).start();
  }, [animated, progress]);

  const width = animated.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={compact ? styles.compactContainer : styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { width }]} />
      </View>
      <Text style={styles.value}>{value}/{max}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 8 },
  compactContainer: { gap: 5 },
  label: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 12,
  },
  track: {
    height: 12,
    borderRadius: theme.radii.pill,
    backgroundColor: theme.colors.cardAlt,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: theme.colors.accentPrimary,
  },
  value: {
    color: theme.colors.textPrimary,
    fontFamily: typography.body,
    fontSize: 12,
  },
});
