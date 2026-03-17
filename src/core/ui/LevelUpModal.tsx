import { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { theme, typography } from '../theme/theme';

interface Props {
  visible: boolean;
  level: number | null;
  onClose: () => void;
}

export const LevelUpModal = ({ visible, level, onClose }: Props) => {
  const scale = useRef(new Animated.Value(0.8)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    scale.setValue(0.8);
    opacity.setValue(0);
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, scale, visible]);

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <Animated.View style={[styles.modal, { transform: [{ scale }], opacity }]}>
          <Text style={styles.sub}>SYSTEM NOTICE</Text>
          <Text style={styles.title}>LEVEL UP</Text>
          <Text style={styles.level}>Level {level ?? '--'}</Text>
          <Text style={styles.desc}>Strength, endurance, and agility increased.</Text>
          <Pressable style={styles.button} onPress={onClose}>
            <Text style={styles.buttonLabel}>Continue</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(3, 7, 16, 0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modal: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.accentPrimary,
    backgroundColor: theme.colors.bgSecondary,
    padding: 24,
    shadowColor: theme.colors.accentPrimary,
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 16,
    alignItems: 'center',
    gap: 8,
  },
  sub: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    letterSpacing: 1.6,
    fontSize: 11,
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: typography.title,
    fontSize: 30,
    letterSpacing: 1.1,
  },
  level: {
    color: theme.colors.accentPrimary,
    fontFamily: typography.title,
    fontSize: 24,
  },
  desc: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    textAlign: 'center',
  },
  button: {
    marginTop: 10,
    width: '100%',
    backgroundColor: theme.colors.accentSecondary,
    borderRadius: 12,
    borderColor: theme.colors.accentPrimary,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonLabel: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
  },
});
