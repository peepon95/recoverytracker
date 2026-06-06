import { ExerciseCategory, ExerciseFrequency } from '@/types';

export const EXERCISE_CATEGORIES: ExerciseCategory[] = [
  'Stretching',
  'Strength',
  'Cardio',
  'Balance',
  'Mobility',
  'Other',
];

export const EXERCISE_FREQUENCIES: ExerciseFrequency[] = [
  'Daily',
  '3x per week',
  '4x per week',
  '5x per week',
  'As needed',
];

export const RECOVERY_GOALS = [
  'Return to sport',
  'Return to work',
  'Pain-free daily activities',
  'Regain full range of motion',
  'Build strength back',
  'Run a 5K',
  'Complete physical therapy',
  'Other',
] as const;

export const MILESTONE_LABELS: Record<string, { label: string; icon: string }> = {
  streak_3: { label: '3-Day Streak', icon: '🔥' },
  streak_7: { label: '1-Week Streak', icon: '🔥' },
  streak_14: { label: '2-Week Streak', icon: '🔥' },
  streak_30: { label: '30-Day Streak', icon: '🏆' },
  week_complete: { label: 'Week Complete', icon: '✅' },
  recovery_25: { label: '25% Recovered', icon: '⭐' },
  recovery_50: { label: 'Halfway There', icon: '⭐' },
  recovery_75: { label: '75% Recovered', icon: '⭐' },
  recovery_100: { label: 'Full Recovery', icon: '🎉' },
};
