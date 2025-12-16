
import React, { createContext, useContext, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { useToast } from './ToastContext';

// Mock User Data par défaut
const MOCK_USER: User = {
  id: 'mock-user-123',
  app_metadata: {},
  user_metadata: { 
    username: 'WarriorMind_23', 
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=200&auto=format&fit=crop' // Utilisation d'une image par défaut
  },
  aud: 'authenticated',
  created_at: new Date().toISOString()
};

const MOCK_SESSION: Session = {
  access_token: 'mock-token',
  refresh_token: 'mock-refresh',
  expires_in: 3600,
  token_type: 'bearer',
  user: MOCK_USER
};

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
  loginAsGuest: () => void;
  updateProfile: (data: { username?: string; avatar?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialisation directe avec le compte fictif
  const [session, setSession] = useState<Session | null>(MOCK_SESSION);
  const [user, setUser] = useState<User | null>(MOCK_USER);
  const [loading, setLoading] = useState(false); // Pas de chargement
  const { addToast } = useToast();

  const signOut = async () => {
    // En mode dev/mock, on simule juste une notif, on ne déconnecte pas vraiment
    // pour éviter de se retrouver bloqué sans page de login.
    addToast('Déconnexion simulée (Mode Dev)', 'info');
  };

  const loginAsGuest = () => {
    // Déjà connecté en tant qu'invité/mock
  };

  const updateProfile = async (updates: { username?: string; avatar?: string }) => {
    if (user) {
      const updatedUser = {
        ...user,
        user_metadata: {
          ...user.user_metadata,
          ...updates
        }
      };
      setUser(updatedUser);
      setSession(prev => prev ? { ...prev, user: updatedUser } : null);
      addToast('Profil mis à jour (Local)', 'success');
    }
  };

  return (
    <AuthContext.Provider value={{ session, user, loading, signOut, loginAsGuest, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
