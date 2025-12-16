
import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'fr' | 'en' | 'es';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  fr: {
    // Nav
    'nav.home': 'Accueil',
    'nav.habits': 'Habitudes',
    'nav.coach': 'Coach IA', // Changed back from Focus
    'nav.focus': 'Focus',
    'nav.challenges': 'Défis',
    'nav.community': 'Communauté',
    
    // Dashboard
    'dash.level': 'Niveau',
    'dash.daily_quests': 'Quêtes Quotidiennes',
    'dash.points': 'Points',
    'dash.days': 'Jours',
    'dash.badges': 'Badges',
    'dash.today_habits': 'Habitudes du jour',
    'dash.see_all': 'Voir toutes les habitudes',
    'dash.completed': 'Complété',
    
    // Settings
    'settings.title': 'Paramètres',
    'settings.profile': 'Profil',
    'settings.focus_mode': 'Mode Focus',
    'settings.focus_desc': 'Éliminez les distractions.',
    'settings.notifications': 'Notifications',
    'settings.notif_general': 'Notifications Générales',
    'settings.notif_morning': 'Rappel Matinal',
    'settings.notif_habits': 'Habitudes',
    'settings.notif_bedtime': 'Coucher',
    'settings.security': 'Sécurité',
    'settings.sec_pin': 'Verrouillage PIN',
    'settings.sec_bio': 'Biométrie',
    'settings.sec_encrypt': 'Chiffrement Données',
    'settings.preferences': 'Préférences',
    'settings.dark_mode': 'Mode Sombre',
    'settings.vibrations': 'Vibrations',
    'settings.sounds': 'Sons',
    'settings.language': 'Langue',
    'settings.data': 'Données',
    'settings.sync': 'Synchroniser',
    'settings.export': 'Exporter',
    'settings.import': 'Importer',
    'settings.support': 'Support',
    'settings.guide': 'Guide',
    'settings.contact': 'Contact',
    'settings.rate': 'Noter l\'app',
    'settings.start': 'DÉMARRER',
    'settings.version': 'Version',
    
    // Common
    'common.cancel': 'Annuler',
    'common.save': 'Enregistrer',
    'common.create': 'Créer',
  },
  en: {
    // Nav
    'nav.home': 'Home',
    'nav.habits': 'Habits',
    'nav.coach': 'AI Coach', // Changed back from Focus
    'nav.focus': 'Focus',
    'nav.challenges': 'Challenges',
    'nav.community': 'Community',
    
    // Dashboard
    'dash.level': 'Level',
    'dash.daily_quests': 'Daily Quests',
    'dash.points': 'Points',
    'dash.days': 'Days',
    'dash.badges': 'Badges',
    'dash.today_habits': 'Today\'s Habits',
    'dash.see_all': 'See all habits',
    'dash.completed': 'Completed',
    
    // Settings
    'settings.title': 'Settings',
    'settings.profile': 'Profile',
    'settings.focus_mode': 'Focus Mode',
    'settings.focus_desc': 'Eliminate distractions.',
    'settings.notifications': 'Notifications',
    'settings.notif_general': 'General Notifications',
    'settings.notif_morning': 'Morning Reminder',
    'settings.notif_habits': 'Habits',
    'settings.notif_bedtime': 'Bedtime',
    'settings.security': 'Security',
    'settings.sec_pin': 'PIN Lock',
    'settings.sec_bio': 'Biometrics',
    'settings.sec_encrypt': 'Data Encryption',
    'settings.preferences': 'Preferences',
    'settings.dark_mode': 'Dark Mode',
    'settings.vibrations': 'Vibrations',
    'settings.sounds': 'Sounds',
    'settings.language': 'Language',
    'settings.data': 'Data',
    'settings.sync': 'Sync',
    'settings.export': 'Export',
    'settings.import': 'Import',
    'settings.support': 'Support',
    'settings.guide': 'Guide',
    'settings.contact': 'Contact',
    'settings.rate': 'Rate App',
    'settings.start': 'START',
    'settings.version': 'Version',
    
    // Common
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.create': 'Create',
  },
  es: {
    // Nav
    'nav.home': 'Inicio',
    'nav.habits': 'Hábitos',
    'nav.coach': 'Entrenador IA', // Changed back from Focus
    'nav.focus': 'Enfoque',
    'nav.challenges': 'Desafíos',
    'nav.community': 'Comunidad',
    
    // Dashboard
    'dash.level': 'Nivel',
    'dash.daily_quests': 'Misiones Diarias',
    'dash.points': 'Puntos',
    'dash.days': 'Días',
    'dash.badges': 'Insignias',
    'dash.today_habits': 'Hábitos de hoy',
    'dash.see_all': 'Ver todos los hábitos',
    'dash.completed': 'Completado',
    
    // Settings
    'settings.title': 'Ajustes',
    'settings.profile': 'Perfil',
    'settings.focus_mode': 'Modo Enfoque',
    'settings.focus_desc': 'Elimina distracciones.',
    'settings.notifications': 'Notificaciones',
    'settings.notif_general': 'Notificaciones Generales',
    'settings.notif_morning': 'Recordatorio Matutino',
    'settings.notif_habits': 'Hábitos',
    'settings.notif_bedtime': 'Hora de dormir',
    'settings.security': 'Seguridad',
    'settings.sec_pin': 'Bloqueo PIN',
    'settings.sec_bio': 'Biometría',
    'settings.sec_encrypt': 'Cifrado de Datos',
    'settings.preferences': 'Preferencias',
    'settings.dark_mode': 'Modo Oscuro',
    'settings.vibrations': 'Vibraciones',
    'settings.sounds': 'Sonidos',
    'settings.language': 'Idioma',
    'settings.data': 'Datos',
    'settings.sync': 'Sincronizar',
    'settings.export': 'Exportar',
    'settings.import': 'Importar',
    'settings.support': 'Soporte',
    'settings.guide': 'Guía',
    'settings.contact': 'Contacto',
    'settings.rate': 'Calificar App',
    'settings.start': 'INICIAR',
    'settings.version': 'Versión',
    
    // Common
    'common.cancel': 'Cancelar',
    'common.save': 'Guardar',
    'common.create': 'Crear',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('fr');

  useEffect(() => {
    // Detect system language on mount
    const systemLang = navigator.language.split('-')[0]; // 'en-US' -> 'en'
    if (systemLang === 'en' || systemLang === 'es' || systemLang === 'fr') {
      setLanguage(systemLang as Language);
    } else {
      setLanguage('en'); // Default fallback
    }
  }, []);

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
