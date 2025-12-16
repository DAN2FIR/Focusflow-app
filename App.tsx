
import React, { useState, Suspense } from 'react';
import { SafeAreaView, StatusBar, View, Text, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { BottomNav } from './components/BottomNav';
import { ToastProvider } from './context/ToastContext';
import { UserProvider, useUser } from './context/UserContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext'; 
import { Dashboard } from './pages/Dashboard';
import { LinearGradient } from 'expo-linear-gradient';

// Placeholder pour les autres pages non converties dans cet exemple
const PlaceholderPage = ({ name }: { name: string }) => (
  <View style={styles.center}>
    <Text style={styles.textGold}>{name} Page (Coming Soon in Native)</Text>
  </View>
);

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState('home');
  const { loading } = useAuth(); 

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#FFD700" /></View>;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'home': return <Dashboard onNavigate={setActiveTab} />;
      case 'habits': return <PlaceholderPage name="Habits" />;
      case 'coach': return <PlaceholderPage name="Coach" />;
      case 'challenges': return <PlaceholderPage name="Challenges" />;
      case 'community': return <PlaceholderPage name="Community" />;
      case 'analytics': return <PlaceholderPage name="Analytics" />;
      default: return <Dashboard onNavigate={setActiveTab} />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0B0B" />
      <View style={styles.container}>
        <View style={styles.contentContainer}>
          {renderContent()}
        </View>
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      </View>
    </SafeAreaView>
  );
};

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <ToastProvider>
        <AuthProvider>
          <UserProvider>
            <AppContent />
          </UserProvider>
        </AuthProvider>
      </ToastProvider>
    </LanguageProvider>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0B0B0B',
  },
  container: {
    flex: 1,
    backgroundColor: '#0B0B0B',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 80, // Space for BottomNav
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0B0B0B',
  },
  textGold: {
    color: '#FFD700',
    fontSize: 20,
    fontWeight: 'bold',
  }
});

export default App;
