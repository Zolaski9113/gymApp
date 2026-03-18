import { PropsWithChildren, ReactNode, useEffect, useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Animated, ImageBackground, ScrollView, StyleSheet, Text, View } from 'react-native';
import { theme, typography } from '../theme/theme';

type ScreenProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  rightSlot?: ReactNode;
  scroll?: boolean;
}>;

export const Screen = ({ title, subtitle, rightSlot, children, scroll = true }: ScreenProps) => {
  const auraAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(auraAnim, {
          toValue: 1,
          duration: 3200,
          useNativeDriver: true,
        }),
        Animated.timing(auraAnim, {
          toValue: 0,
          duration: 3200,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [auraAnim]);

  const auraOpacity = auraAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.28, 0.7],
  });

  const auraTranslate = auraAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-20, 20],
  });

  const auraScale = auraAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.94, 1.06],
  });

  const body = scroll ? (
    <ScrollView contentContainerStyle={styles.scrollContent}>{children}</ScrollView>
  ) : (
    <View style={styles.fill}>{children}</View>
  );

  return (
    <ImageBackground
      source={require('../../../assets/jinwoo-purple.jpg')}
      style={styles.bgImageWrap}
      imageStyle={styles.bgImage}
      resizeMode="cover"
    >
      <LinearGradient colors={['rgba(2, 5, 12, 0.94)', 'rgba(3, 9, 22, 0.95)', 'rgba(6, 14, 30, 0.96)']} style={styles.gradient}>
        <Animated.View style={[styles.auraPurple, { opacity: auraOpacity, transform: [{ translateY: auraTranslate }, { scale: auraScale }] }]} />
        <Animated.View style={[styles.auraBlue, { opacity: auraOpacity, transform: [{ translateY: Animated.multiply(auraTranslate, -1) }, { scale: auraScale }] }]} />
        <Animated.View style={[styles.auraCore, { opacity: auraOpacity, transform: [{ scale: auraScale }] }]} />
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>{title}</Text>
              {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            </View>
            {rightSlot}
          </View>
          {body}
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  bgImageWrap: {
    flex: 1,
    backgroundColor: theme.colors.bgPrimary,
  },
  bgImage: {
    opacity: 0.18,
  },
  gradient: { flex: 1 },
  auraPurple: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 200,
    top: -80,
    right: -80,
    backgroundColor: theme.colors.auraPurple,
  },
  auraBlue: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 180,
    bottom: 80,
    left: -80,
    backgroundColor: theme.colors.auraBlue,
  },
  auraCore: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 180,
    top: '34%',
    alignSelf: 'center',
    backgroundColor: 'rgba(127, 100, 255, 0.12)',
  },
  safeArea: { flex: 1, paddingHorizontal: theme.spacing.lg },
  fill: { flex: 1 },
  header: {
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: typography.title,
    fontSize: 24,
    letterSpacing: 0.8,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    marginTop: 4,
    fontFamily: typography.body,
  },
  scrollContent: {
    paddingBottom: 96,
    gap: theme.spacing.md,
  },
});
