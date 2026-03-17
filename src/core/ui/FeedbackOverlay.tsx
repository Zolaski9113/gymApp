import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '../../store/useAppStore';
import { theme, typography } from '../theme/theme';

export const FeedbackOverlay = () => {
  const events = useAppStore((state) => state.feedbackEvents);
  const consumeEvent = useAppStore((state) => state.consumeFeedbackEvent);

  const active = events[0];
  const translateY = useRef(new Animated.Value(16)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const particles = useMemo(() => {
    if (!active) return [];
    return Array.from({ length: 12 }, (_, index) => ({
      id: `${active.id}-${index}`,
      left: 20 + (index * 7) % 70,
      size: 4 + (index % 4),
      delay: index * 20,
    }));
  }, [active]);

  useEffect(() => {
    if (!active) return;

    translateY.setValue(16);
    opacity.setValue(0);

    Animated.sequence([
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -32,
          duration: 560,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 260,
        useNativeDriver: true,
      }),
    ]).start(() => {
      consumeEvent();
    });
  }, [active, consumeEvent, opacity, translateY]);

  if (!active) return null;

  return (
    <View pointerEvents="none" style={styles.overlay}>
      <Animated.View style={[styles.popup, { opacity, transform: [{ translateY }] }]}>
        <Text style={styles.title}>{active.title}</Text>
        {active.subtitle ? <Text style={styles.subtitle}>{active.subtitle}</Text> : null}
      </Animated.View>

      <View style={styles.particleField}>
        {particles.map((particle) => (
          <AnimatedParticle key={particle.id} left={particle.left} size={particle.size} delay={particle.delay} />
        ))}
      </View>
    </View>
  );
};

const AnimatedParticle = ({ left, size, delay }: { left: number; size: number; delay: number }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(8)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: -28,
          duration: 520,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, opacity, translateY]);

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          left: `${left}%`,
          width: size,
          height: size,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 50,
  },
  popup: {
    minWidth: 220,
    borderWidth: 1,
    borderColor: theme.colors.accentPurple,
    backgroundColor: 'rgba(7, 9, 20, 0.92)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    shadowColor: theme.colors.accentPurple,
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 12,
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 14,
    letterSpacing: 0.5,
  },
  subtitle: {
    marginTop: 2,
    color: theme.colors.accentPrimary,
    fontFamily: typography.body,
    fontSize: 12,
  },
  particleField: {
    position: 'absolute',
    width: '100%',
    height: 90,
    top: 0,
  },
  particle: {
    position: 'absolute',
    top: 44,
    borderRadius: 999,
    backgroundColor: theme.colors.accentPurple,
  },
});
