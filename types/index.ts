export type InjurySide = 'left' | 'right' | 'both' | 'n/a';

export type ExerciseCategory =
  | 'Stretching'
  | 'Strength'
  | 'Cardio'
  | 'Balance'
  | 'Mobility'
  | 'Other';

export type ExerciseFrequency =
  | 'Daily'
  | '3x per week'
  | '4x per week'
  | '5x per week'
  | 'As needed';

export type MediaType = 'photo' | 'video';

export type MilestoneType =
  | 'streak_3'
  | 'streak_7'
  | 'streak_14'
  | 'streak_30'
  | 'week_complete'
  | 'recovery_25'
  | 'recovery_50'
  | 'recovery_75'
  | 'recovery_100';

export interface Profile {
  id: string;
  injury_type: string;
  injury_side: InjurySide;
  injury_date: string;
  current_week: number;
  total_recovery_months: number;
  had_surgery: boolean;
  recovery_goal: string;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Exercise {
  id: string;
  user_id: string;
  name: string;
  category: ExerciseCategory;
  sets: number;
  reps: number;
  frequency: ExerciseFrequency;
  created_at: string;
}

export interface DailyLog {
  id: string;
  user_id: string;
  exercise_id: string;
  log_date: string;
  completed: boolean;
  notes: string | null;
  created_at: string;
  exercise?: Exercise;
}

export interface JournalEntry {
  id: string;
  user_id: string;
  week_number: number;
  log_date: string;
  notes: string;
  created_at: string;
  logs?: DailyLog[];
  media?: MediaUpload[];
}

export interface MediaUpload {
  id: string;
  user_id: string;
  exercise_id: string | null;
  log_date: string;
  storage_path: string;
  media_type: MediaType;
  created_at: string;
}

export interface Milestone {
  id: string;
  user_id: string;
  type: MilestoneType;
  description: string;
  achieved_at: string;
}

export interface OnboardingState {
  injury_type: string;
  injury_side: InjurySide;
  injury_date: string;
  current_week: number;
  total_recovery_months: number;
  had_surgery: boolean | null;
  recovery_goal: string;
}
