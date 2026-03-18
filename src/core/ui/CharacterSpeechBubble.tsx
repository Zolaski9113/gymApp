import { useEffect, useRef, useState } from 'react';
import { Animated, Image, ImageSourcePropType, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme, typography } from '../theme/theme';

interface Props {
  visible: boolean;
  message: string;
  speakerName?: string;
  /** Pass require('../../../assets/mychar.png') to swap the character image */
  characterImage?: ImageSourcePropType;
  onDismiss: () => void;
  autoDismissMs?: number;
}

const BUBBLE_BG = 'rgba(11, 15, 38, 0.97)';

export const CharacterSpeechBubble = ({
  visible,
  message,
  speakerName = 'SUNG JINWOO',
  characterImage,
  onDismiss,
  autoDismissMs = 4200,
}: Props) => {
  const translateY = useRef(new Animated.Value(220)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [rendered, setRendered] = useState(false);
  const [useFallbackImage, setUseFallbackImage] = useState(false);

  const fallbackSource = require('../../../assets/jinwoo-purple.png');
  const source = useFallbackImage ? fallbackSource : (characterImage ?? fallbackSource);

  // Keep onDismiss stable across stale closure captures
  const onDismissRef = useRef(onDismiss);
  useEffect(() => {
    onDismissRef.current = onDismiss;
  });

  const animateOut = () => {
    Animated.parallel([
      Animated.timing(translateY, { toValue: 220, duration: 300, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]).start(() => {
      setRendered(false);
      onDismissRef.current();
    });
  };

  useEffect(() => {
    if (!visible) return;
    setUseFallbackImage(false);
    setRendered(true);
    translateY.setValue(220);
    opacity.setValue(0);
    Animated.parallel([
      Animated.spring(translateY, { toValue: 0, friction: 6, tension: 80, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 240, useNativeDriver: true }),
    ]).start();
    const timer = setTimeout(animateOut, autoDismissMs);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!rendered) return null;

  return (
    <Modal transparent visible={rendered} animationType="none" statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={animateOut}>
        <Animated.View style={[styles.row, { transform: [{ translateY }], opacity }]}>
          {/* Speech bubble + triangle pointing toward character */}
          <View style={styles.bubbleWrapper}>
            <View style={styles.bubble}>
              <Text style={styles.speakerName}>{speakerName}</Text>
              <Text style={styles.message}>{message}</Text>
              <Text style={styles.tapHint}>[ appuie pour fermer ]</Text>
            </View>
            <View style={styles.triangle} />
          </View>

          {/* Character image */}
          <View style={styles.characterFrame}>
            <Image
              source={source}
              style={styles.character}
              resizeMode="contain"
              onError={() => setUseFallbackImage(true)}
            />
          </View>
        </Animated.View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(3, 4, 11, 0.45)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  bubbleWrapper: {
    flex: 1,
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
    marginRight: 8,
  },
  bubble: {
    flex: 1,
    backgroundColor: BUBBLE_BG,
    borderWidth: 1.5,
    borderColor: theme.colors.accentPrimary,
    borderRadius: theme.radii.md,
    padding: 14,
    shadowColor: theme.colors.accentPrimary,
    shadowOpacity: 0.7,
    shadowRadius: 16,
    elevation: 10,
  },
  // Right-pointing triangle: looks like the bubble "speaks" toward the character
  triangle: {
    width: 0,
    height: 0,
    borderTopWidth: 13,
    borderBottomWidth: 13,
    borderLeftWidth: 20,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: theme.colors.accentPrimary,
  },
  characterFrame: {
    width: 128,
    height: 230,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(69, 216, 255, 0.45)',
    backgroundColor: 'rgba(7, 12, 26, 0.82)',
    overflow: 'hidden',
    shadowColor: theme.colors.accentPrimary,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 7,
  },
  character: {
    width: '100%',
    height: '100%',
  },
  speakerName: {
    color: theme.colors.accentPrimary,
    fontFamily: typography.heading,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 8,
  },
  message: {
    color: theme.colors.textPrimary,
    fontFamily: typography.body,
    fontSize: 13,
    lineHeight: 21,
  },
  tapHint: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 9,
    marginTop: 10,
    opacity: 0.55,
  },
});
