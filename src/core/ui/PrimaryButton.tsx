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
    backgroundColor: 'rgba(47, 107, 228, 0.9)',
    borderRadius: theme.radii.md,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderWidth: 1.4,
    borderColor: theme.colors.accentPrimary,
    shadowColor: theme.colors.accentPrimary,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  compact: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    minHeight: 36,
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
    textAlign: 'center',
  },
});
