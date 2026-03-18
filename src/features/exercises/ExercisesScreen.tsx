import { useMemo } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen } from '../../core/ui/Screen';
import { GlowCard } from '../../core/ui/GlowCard';
import { useAppStore } from '../../store/useAppStore';
import { theme, typography } from '../../core/theme/theme';
import { ExerciseStackParamList } from './navigationTypes';
import { MediaImage } from '../../core/ui/MediaImage';

export const ExercisesScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<ExerciseStackParamList>>();

  const exercises = useAppStore((state) => state.exercises);
  const search = useAppStore((state) => state.exerciseSearch);
  const isExercisesLoading = useAppStore((state) => state.isExercisesLoading);
  const exerciseSource = useAppStore((state) => state.exerciseSource);
  const exerciseSourceNotice = useAppStore((state) => state.exerciseSourceNotice);
  const selectedPrimaryMuscle = useAppStore((state) => state.selectedPrimaryMuscle);
  const selectedEquipment = useAppStore((state) => state.selectedEquipment);
  const selectedDifficulty = useAppStore((state) => state.selectedDifficulty);
  const selectedExerciseType = useAppStore((state) => state.selectedExerciseType);
  const filterOptions = useAppStore((state) => state.exerciseFilterOptions);
  const setSearch = useAppStore((state) => state.setExerciseSearch);
  const setPrimaryMuscle = useAppStore((state) => state.setSelectedPrimaryMuscle);
  const setEquipment = useAppStore((state) => state.setSelectedEquipment);
  const setDifficulty = useAppStore((state) => state.setSelectedDifficulty);
  const setExerciseType = useAppStore((state) => state.setSelectedExerciseType);

  const resultLabel = useMemo(() => {
    const count = exercises.length;
    return `${count} exercise${count === 1 ? '' : 's'}`;
  }, [exercises.length]);

  const listHeader = (
    <View style={styles.headerCard}>
      <GlowCard>
      <TextInput
        placeholder="Search exercise, muscle, or equipment"
        placeholderTextColor={theme.colors.textSecondary}
        value={search}
        onChangeText={(value) => void setSearch(value)}
        style={styles.input}
      />

      <Text style={styles.resultLabel}>{resultLabel}</Text>
      <View style={styles.sourceRow}>
        <View style={[styles.sourceBadge, exerciseSource === 'api' ? styles.sourceBadgeApi : styles.sourceBadgeLocal]}>
          <Text style={styles.sourceBadgeLabel}>{exerciseSource === 'api' ? 'Live ExerciseDB' : 'Offline Catalog'}</Text>
        </View>
        {isExercisesLoading ? <Text style={styles.loadingLabel}>Syncing...</Text> : null}
      </View>
      {exerciseSourceNotice ? <Text style={styles.notice}>{exerciseSourceNotice}</Text> : null}

      <Text style={styles.filterTitle}>Muscle Group</Text>
      <FilterRow
        data={filterOptions.primaryMuscles}
        selected={selectedPrimaryMuscle}
        onSelect={(value) => void setPrimaryMuscle(value)}
      />

      <Text style={styles.filterTitle}>Equipment</Text>
      <FilterRow
        data={filterOptions.equipment}
        selected={selectedEquipment}
        onSelect={(value) => void setEquipment(value)}
      />

      <Text style={styles.filterTitle}>Difficulty</Text>
      <FilterRow
        data={filterOptions.difficulties}
        selected={selectedDifficulty}
        onSelect={(value) => void setDifficulty(value)}
      />

      <Text style={styles.filterTitle}>Exercise Type</Text>
      <FilterRow
        data={filterOptions.exerciseTypes}
        selected={selectedExerciseType}
        onSelect={(value) => void setExerciseType(value)}
      />
      </GlowCard>
    </View>
  );

  return (
    <Screen title="Exercise Library" subtitle="Professional movement database" scroll={false}>
      <FlatList
        data={exercises}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <GlowCard>
            <Text style={styles.emptyTitle}>{isExercisesLoading ? 'Loading exercises' : 'No exercises found'}</Text>
            <Text style={styles.emptyBody}>
              {isExercisesLoading
                ? 'The live exercise catalog is syncing right now.'
                : 'Try a broader search or reset one of the filters.'}
            </Text>
          </GlowCard>
        }
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable
            style={styles.cardPressable}
            onPress={() => navigation.navigate('ExerciseDetail', { exercise: item })}
          >
            <GlowCard>
              <MediaImage primaryUri={item.thumbnailImage} fallbackUri={item.gifPreview} style={styles.preview} />
              <Text style={styles.exerciseName} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.meta}>{item.primaryMuscle}</Text>
              <Text style={styles.metaSecondary}>
                {item.equipment} • {item.difficulty}
              </Text>
            </GlowCard>
          </Pressable>
        )}
      />
    </Screen>
  );
};

const FilterRow = ({
  data,
  selected,
  onSelect,
}: {
  data: string[];
  selected: string;
  onSelect: (value: string) => void;
}) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.filterRow}
  >
    {data.map((item) => (
      <Pressable key={item} onPress={() => onSelect(item)} style={[styles.chip, item === selected && styles.chipActive]}>
        <Text style={[styles.chipLabel, item === selected && styles.chipLabelActive]}>{item}</Text>
      </Pressable>
    ))}
  </ScrollView>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: theme.spacing.md,
  },
  headerCard: {
    marginBottom: theme.spacing.md,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: theme.colors.textPrimary,
    fontFamily: typography.body,
    backgroundColor: 'rgba(7, 20, 36, 0.92)',
  },
  resultLabel: {
    marginTop: 8,
    color: theme.colors.accentPrimary,
    fontFamily: typography.heading,
    fontSize: 12,
  },
  sourceRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sourceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.radii.pill,
    borderWidth: 1,
  },
  sourceBadgeApi: {
    borderColor: theme.colors.accentPrimary,
    backgroundColor: 'rgba(52, 209, 255, 0.12)',
  },
  sourceBadgeLocal: {
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.cardAlt,
  },
  sourceBadgeLabel: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 11,
  },
  loadingLabel: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 12,
  },
  notice: {
    marginTop: 8,
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 12,
    lineHeight: 18,
  },
  filterTitle: {
    marginTop: 8,
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 12,
  },
  filterRow: {
    gap: 8,
    paddingVertical: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: theme.colors.cardAlt,
  },
  chipActive: {
    borderColor: theme.colors.accentPrimary,
    backgroundColor: 'rgba(52, 209, 255, 0.2)',
  },
  chipLabel: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 12,
  },
  chipLabelActive: {
    color: theme.colors.textPrimary,
  },
  listContent: {
    gap: theme.spacing.sm,
    paddingBottom: 120,
    flexGrow: 1,
  },
  columnWrapper: {
    gap: theme.spacing.sm,
  },
  cardPressable: {
    flex: 1,
  },
  preview: {
    width: '100%',
    height: 92,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.bgSecondary,
  },
  exerciseName: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 13,
    marginTop: 8,
    minHeight: 34,
  },
  meta: {
    marginTop: 4,
    color: theme.colors.accentPrimary,
    fontFamily: typography.body,
    fontSize: 11,
  },
  metaSecondary: {
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    fontSize: 11,
  },
  emptyTitle: {
    color: theme.colors.textPrimary,
    fontFamily: typography.heading,
    fontSize: 14,
  },
  emptyBody: {
    marginTop: 6,
    color: theme.colors.textSecondary,
    fontFamily: typography.body,
    lineHeight: 18,
  },
});
