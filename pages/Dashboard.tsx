
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { Zap, Flame, Timer, BarChart2, Award, ChevronRight, Lock, PenTool } from 'lucide-react-native';
import { Card } from '../components/ui/Card';
import { useUser } from '../context/UserContext';
import { useLanguage } from '../context/LanguageContext';
import { LinearGradient } from 'expo-linear-gradient';

interface DashboardProps {
  onNavigate: (tab: string) => void;
}

// Helper pour formater les nombres
const formatPoints = (num: number) => {
  return num > 999 ? (num/1000).toFixed(1) + 'k' : num.toString();
};

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { stats, history, nextLevelXp, levelProgress, habits, allBadges } = useUser();
  const { t } = useLanguage();

  const activeHabits = habits.filter(h => h.status === 'active');
  const completedCount = activeHabits.filter(h => h.completed).length;
  const totalCount = activeHabits.length;
  const dashboardHabits = activeHabits.slice(0, 4);
  const previewBadges = allBadges.slice(0, 3);

  // Today's Pomodoros
  const todayStr = new Date().toISOString().split('T')[0];
  const todayPomodoros = history[todayStr]?.pomodoros || 0;

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      
      {/* 1. Level & XP Progress */}
      <Card style={styles.levelCard}>
         <View style={styles.levelHeader}>
            <View>
               <Text style={styles.levelTitle}>{t('dash.level')} {stats.level}</Text>
               <Text style={styles.levelSub}>{Math.floor(stats.xp)} / {nextLevelXp} XP</Text>
            </View>
            <Text style={styles.levelPercent}>{Math.round(levelProgress)}%</Text>
         </View>
         <View style={styles.progressBarBg}>
            <LinearGradient
              colors={['#FFE55C', '#D4B200']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressBarFill, { width: `${levelProgress}%` }]}
            />
         </View>
      </Card>

      {/* 2. Stats Strip */}
      <View style={styles.statsGrid}>
        <TouchableOpacity onPress={() => onNavigate('challenges')} style={styles.statItem}>
          <Zap size={20} color="#FFD700" />
          <Text style={styles.statValue}>{formatPoints(stats.points)}</Text>
          <Text style={styles.statLabel}>{t('dash.points')}</Text>
        </TouchableOpacity>
        
        <View style={styles.statItem}>
          <Flame size={20} color="#F97316" />
          <Text style={styles.statValue}>{stats.streak}</Text>
          <Text style={styles.statLabel}>{t('dash.days')}</Text>
        </View>

        <TouchableOpacity onPress={() => onNavigate('pomodoro')} style={styles.statItem}>
          <Timer size={20} color="#EF4444" />
          <Text style={styles.statValue}>{todayPomodoros}</Text>
          <Text style={styles.statLabel}>Sessions</Text>
        </TouchableOpacity>
      </View>

      {/* 3. Quick Access Buttons */}
      <View style={styles.quickAccessGrid}>
        <TouchableOpacity onPress={() => onNavigate('journal')} style={styles.quickBtn}>
          <View style={[styles.iconCircle, { backgroundColor: 'rgba(255, 215, 0, 0.1)' }]}>
            <PenTool size={20} color="#FFD700" />
          </View>
          <View>
            <Text style={styles.quickBtnTitle}>Journal</Text>
            <Text style={styles.quickBtnSub}>Mental Log</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => onNavigate('pomodoro')} style={styles.quickBtn}>
          <View style={[styles.iconCircle, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
            <Timer size={20} color="#EF4444" />
          </View>
          <View>
            <Text style={styles.quickBtnTitle}>Pomodoro</Text>
            <Text style={styles.quickBtnSub}>Focus Timer</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* 4. Habits Section */}
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('dash.today_habits')}</Text>
          <Text style={styles.sectionCount}>{completedCount}/{totalCount}</Text>
        </View>
        
        {dashboardHabits.length > 0 ? (
          dashboardHabits.map(habit => (
            <View key={habit.id} style={styles.habitRow}>
              <View style={[styles.checkCircle, habit.completed && styles.checkCircleActive]}>
                 {habit.completed && <View style={styles.checkInner} />}
              </View>
              <Text style={[styles.habitText, habit.completed && styles.habitTextCompleted]}>
                {habit.title}
              </Text>
            </View>
          ))
        ) : (
           <Text style={styles.emptyText}>Aucune habitude active.</Text>
        )}
        
        <TouchableOpacity onPress={() => onNavigate('habits')}>
          <Text style={styles.seeAllText}>{t('dash.see_all')} ({activeHabits.length})</Text>
        </TouchableOpacity>
      </View>

      {/* 5. Badges Section */}
      <View style={styles.sectionContainer}>
         <View style={styles.sectionHeader}>
             <View style={{flexDirection: 'row', alignItems: 'center'}}>
               <Text style={styles.sectionTitle}>TROPHÉES</Text>
               <Award size={18} color="#FFD700" style={{marginLeft: 8}} />
             </View>
             <TouchableOpacity onPress={() => onNavigate('badges')}>
               <View style={{flexDirection: 'row', alignItems: 'center'}}>
                 <Text style={styles.seeAllLink}>TOUT VOIR</Text>
                 <ChevronRight size={12} color="#FFD700" />
               </View>
             </TouchableOpacity>
         </View>

         <View style={styles.badgesGrid}>
            {previewBadges.map((badge, idx) => (
               <View key={idx} style={[styles.badgeItem, !badge.unlocked && styles.badgeLocked]}>
                  <View style={[styles.badgeIcon, !badge.unlocked && styles.badgeIconLocked]}>
                     <Award size={18} color={badge.unlocked ? '#FFF' : '#666'} />
                  </View>
                  <Text style={[styles.badgeName, !badge.unlocked && {color: '#666'}]}>
                    {badge.name}
                  </Text>
               </View>
            ))}
         </View>
      </View>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
  },
  levelCard: {
    backgroundColor: '#1A1A1A',
    borderColor: 'rgba(255, 215, 0, 0.2)',
    marginBottom: 24,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  levelTitle: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
    textTransform: 'uppercase',
  },
  levelSub: {
    color: '#9CA3AF',
    fontSize: 12,
    fontFamily: 'monospace',
  },
  levelPercent: {
    color: '#FFD700',
    fontWeight: 'bold',
    fontSize: 12,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#0B0B0B',
    borderRadius: 4,
    overflow: 'hidden',
    borderColor: '#333',
    borderWidth: 1,
  },
  progressBarFill: {
    height: '100%',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statItem: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#333',
    alignItems: 'center',
    width: '32%',
  },
  statValue: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 4,
  },
  statLabel: {
    color: '#9CA3AF',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  quickAccessGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  quickBtn: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickBtnTitle: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  quickBtnSub: {
    color: '#6B7280',
    fontSize: 10,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
    fontFamily: 'System',
  },
  sectionCount: {
    color: '#6B7280',
    fontSize: 12,
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#333',
  },
  habitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(26, 26, 26, 0.5)',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#6B7280',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkCircleActive: {
    borderColor: '#FFD700',
    backgroundColor: '#FFD700',
  },
  checkInner: {
    width: 10,
    height: 10,
    backgroundColor: '#000',
  },
  habitText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  habitTextCompleted: {
    color: '#6B7280',
    textDecorationLine: 'line-through',
  },
  emptyText: {
    color: '#6B7280',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 20,
  },
  seeAllText: {
    color: '#6B7280',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
  seeAllLink: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: 'bold',
    marginRight: 4,
  },
  badgesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  badgeItem: {
    width: '32%',
    aspectRatio: 1,
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  badgeLocked: {
    backgroundColor: '#141414',
    borderColor: '#333',
    opacity: 0.7,
  },
  badgeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFD700', // simplified gradient
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  badgeIconLocked: {
    backgroundColor: '#333',
  },
  badgeName: {
    color: '#E5E7EB',
    fontSize: 9,
    fontWeight: 'bold',
    textAlign: 'center',
  }
});
