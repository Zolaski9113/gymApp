import { theme } from '../theme/theme';

export type HunterRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'Monarch';

export const getHunterRank = (level: number): HunterRank => {
  if (level >= 80) return 'Monarch';
  if (level >= 60) return 'S';
  if (level >= 45) return 'A';
  if (level >= 30) return 'B';
  if (level >= 20) return 'C';
  if (level >= 10) return 'D';
  return 'E';
};

export const getHunterRankStyle = (rank: HunterRank): { label: string; color: string } => {
  switch (rank) {
    case 'Monarch':
      return { label: 'Monarch', color: '#ff8b3d' };
    case 'S':
      return { label: 'Rank S', color: '#ffd166' };
    case 'A':
      return { label: 'Rank A', color: '#7ce7ff' };
    case 'B':
      return { label: 'Rank B', color: '#8de3b4' };
    case 'C':
      return { label: 'Rank C', color: '#c1b8ff' };
    case 'D':
      return { label: 'Rank D', color: theme.colors.textSecondary };
    case 'E':
      return { label: 'Rank E', color: '#8d97b8' };
    default:
      return { label: 'Rank E', color: '#8d97b8' };
  }
};
