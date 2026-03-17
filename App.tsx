import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { useEffect } from 'react';
import { useFonts } from 'expo-font';
import {
  Orbitron_400Regular,
  Orbitron_500Medium,
  Orbitron_700Bold,
} from '@expo-google-fonts/orbitron';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import { useAppStore } from './src/store/useAppStore';
import { theme } from './src/core/theme/theme';
import { FeedbackOverlay } from './src/core/ui/FeedbackOverlay';

export default function App() {
  const initialize = useAppStore((state) => state.initialize);
  const isBootstrapped = useAppStore((state) => state.isBootstrapped);

  const [fontsLoaded] = useFonts({
    Orbitron_400Regular,
    Orbitron_500Medium,
    Orbitron_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded && !isBootstrapped) {
      void initialize();
    }
  }, [fontsLoaded, initialize, isBootstrapped]);

  if (!fontsLoaded || !isBootstrapped) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: theme.colors.bgPrimary,
        }}
      >
        <ActivityIndicator color={theme.colors.accentPrimary} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AppNavigator />
      <FeedbackOverlay />
    </SafeAreaProvider>
  );
}
