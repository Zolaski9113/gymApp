import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { theme } from '../core/theme/theme';
import { DashboardScreen } from '../features/dashboard/DashboardScreen';
import { QuestsScreen } from '../features/quests/QuestsScreen';
import { ExerciseNavigator } from '../features/exercises/ExerciseNavigator';
import { PlannerScreen } from '../features/planner/PlannerScreen';
import { WorkoutScreen } from '../features/workout/WorkoutScreen';
import { ProfileScreen } from '../features/profile/ProfileScreen';
import { useAppStore } from '../store/useAppStore';
import { LevelUpModal } from '../core/ui/LevelUpModal';

type RootTabs = {
  Dashboard: undefined;
  Quests: undefined;
  Exercises: undefined;
  Planner: undefined;
  Workout: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<RootTabs>();

export const AppNavigator = () => {
  const modalLevel = useAppStore((state) => state.levelUpQueue[0] ?? null);
  const clearLevelUp = useAppStore((state) => state.clearLevelUp);

  const navTheme = useMemo(
    () => ({
      ...DefaultTheme,
      colors: {
        ...DefaultTheme.colors,
        background: theme.colors.bgPrimary,
        card: theme.colors.bgSecondary,
        border: theme.colors.border,
        text: theme.colors.textPrimary,
        primary: theme.colors.accentPrimary,
      },
    }),
    [],
  );

  return (
    <>
      <NavigationContainer theme={navTheme}>
        <Tab.Navigator
          initialRouteName="Dashboard"
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarActiveTintColor: theme.colors.accentPrimary,
            tabBarInactiveTintColor: theme.colors.textSecondary,
            tabBarStyle: {
              height: 92,
              backgroundColor: 'rgba(6, 16, 31, 0.95)',
              borderTopColor: theme.colors.border,
              borderTopWidth: 1.2,
              paddingBottom: 12,
              paddingTop: 8,
            },
            tabBarLabelStyle: {
              fontSize: 11,
              fontFamily: 'Orbitron_500Medium',
            },
            tabBarItemStyle: {
              borderRadius: 10,
              marginHorizontal: 2,
            },
            tabBarIcon: ({ color, size }) => {
              const icons: Record<keyof RootTabs, keyof typeof Ionicons.glyphMap> = {
                Dashboard: 'speedometer-outline',
                Quests: 'list-outline',
                Exercises: 'barbell-outline',
                Planner: 'calendar-outline',
                Workout: 'flash-outline',
                Profile: 'person-outline',
              };
              return <Ionicons name={icons[route.name as keyof RootTabs]} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen name="Dashboard" component={DashboardScreen} />
          <Tab.Screen name="Quests" component={QuestsScreen} />
          <Tab.Screen name="Exercises" component={ExerciseNavigator} />
          <Tab.Screen name="Planner" component={PlannerScreen} />
          <Tab.Screen name="Workout" component={WorkoutScreen} />
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
      </NavigationContainer>

      <LevelUpModal visible={modalLevel !== null} level={modalLevel} onClose={clearLevelUp} />
    </>
  );
};
