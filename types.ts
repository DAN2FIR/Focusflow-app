
export type HabitStatus = 'active' | 'paused' | 'archived';

export type HabitFilter = HabitStatus;

export type SortOption = 'name' | 'streak' | 'success';

export type HabitCategory = 'physique' | 'mental' | 'focus' | 'sommeil' | 'discipline' | 'social' | 'general';

export interface Habit {
  id: string;
  title: string;
  completed: boolean;
  status: HabitStatus;
  category?: HabitCategory; 
  time?: string; 
  duration?: string; 
  streak?: number;
  bestStreak?: number;
  completionRate?: number;
  history?: boolean[]; 
  icon?: string;
  favorite?: boolean;
}

export interface UserStats {
  points: number;
  dailyTasksCompleted: number;
  totalDailyTasks: number;
  badges: number;
  streak: number;
  dailyProgress: number; 
  xp: number;
  level: number;
  streakFreezes: number;
  maxStreak: number;
  focusSessions: number; 
}

export interface DayLog {
  date: string; 
  pomodoros: number;
  habitsCompleted: number;
  score: number; 
  completedHabitIds?: string[]; // Liste des IDs des habitudes faites ce jour-là
}

export interface DailyQuote {
  text: string;
  author: string;
  avatarColor: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard' | 'extreme';
export type ChallengeStatus = 'active' | 'completed' | 'paused' | 'archived'; 
export type ChallengeCategory = 'official' | 'personal';

export interface Challenge {
  id: string;
  title: string;
  duration: number; 
  description: string;
  difficulty: Difficulty;
  status: ChallengeStatus;
  progress: number; 
  category: ChallengeCategory;
  reward?: string;
  reminder?: string;
  icon?: string;
}

export interface Badge {
  id: string;
  name: string;
  icon: string; 
  gradient: string;
  unlocked: boolean;
  description?: string;
  requirement: string;
  progress?: number;     
  maxProgress?: number;  
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  points: number;
  avatar?: string;
  badge?: string;
  successRate?: number;
}

export interface TrainingProgram {
  id: string;
  title: string;
  duration: number; 
  difficulty: Difficulty;
  successRate: number;
  color: string;
  description: string;
  habits: string[];
  reward: string;
}

export type PostCategory = 'victory' | 'motivation' | 'lesson' | 'challenge';

export interface Comment {
  id: string;
  author: string;
  avatarColor: string;
  content: string;
  timestamp: string;
}

export interface Post {
  id: string;
  author: {
    name: string;
    badge: string;
    avatarColor: string; 
  };
  timestamp: string;
  createdAt: Date;
  title: string;
  content: string;
  category: PostCategory;
  likes: number;
  comments: number;
  likedByMe: boolean;
  commentsList?: Comment[];
}

export interface JournalEntry {
  id: string;
  date: Date;
  mood: number;
  habits: { name: string; completed: boolean }[];
  gratitude: string[]; 
  reflection: string;
}

export interface Message {
  id: string;
  sender: 'coach' | 'user';
  text: string;
  timestamp: Date;
}
