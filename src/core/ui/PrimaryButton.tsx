import { Pressable, StyleSheet, Text } from 'react-native';
import { theme, typography } from '../theme/theme';

interface Props {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  compact?: boolean;
}

export const PrimaryButton = ({ label, onPress, disabled, compact = false }: Props) => {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        compact && styles.compact,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: theme.colors.accentSecondary,
    borderRadius: theme.radii.md,
    paddingVertical: 11,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.accentPrimary,
  },
  compact: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  label: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 13,
    letterSpacing: 0.4,
  },
});
