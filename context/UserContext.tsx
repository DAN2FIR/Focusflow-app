
import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserStats, DayLog, Habit, JournalEntry, Challenge, Message, HabitStatus, ChallengeStatus, Badge } from '../types';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';

// --- SYSTEME D'XP ---
export const XP_VALUES = {
  HABIT: 10,
  JOURNAL: 20,
  POMODORO_25: 25,
  POMODORO_45: 50,
  POMODORO_90: 120,
  POST: 5,
  COMMENT: 2,
  LIKE: 1,
  CHALLENGE_EASY: 10,
  CHALLENGE_MEDIUM: 15,
  CHALLENGE_HARD: 20,
  CHALLENGE_EXTREME: 30,
};

// Default Initial Data
const DEFAULT_STATS: UserStats = {
  points: 0,
  dailyTasksCompleted: 0,
  totalDailyTasks: 0,
  badges: 0,
  streak: 0,
  dailyProgress: 0,
  xp: 0,
  level: 1,
  streakFreezes: 1,
  maxStreak: 0,
  focusSessions: 0
};

const DEFAULT_HABITS: Habit[] = [];

// --- BADGE DEFINITIONS ---
const BADGE_TEMPLATES: Omit<Badge, 'unlocked' | 'progress' | 'maxProgress'>[] = [
  { id: 'b_discipline', name: 'Discipline', icon: 'shield_check', gradient: '#4F46E5', description: 'La constance est la clé. Complète 50 habitudes.', requirement: '50 Habitudes Complétées' },
  { id: 'b_constance', name: 'Constance', icon: 'infinity', gradient: '#9333EA', description: 'Une semaine sans faillir. Le début de la grandeur.', requirement: 'Série de 7 jours' },
  { id: 'b_anti_proc', name: 'Anti-Procrastination', icon: 'zap_fast', gradient: '#F59E0B', description: 'Agir vite et fort. Atteins le niveau 5.', requirement: 'Niveau 5 Atteint' },
  { id: 'b_focus', name: 'Focus Absolu', icon: 'target', gradient: '#EF4444', description: 'Une concentration inébranlable.', requirement: '20 Sessions de Focus' },
  { id: 'b_ambition', name: 'Ambition', icon: 'trending_up', gradient: '#EAB308', description: 'Viser toujours plus haut.', requirement: 'Niveau 10 Atteint' },
];

interface UserContextType {
  stats: UserStats;
  nextLevelXp: number;
  currentLevelXp: number;
  levelProgress: number;
  addXp: (amount: number, reason?: string) => void;
  
  habits: Habit[];
  history: Record<string, DayLog>;
  journalEntries: JournalEntry[];
  challenges: Challenge[];
  coachMessages: Message[];
  allBadges: Badge[];

  toggleHabit: (id: string) => void;
  addHabit: (habit: Habit) => void;
  updateHabit: (habit: Habit) => void;
  deleteHabit: (id: string) => void;
  setHabitStatus: (id: string, status: HabitStatus) => void;
  
  addJournalEntry: (entry: JournalEntry) => void;
  
  updateChallenge: (updatedChallenge: Challenge) => void;
  addChallenge: (challenge: Challenge) => void;
  deleteChallenge: (id: string) => void;
  setChallengeStatus: (id: string, status: ChallengeStatus) => void;

  addCoachMessage: (text: string, sender: 'user' | 'coach') => void;

  updateStreak: (increment: boolean) => void;
  useStreakFreeze: () => void;
  completePomodoro: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { addToast } = useToast();
  const { user } = useAuth();
  
  // States
  const [stats, setStats] = useState<UserStats>(DEFAULT_STATS);
  const [habits, setHabits] = useState<Habit[]>(DEFAULT_HABITS);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [coachMessages, setCoachMessages] = useState<Message[]>([]);
  const [history, setHistory] = useState<Record<string, DayLog>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  // --- ASYNC STORAGE LOADING ---
  useEffect(() => {
    const loadData = async () => {
      try {
        const storedStats = await AsyncStorage.getItem('ff_stats');
        const storedHabits = await AsyncStorage.getItem('ff_habits');
        const storedJournal = await AsyncStorage.getItem('ff_journal');
        const storedChallenges = await AsyncStorage.getItem('ff_challenges');
        const storedCoach = await AsyncStorage.getItem('ff_coach');
        const storedHistory = await AsyncStorage.getItem('ff_history');

        if (storedStats) setStats(JSON.parse(storedStats));
        if (storedHabits) setHabits(JSON.parse(storedHabits));
        if (storedJournal) setJournalEntries(JSON.parse(storedJournal));
        if (storedChallenges) setChallenges(JSON.parse(storedChallenges));
        if (storedCoach) setCoachMessages(JSON.parse(storedCoach));
        if (storedHistory) setHistory(JSON.parse(storedHistory));
      } catch (e) {
        console.error("Failed to load data", e);
      } finally {
        setIsLoaded(true);
      }
    };
    loadData();
  }, []);

  // --- PERSISTENCE EFFECTS ---
  useEffect(() => { if(isLoaded) AsyncStorage.setItem('ff_stats', JSON.stringify(stats)); }, [stats, isLoaded]);
  useEffect(() => { if(isLoaded) AsyncStorage.setItem('ff_habits', JSON.stringify(habits)); }, [habits, isLoaded]);
  useEffect(() => { if(isLoaded) AsyncStorage.setItem('ff_journal', JSON.stringify(journalEntries)); }, [journalEntries, isLoaded]);
  useEffect(() => { if(isLoaded) AsyncStorage.setItem('ff_challenges', JSON.stringify(challenges)); }, [challenges, isLoaded]);
  useEffect(() => { if(isLoaded) AsyncStorage.setItem('ff_coach', JSON.stringify(coachMessages)); }, [coachMessages, isLoaded]);
  useEffect(() => { if(isLoaded) AsyncStorage.setItem('ff_history', JSON.stringify(history)); }, [history, isLoaded]);

  // --- LEVELING LOGIC ---
  const XP_BASE = 100;
  const XP_EXPONENT = 1.8;

  const calculateMinXpForLevel = (level: number) => {
    if (level <= 1) return 0;
    return Math.floor(XP_BASE * Math.pow(level - 1, XP_EXPONENT));
  };
  
  const currentLevelXp = calculateMinXpForLevel(stats.level);
  const nextLevelXp = calculateMinXpForLevel(stats.level + 1);
  
  const range = nextLevelXp - currentLevelXp;
  const levelProgress = range > 0 
    ? Math.max(0, Math.min(100, ((stats.xp - currentLevelXp) / range) * 100))
    : 0;

  const checkLevelUp = (currentXp: number, currentLevel: number) => {
    const theoreticalLevel = Math.floor(Math.pow(currentXp / XP_BASE, 1 / XP_EXPONENT)) + 1;
    if (theoreticalLevel > currentLevel) {
      setStats(prev => ({ ...prev, level: theoreticalLevel }));
      addToast(`Niveau ${theoreticalLevel} Atteint !`, 'success');
    }
  };

  const addXp = (amount: number, reason?: string) => {
    setStats(prev => {
      const newXp = Math.max(0, prev.xp + amount);
      let pointsChange = Math.floor(amount / 2);
      const newPoints = Math.max(0, prev.points + pointsChange);

      if (amount > 0) {
        checkLevelUp(newXp, prev.level);
      }
      return { ...prev, xp: newXp, points: newPoints };
    });
    if (amount > 0) addToast(`+${amount} XP`, 'success');
  };

  const calculateDailyProgress = (updatedHabits: Habit[]) => {
    const activeHabits = updatedHabits.filter(h => h.status === 'active');
    const total = activeHabits.length;
    const completed = activeHabits.filter(h => h.completed).length;
    
    setStats(s => ({
      ...s,
      dailyTasksCompleted: completed,
      totalDailyTasks: total,
      dailyProgress: total > 0 ? Math.round((completed / total) * 100) : 0
    }));
  };

  const toggleHabit = (id: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    setHabits(prev => {
      const updated = prev.map(h => {
        if (h.id === id && h.status === 'active') { 
          const isCompleting = !h.completed;
          if (isCompleting) addXp(XP_VALUES.HABIT);
          else addXp(-XP_VALUES.HABIT);
          return { ...h, completed: isCompleting };
        }
        return h;
      });
      calculateDailyProgress(updated);
      return updated;
    });

    setHistory(prev => {
      const currentLog = prev[todayStr] || { date: todayStr, pomodoros: 0, habitsCompleted: 0, score: 0, completedHabitIds: [] };
      const habit = habits.find(h => h.id === id);
      const isNowCompleted = !habit?.completed;
      let currentIds = currentLog.completedHabitIds || [];
      if (isNowCompleted) {
        if (!currentIds.includes(id)) currentIds = [...currentIds, id];
      } else {
        currentIds = currentIds.filter(hid => hid !== id);
      }
      const newCount = currentIds.length;
      const newScore = Math.min(100, (newCount * 15) + (currentLog.pomodoros * 10));
      return {
        ...prev,
        [todayStr]: { ...currentLog, habitsCompleted: newCount, completedHabitIds: currentIds, score: newScore }
      };
    });
  };

  // Implementations simplified for brevity but functional
  const addHabit = (habit: Habit) => {
    setHabits(prev => {
      const updated = [...prev, { ...habit, status: 'active' }];
      calculateDailyProgress(updated);
      return updated;
    });
  };
  const updateHabit = (habit: Habit) => setHabits(prev => { const updated = prev.map(h => h.id === habit.id ? habit : h); calculateDailyProgress(updated); return updated; });
  const deleteHabit = (id: string) => setHabits(prev => { const updated = prev.filter(h => h.id !== id); calculateDailyProgress(updated); return updated; });
  const setHabitStatus = (id: string, status: HabitStatus) => setHabits(prev => { const updated = prev.map(h => h.id === id ? { ...h, status } : h); calculateDailyProgress(updated); return updated; });
  const addJournalEntry = (entry: JournalEntry) => { setJournalEntries(prev => [entry, ...prev]); addXp(XP_VALUES.JOURNAL); };
  const updateChallenge = (updatedChallenge: Challenge) => setChallenges(prev => prev.map(c => c.id === updatedChallenge.id ? updatedChallenge : c));
  const addChallenge = (challenge: Challenge) => { setChallenges(prev => [challenge, ...prev]); };
  const deleteChallenge = (id: string) => setChallenges(prev => prev.filter(c => c.id !== id));
  const setChallengeStatus = (id: string, status: ChallengeStatus) => setChallenges(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  const addCoachMessage = (text: string, sender: 'user' | 'coach') => setCoachMessages(prev => [...prev, { id: Date.now().toString(), sender, text, timestamp: new Date() }]);
  const updateStreak = (increment: boolean) => { if (increment) setStats(prev => ({ ...prev, streak: prev.streak + 1 })); };
  const useStreakFreeze = () => { if (stats.streakFreezes > 0) setStats(prev => ({ ...prev, streakFreezes: prev.streakFreezes - 1 })); };
  const completePomodoro = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    setStats(prev => ({ ...prev, focusSessions: prev.focusSessions + 1 }));
    setHistory(prev => {
      const current = prev[todayStr] || { date: todayStr, habitsCompleted: 0, pomodoros: 0, score: 0 };
      return { ...prev, [todayStr]: { ...current, pomodoros: current.pomodoros + 1 } };
    });
  };

  // Badge Logic Stub
  const allBadges = useMemo(() => BADGE_TEMPLATES.map(b => ({ ...b, unlocked: false, progress: 0, maxProgress: 1 })), [stats]);

  return (
    <UserContext.Provider value={{ 
      stats, history, journalEntries, challenges, habits, coachMessages, allBadges,
      addXp, updateStreak, useStreakFreeze, completePomodoro, nextLevelXp, currentLevelXp, levelProgress,
      toggleHabit, addHabit, updateHabit, deleteHabit, setHabitStatus,
      addJournalEntry, updateChallenge, addChallenge, deleteChallenge, setChallengeStatus, addCoachMessage
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within a UserProvider');
  return context;
};
