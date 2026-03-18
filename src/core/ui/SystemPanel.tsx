import { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { theme } from '../theme/theme';

/**
 * SystemPanel : Encadre le contenu dans un cadre bleu lumineux façon "Solo Leveling system window".
 * Utilise un fond image PNG/SVG si dispo, sinon fallback sur un effet glow CSS.
 */
export const SystemPanel = ({ children, style }: PropsWithChildren<{ style?: any }>) => {
  return (
    <View style={[styles.outer, style]}>
      <View style={styles.glow} />
      <View style={styles.inner}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    marginVertical: 12,
    alignSelf: 'stretch',
    borderRadius: 18,
    overflow: 'visible',
    shadowColor: '#3ca8ff',
    shadowOpacity: 0.7,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    elevation: 16,
  },
  glow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 18,
    borderWidth: 2.5,
    borderColor: '#3ca8ff',
    backgroundColor: 'rgba(60, 168, 255, 0.10)',
    shadowColor: '#3ca8ff',
    shadowOpacity: 0.85,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 0 },
    zIndex: 0,
  },
  inner: {
    borderRadius: 16,
    backgroundColor: 'rgba(10, 20, 38, 0.98)',
    borderWidth: 1.5,
    borderColor: '#3ca8ff',
    padding: 18,
    zIndex: 1,
  },
});