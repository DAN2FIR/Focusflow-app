
import React from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Home, ListTodo, User, Trophy, Users } from 'lucide-react-native';
import { useLanguage } from '../context/LanguageContext';

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const { width } = Dimensions.get('window');

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const { t } = useLanguage();

  const navItems = [
    { id: 'home', icon: Home, label: t('nav.home') },
    { id: 'habits', icon: ListTodo, label: t('nav.habits') },
    { id: 'coach', icon: User, label: t('nav.coach') }, 
    { id: 'challenges', icon: Trophy, label: t('nav.challenges') },
    { id: 'community', icon: Users, label: t('nav.community') },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.pillContainer}>
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          
          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => onTabChange(item.id)}
              style={[
                styles.tabButton,
                isActive && styles.activeTab
              ]}
            >
              <Icon 
                size={isActive ? 22 : 24} 
                color={isActive ? '#0B0B0B' : '#6B7280'}
                strokeWidth={isActive ? 2.5 : 2}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
  },
  pillContainer: {
    flexDirection: 'row',
    backgroundColor: '#0F0F0F',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  tabButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  activeTab: {
    backgroundColor: '#FFD700',
    transform: [{ scale: 1.05 }],
  }
});
