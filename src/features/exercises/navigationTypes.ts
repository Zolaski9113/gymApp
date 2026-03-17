import { Exercise } from '../../types/models';

export type ExerciseStackParamList = {
  ExerciseLibrary: undefined;
  ExerciseDetail: { exercise: Exercise };
};
