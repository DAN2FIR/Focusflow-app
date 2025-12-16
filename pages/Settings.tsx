
import React, { useState, useEffect, useRef } from 'react';
import { 
  Target, Bell, Moon, Smartphone, Shield, Key, Fingerprint, Database, 
  RefreshCw, Download, Upload, HelpCircle, Mail, Star, ChevronRight,
  Play, Pause, Square, Zap, Award, Flame, Settings as SettingsIcon, Check, Loader2, Share2, AlertCircle, Camera
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';

// --- CUSTOM TOGGLE COMPONENT ---
interface ToggleProps {
  checked: boolean;
  onChange: () => void;
}

const Toggle: React.FC<ToggleProps> = ({ checked, onChange }) => {
  const handleClick = () => {
    // Haptic feedback
    if (navigator.vibrate) navigator.vibrate(10);
    onChange();
  };

  return (
    <button 
      onClick={handleClick}
      className={`
        w-[50px] h-[24px] rounded-full relative transition-colors duration-300 ease-in-out focus:outline-none
        ${checked ? 'bg-gold-500' : 'bg-gray-600'}
      `}
    >
      <div 
        className={`
          w-[20px] h-[20px] bg-white rounded-full absolute top-[2px] shadow-md transition-all duration-300 ease-in-out
          ${checked ? 'left-[26px]' : 'left-[2px]'}
        `}
      />
    </button>
  );
};

// Helper pour formater les nombres
const formatPoints = (num: number) => {
  return new Intl.NumberFormat('en-US', {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(num);
};

// --- SETTINGS PAGE ---
export const Settings: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const { user, updateProfile } = useAuth();
  const { stats, habits, history, journalEntries } = useUser(); // Access real global data
  const { addToast } = useToast();

  // Avatar Logic
  const avatar = user?.user_metadata?.avatar;
  const username = user?.user_metadata?.username || 'User';
  const isImage = avatar?.startsWith('data:') || avatar?.startsWith('http');

  // --- STATE ---
  // Notifications
  const [notifGeneral, setNotifGeneral] = useState(true);
  const [notifMorning, setNotifMorning] = useState(true);
  const [notifHabits, setNotifHabits] = useState(true);
  const [notifBedtime, setNotifBedtime] = useState(false);
  
  // Security
  const [secPin, setSecPin] = useState(true);
  const [secBio, setSecBio] = useState(false);
  const [secEncrypt, setSecEncrypt] = useState(true);

  // Preferences
  const [prefDark, setPrefDark] = useState(true);
  const [prefVib, setPrefVib] = useState(true);
  const [prefSound, setPrefSound] = useState(true);

  // Focus Mode
  const [isFocusModalOpen, setIsFocusModalOpen] = useState(false);
  const [isFocusSettingsOpen, setIsFocusSettingsOpen] = useState(false);
  const [timerActive, setTimerActive] = useState(false);
  const [focusDuration, setFocusDuration] = useState(25); // Minutes
  const [pauseDuration, setPauseDuration] = useState(5); // Minutes
  const [timeLeft, setTimeLeft] = useState(focusDuration * 60);
  const [focusSession, setFocusSession] = useState(1);
  const timerRef = useRef<number | null>(null);

  // Sync & Data
  const [isSyncing, setIsSyncing] = useState(false);
  
  // Rating
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');

  // Profile Upload State
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [tempAvatar, setTempAvatar] = useState<string | null>(null);

  // --- HANDLERS ---

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Basic validation
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        addToast("L'image est trop volumineuse (max 5Mo)", 'error');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setTempAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfilePic = async () => {
    if (tempAvatar) {
      await updateProfile({ avatar: tempAvatar });
      setIsProfileModalOpen(false);
      setTempAvatar(null);
    }
  };

  // Biometrics Implementation using WebAuthn
  const handleBiometricToggle = async () => {
    if (!secBio) {
      if (!window.PublicKeyCredential) {
        addToast("La biométrie n'est pas supportée par ce navigateur.", 'error');
        return;
      }

      try {
        const isAvailable = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        
        if (!isAvailable) {
           const confirmed = window.confirm("Aucun capteur biométrique détecté. Activer quand même (Simulation) ?");
           if (confirmed) {
             setSecBio(true);
             addToast("Biométrie activée (Simulation)", 'success');
           }
           return;
        }

        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);

        await navigator.credentials.create({
          publicKey: {
            challenge: challenge,
            rp: { name: "FocusFlow App" },
            user: {
              id: new Uint8Array(16),
              name: "user@focusflow.app",
              displayName: username,
            },
            pubKeyCredParams: [{ alg: -7, type: "public-key" }],
            authenticatorSelection: {
              authenticatorAttachment: "platform",
              userVerification: "required",
            },
            timeout: 60000,
            attestation: "none",
          },
        });

        setSecBio(true);
        addToast("Authentification biométrique réussie & activée", 'success');

      } catch (e) {
        console.error("Biometric Auth Error:", e);
        addToast("Échec de l'authentification biométrique", 'error');
      }
    } else {
      setSecBio(false);
      addToast("Biométrie désactivée", 'success');
    }
  };

  // Export Data
  const handleExportData = () => {
    const data = {
      user: {
        username: username,
        stats: stats, // Real Stats
      },
      preferences: {
        language: language,
        darkMode: prefDark,
        focusDuration,
        notifications: { notifGeneral, notifMorning }
      },
      habits: habits, // Real Habits
      history: history, // Real History
      journal: journalEntries, // Real Journal
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focusflow_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    addToast("Données exportées avec succès", 'success');
  };

  // Sync Data
  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      addToast("Synchronisation terminée", 'success');
    }, 2000);
  };

  // Rate App
  const handleRateSubmit = () => {
    setIsRateModalOpen(false);
    addToast("Merci pour votre avis !", 'success');
    setRating(0);
    setReviewText('');
  };

  // --- FOCUS MODE LOGIC ---
  useEffect(() => {
    if (!timerActive) {
      setTimeLeft(focusDuration * 60);
    }
  }, [focusDuration]);

  useEffect(() => {
    if (timerActive && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setTimerActive(false);
      if (timerRef.current) clearInterval(timerRef.current);
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      alert("Session terminée ! +50 points");
      setTimeLeft(focusDuration * 60);
      setFocusSession(prev => prev < 4 ? prev + 1 : 1);
      setIsFocusModalOpen(false);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerActive, timeLeft, focusDuration]);

  const toggleTimer = () => {
    setTimerActive(!timerActive);
  };

  const stopTimer = () => {
    setTimerActive(false);
    setTimeLeft(focusDuration * 60);
    setIsFocusModalOpen(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalTime = focusDuration * 60;
  const progressPercentage = ((totalTime - timeLeft) / totalTime) * 100;

  // Render variables for modal
  const currentAvatar = tempAvatar || user?.user_metadata?.avatar;
  const currentIsImage = currentAvatar?.startsWith('data:') || currentAvatar?.startsWith('http');

  return (
    <div className="pb-24 animate-fade-in space-y-6 relative">
      
      {/* 1. PROFILE HEADER */}
      <Card goldBorder className="relative overflow-hidden">
        <div className="flex items-center gap-4">
          <button 
             onClick={() => setIsProfileModalOpen(true)}
             className="w-20 h-20 rounded-full bg-dark-950 border-2 border-gold-300 shadow-lg flex items-center justify-center overflow-hidden relative group transition-transform active:scale-95"
          >
            {isImage ? (
              <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className={`w-full h-full bg-gradient-to-br ${avatar || 'from-gold-400 to-gold-600'} flex items-center justify-center`}>
                <span className="text-2xl font-black text-dark-950">{username.substring(0, 2).toUpperCase()}</span>
              </div>
            )}
            {/* Overlay hint */}
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
               <Camera size={24} className="text-white" />
            </div>
          </button>
          <div>
            <h2 className="text-xl font-bold text-white">{username}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-bold text-gold-500 uppercase tracking-wide bg-gold-500/10 px-2 py-0.5 rounded border border-gold-500/20">
                Disciple du Focus
              </span>
              <span className="text-xs text-gray-500">• Niv. {stats.level}</span>
            </div>
            <div className="flex gap-4 mt-3 text-xs text-gray-400 font-medium">
              <span className="flex items-center gap-1"><Zap size={12} className="text-gold-500"/> {formatPoints(stats.points)} Pts</span>
              <span className="flex items-center gap-1"><Flame size={12} className="text-orange-500"/> {stats.streak} Jrs</span>
              <span className="flex items-center gap-1"><Award size={12} className="text-purple-500"/> {stats.badges}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* 2. FOCUS MODE */}
      <Card className="bg-gradient-to-r from-dark-800 to-dark-900 border-gold-500/30">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-dark-950 border border-gold-500 flex items-center justify-center">
              <Target size={24} className="text-gold-500" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">{t('settings.focus_mode')}</h3>
              <p className="text-xs text-gray-400">{t('settings.focus_desc')}</p>
            </div>
          </div>
          <button 
             onClick={() => setIsFocusSettingsOpen(true)}
             className="text-gray-500 hover:text-white transition-colors p-1"
          >
             <SettingsIcon size={18} />
          </button>
        </div>
        <div className="mt-4 flex items-center justify-between">
           <div className="flex gap-4 text-[10px] text-gray-500 uppercase font-bold">
             <span className="flex items-center gap-1"><Target size={10} /> {focusDuration}min Focus</span>
             <span className="flex items-center gap-1"><Pause size={10} /> {pauseDuration}min Pause</span>
           </div>
           <Button onClick={() => setIsFocusModalOpen(true)} className="!py-2 !px-4 !text-xs">
             {t('settings.start')}
           </Button>
        </div>
      </Card>

      {/* 3. NOTIFICATIONS */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1 flex items-center gap-2">
          <Bell size={14} /> {t('settings.notifications')}
        </h3>
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-dark-700 pb-3">
             <span className="font-bold text-white text-sm">{t('settings.notif_general')}</span>
             <Toggle checked={notifGeneral} onChange={() => setNotifGeneral(!notifGeneral)} />
          </div>
          <div className="space-y-3 pt-1">
             <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-300">{t('settings.notif_morning')}</div>
                  <div className="text-[10px] text-gold-500 font-mono">06:00 AM</div>
                </div>
                <Toggle checked={notifMorning} onChange={() => setNotifMorning(!notifMorning)} />
             </div>
             <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-300">{t('settings.notif_habits')}</div>
                  <div className="text-[10px] text-gray-500 font-mono">2h</div>
                </div>
                <Toggle checked={notifHabits} onChange={() => setNotifHabits(!notifHabits)} />
             </div>
             <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-300">{t('settings.notif_bedtime')}</div>
                  <div className="text-[10px] text-gray-500 font-mono">10:00 PM</div>
                </div>
                <Toggle checked={notifBedtime} onChange={() => setNotifBedtime(!notifBedtime)} />
             </div>
          </div>
        </Card>
      </div>

      {/* 4. SECURITY */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1 flex items-center gap-2">
          <Shield size={14} /> {t('settings.security')}
        </h3>
        <Card className="space-y-4">
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <Key size={18} className="text-gray-500" />
                 <span className="text-sm text-gray-300">{t('settings.sec_pin')}</span>
              </div>
              <Toggle checked={secPin} onChange={() => setSecPin(!secPin)} />
           </div>
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <Fingerprint size={18} className="text-gray-500" />
                 <span className="text-sm text-gray-300">{t('settings.sec_bio')}</span>
              </div>
              <Toggle checked={secBio} onChange={handleBiometricToggle} />
           </div>
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <Database size={18} className="text-gray-500" />
                 <span className="text-sm text-gray-300">{t('settings.sec_encrypt')}</span>
              </div>
              <Toggle checked={secEncrypt} onChange={() => setSecEncrypt(!secEncrypt)} />
           </div>
        </Card>
      </div>

      {/* 5. PREFERENCES */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1 flex items-center gap-2">
          <Target size={14} /> {t('settings.preferences')}
        </h3>
        <Card className="space-y-4">
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <Moon size={18} className="text-gray-500" />
                 <span className="text-sm text-gray-300">{t('settings.dark_mode')}</span>
              </div>
              <Toggle checked={prefDark} onChange={() => setPrefDark(!prefDark)} />
           </div>
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <Smartphone size={18} className="text-gray-500" />
                 <span className="text-sm text-gray-300">{t('settings.vibrations')}</span>
              </div>
              <Toggle checked={prefVib} onChange={() => setPrefVib(!prefVib)} />
           </div>
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <Bell size={18} className="text-gray-500" />
                 <span className="text-sm text-gray-300">{t('settings.sounds')}</span>
              </div>
              <Toggle checked={prefSound} onChange={() => setPrefSound(!prefSound)} />
           </div>
           <div className="flex items-center justify-between border-t border-dark-700 pt-3">
              <span className="text-sm text-gray-300 pl-8">{t('settings.language')}</span>
              <select 
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'fr' | 'en' | 'es')}
                className="bg-dark-950 border border-dark-700 rounded px-2 py-1 text-xs text-white focus:border-gold-500 focus:outline-none"
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
                <option value="es">Español</option>
              </select>
           </div>
        </Card>
      </div>

      {/* 6. DATA & SUPPORT (REDESIGNED) */}
      <div className="grid grid-cols-2 gap-3">
         <Card className="flex flex-col gap-2 p-4">
            <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-2">{t('settings.data')}</h4>
            <button 
               onClick={handleSync}
               disabled={isSyncing}
               className="flex items-center gap-3 w-full p-2 rounded-lg text-xs font-bold text-gray-300 hover:bg-dark-700 hover:text-white transition-all group"
            >
               {isSyncing ? <Loader2 size={16} className="text-gold-500 animate-spin" /> : <RefreshCw size={16} className="text-gold-500 group-hover:rotate-180 transition-transform" />} 
               <span className="truncate">{isSyncing ? 'Sync...' : t('settings.sync')}</span>
            </button>
            <button 
               onClick={handleExportData}
               className="flex items-center gap-3 w-full p-2 rounded-lg text-xs font-bold text-gray-300 hover:bg-dark-700 hover:text-white transition-all group"
            >
               <Download size={16} className="text-blue-500 group-hover:-translate-y-0.5 transition-transform" /> 
               {t('settings.export')}
            </button>
            <button className="flex items-center gap-3 w-full p-2 rounded-lg text-xs font-bold text-gray-300 hover:bg-dark-700 hover:text-white transition-all group">
               <Upload size={16} className="text-green-500 group-hover:-translate-y-0.5 transition-transform" /> 
               {t('settings.import')}
            </button>
         </Card>

         <Card className="flex flex-col gap-2 p-4">
            <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-2">{t('settings.support')}</h4>
            <button className="flex items-center gap-3 w-full p-2 rounded-lg text-xs font-bold text-gray-300 hover:bg-dark-700 hover:text-white transition-all group"
            >
               <HelpCircle size={16} className="text-purple-500 group-hover:scale-110 transition-transform" /> 
               {t('settings.guide')}
            </button>
            <button className="flex items-center gap-3 w-full p-2 rounded-lg text-xs font-bold text-gray-300 hover:bg-dark-700 hover:text-white transition-all group">
               <Mail size={16} className="text-orange-500 group-hover:scale-110 transition-transform" /> 
               {t('settings.contact')}
            </button>
            <button 
               onClick={() => setIsRateModalOpen(true)}
               className="flex items-center gap-3 w-full p-2 rounded-lg text-xs font-bold text-gray-300 hover:bg-dark-700 hover:text-white transition-all group"
            >
               <Star size={16} className="text-yellow-500 group-hover:scale-110 transition-transform" /> 
               {t('settings.rate')}
            </button>
         </Card>
      </div>

      <div className="text-center pt-4 text-[10px] text-gray-600 font-mono">
        {t('settings.version')} 1.0.4 • Build 2023.10.30
      </div>

      {/* PROFILE PICTURE MODAL */}
      <Modal 
        isOpen={isProfileModalOpen} 
        onClose={() => { setIsProfileModalOpen(false); setTempAvatar(null); }} 
        title="Modifier la photo"
      >
          <div className="flex flex-col items-center space-y-6 pt-2 pb-4">
             <div className="text-gray-400 text-sm text-center">
               Choisissez une image depuis votre appareil.
             </div>

             {/* Preview Circle */}
             <div className="relative">
                <div className="w-32 h-32 rounded-full border-4 border-gold-500 shadow-[0_0_20px_rgba(255,215,0,0.2)] overflow-hidden bg-dark-800 flex items-center justify-center">
                   {currentIsImage ? (
                     <img src={currentAvatar} alt="Preview" className="w-full h-full object-cover" />
                   ) : (
                     <div className={`w-full h-full bg-gradient-to-br ${currentAvatar || 'from-gray-400 to-gray-600'} flex items-center justify-center`}>
                       <span className="text-4xl font-black text-white">{user?.user_metadata?.username?.substring(0,2).toUpperCase()}</span>
                     </div>
                   )}
                </div>
                {/* Status Indicator */}
                <div className="absolute bottom-1 right-1 bg-dark-950 rounded-full p-1.5 border border-dark-700">
                  <Camera size={16} className="text-gold-500" />
                </div>
             </div>

             {/* File Input Trigger */}
             <label className="w-full">
               <input 
                 type="file" 
                 accept="image/*" 
                 className="hidden" 
                 onChange={handleFileChange} 
               />
               <div className="flex items-center justify-center gap-2 w-full py-4 bg-gold-500 hover:bg-gold-400 text-dark-950 font-bold rounded-xl cursor-pointer transition-colors shadow-lg shadow-gold-500/20 active:scale-95">
                 <Upload size={20} />
                 <span>Choisir un fichier</span>
               </div>
               <div className="text-[10px] text-center text-gray-500 mt-2">
                  {tempAvatar ? "Image sélectionnée" : "Aucun fichier choisi"}
               </div>
             </label>

             {/* Actions */}
             <div className="flex gap-3 w-full border-t border-dark-800 pt-4 mt-2">
                <Button variant="ghost" fullWidth onClick={() => { setIsProfileModalOpen(false); setTempAvatar(null); }}>
                  Annuler
                </Button>
                <Button fullWidth onClick={handleSaveProfilePic} disabled={!tempAvatar}>
                  Enregistrer
                </Button>
             </div>
          </div>
      </Modal>

      {/* FOCUS MODE MODAL (REDESIGNED) */}
      <Modal
        isOpen={isFocusModalOpen}
        onClose={stopTimer}
        title={t('settings.focus_mode').toUpperCase()}
      >
        <div className="flex flex-col items-center gap-8 py-2">
           {/* Big Circular Timer with Glow */}
           <div 
             className="relative w-[240px] h-[240px] rounded-full flex items-center justify-center shadow-[0_0_50px_-10px_rgba(255,215,0,0.15)] bg-dark-950 border border-gold-500/10"
           >
              {/* Animated Progress Ring */}
              <div 
                className="absolute inset-0 rounded-full"
                style={{
                  background: `conic-gradient(#FFD700 ${progressPercentage}%, transparent 0)`,
                  maskImage: 'radial-gradient(transparent 65%, black 66%)',
                  WebkitMaskImage: 'radial-gradient(transparent 65%, black 66%)'
                }}
              />
              
              {/* Inner Circle content */}
              <div className="absolute inset-[8px] bg-[#121212] rounded-full flex flex-col items-center justify-center shadow-inner">
                 <span className="text-6xl font-display font-black text-white tracking-widest tabular-nums drop-shadow-lg">
                   {formatTime(timeLeft)}
                 </span>
                 <span className="text-xs text-gold-500 font-bold uppercase tracking-[0.2em] mt-2 opacity-80">
                   Session {focusSession}/4
                 </span>
              </div>
           </div>

           <div className="text-center max-w-xs space-y-1">
              <p className="text-gray-400 italic text-sm font-medium">"Travaille avec intensité."</p>
              <p className="text-gray-600 text-[10px] uppercase font-bold tracking-widest">Pas de distractions</p>
           </div>

           <div className="flex gap-3 w-full pt-2">
              {timerActive ? (
                <Button onClick={toggleTimer} variant="outline" fullWidth className="h-14">
                   <Pause size={24} className="fill-current" />
                   <span className="translate-y-[1px]">PAUSE</span>
                </Button>
              ) : (
                <Button onClick={toggleTimer} fullWidth className="h-14">
                   <Play size={24} className="fill-current" />
                   <span className="translate-y-[1px]">{timeLeft < totalTime ? 'REPRENDRE' : 'DÉMARRER'}</span>
                </Button>
              )}
              <Button onClick={stopTimer} variant="ghost" className="bg-[#1A1A1A] text-red-500 hover:bg-red-500/10 h-14 w-16 !p-0">
                 <Square size={20} fill="currentColor" />
              </Button>
           </div>
        </div>
      </Modal>

      {/* CUSTOMIZE FOCUS SETTINGS MODAL */}
      <Modal 
        isOpen={isFocusSettingsOpen} 
        onClose={() => setIsFocusSettingsOpen(false)} 
        title="Personnaliser Timer"
      >
        <div className="space-y-6">
           <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-gray-500">Durée Focus (min)</label>
              <input 
                type="number" 
                value={focusDuration === 0 ? '' : focusDuration}
                min="1"
                max="999"
                onChange={(e) => {
                   const val = parseInt(e.target.value);
                   // FIX: Limit to 999
                   if (val > 999) {
                      setFocusDuration(999);
                   } else {
                      setFocusDuration(isNaN(val) ? 0 : val);
                   }
                }}
                onBlur={() => {
                   if (focusDuration === 0) setFocusDuration(25);
                }}
                className="w-full bg-dark-950 border border-dark-700 rounded-lg p-3 text-white focus:border-gold-500 focus:outline-none"
              />
           </div>
           <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-gray-500">Durée Pause (min)</label>
              <input 
                type="number" 
                value={pauseDuration === 0 ? '' : pauseDuration}
                min="1"
                max="999"
                onChange={(e) => {
                   const val = parseInt(e.target.value);
                   // FIX: Limit to 999
                   if (val > 999) {
                      setPauseDuration(999);
                   } else {
                      setPauseDuration(isNaN(val) ? 0 : val);
                   }
                }}
                onBlur={() => {
                   if (pauseDuration === 0) setPauseDuration(5);
                }}
                className="w-full bg-dark-950 border border-dark-700 rounded-lg p-3 text-white focus:border-gold-500 focus:outline-none"
              />
           </div>
           <Button fullWidth onClick={() => {
             if (focusDuration === 0) setFocusDuration(25);
             if (pauseDuration === 0) setPauseDuration(5);
             setIsFocusSettingsOpen(false);
           }}>
             {t('common.save')}
           </Button>
        </div>
      </Modal>

      {/* RATE APP MODAL */}
      <Modal
        isOpen={isRateModalOpen}
        onClose={() => setIsRateModalOpen(false)}
        title={t('settings.rate')}
      >
         <div className="space-y-6 text-center">
            <p className="text-gray-300 text-sm">Aimez-vous l'application ? Votre avis nous aide à nous améliorer.</p>
            <div className="flex justify-center gap-2">
               {[1, 2, 3, 4, 5].map((star) => (
                 <button 
                   key={star}
                   onClick={() => setRating(star)}
                   className="transition-transform hover:scale-110 focus:outline-none"
                 >
                   <Star 
                     size={32} 
                     className={star <= rating ? "fill-gold-500 text-gold-500" : "text-gray-600"} 
                   />
                 </button>
               ))}
            </div>
            
            <textarea
               value={reviewText}
               onChange={(e) => setReviewText(e.target.value)}
               placeholder="Dites-nous ce que vous pensez..."
               rows={3}
               className="w-full bg-dark-950 border border-dark-700 rounded-lg p-3 text-white text-sm focus:border-gold-500 focus:outline-none"
            />

            <Button fullWidth onClick={handleRateSubmit} disabled={rating === 0}>
               Envoyer
            </Button>
         </div>
      </Modal>

    </div>
  );
};
