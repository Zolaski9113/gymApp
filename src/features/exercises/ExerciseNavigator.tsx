import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { theme, typography } from '../../core/theme/theme';
import { ExercisesScreen } from './ExercisesScreen';
import { ExerciseDetailScreen } from './ExerciseDetailScreen';
import { ExerciseStackParamList } from './navigationTypes';

const Stack = createNativeStackNavigator<ExerciseStackParamList>();

export const ExerciseNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="ExerciseLibrary"
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.bgSecondary },
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: { fontFamily: typography.heading },
        contentStyle: { backgroundColor: theme.colors.bgPrimary },
      }}
    >
      <Stack.Screen name="ExerciseLibrary" component={ExercisesScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ExerciseDetail" component={ExerciseDetailScreen} options={{ title: 'Exercise Details' }} />
    </Stack.Navigator>
  );
};
