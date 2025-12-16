
import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, RotateCcw, Volume2, VolumeX, CheckCircle, 
  Target, Zap, Coffee, Brain, Flame, Music, CloudRain, 
  Maximize2, Minimize2, Radio
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ProgressRing } from '../components/ProgressRing';
import { useUser, XP_VALUES } from '../context/UserContext';
import { useToast } from '../context/ToastContext';

type TimerMode = 'pomodoro' | 'deep' | 'monk' | 'shortBreak' | 'longBreak';
type SoundType = 'none' | 'rain' | 'fire' | 'alpha' | 'cafe';

const MODES = {
  pomodoro: { label: 'Pomodoro', minutes: 25, xp: XP_VALUES.POMODORO_25, color: 'text-gold-500', icon: Zap },
  deep: { label: 'Deep Work', minutes: 45, xp: XP_VALUES.POMODORO_45, color: 'text-orange-500', icon: Brain },
  monk: { label: 'Monk Mode', minutes: 90, xp: XP_VALUES.POMODORO_90, color: 'text-red-500', icon: Flame },
  shortBreak: { label: 'Pause', minutes: 5, xp: 0, color: 'text-green-500', icon: Coffee },
  longBreak: { label: 'Longue Pause', minutes: 15, xp: 0, color: 'text-blue-500', icon: Coffee },
};

const SOUNDS = [
  { id: 'rain', label: 'Pluie', icon: CloudRain, url: 'https://assets.mixkit.co/active_storage/sfx/2515/2515-preview.mp3' },
  { id: 'fire', label: 'Feu', icon: Flame, url: 'https://assets.mixkit.co/active_storage/sfx/1330/1330-preview.mp3' },
  { id: 'alpha', label: 'Ondes Alpha', icon: Radio, url: 'https://assets.mixkit.co/active_storage/sfx/142/142-preview.mp3' },
  { id: 'cafe', label: 'Café', icon: Coffee, url: 'https://assets.mixkit.co/active_storage/sfx/2493/2493-preview.mp3' },
];

export const Pomodoro: React.FC = () => {
  const { addXp, completePomodoro } = useUser();
  const { addToast } = useToast();

  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<TimerMode>('pomodoro');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [duration, setDuration] = useState(25 * 60);
  const [task, setTask] = useState('');
  const [activeSound, setActiveSound] = useState<SoundType>('none');
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isActive) {
      const newDuration = MODES[mode].minutes * 60;
      setDuration(newDuration);
      setTimeLeft(newDuration);
    }
  }, [mode, isActive]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      handleComplete();
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  // Audio Playback Logic
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
      audioRef.current.volume = 0.5; // Default volume
    }

    const audio = audioRef.current;
    const selectedSound = SOUNDS.find(s => s.id === activeSound);

    // Stop audio if 'none' is selected or audio is muted or timer is paused
    if (activeSound === 'none' || isMuted || !isActive) {
      audio.pause();
      return;
    }

    // If we have a sound and timer is active and not muted
    if (selectedSound && selectedSound.url) {
      // Change source only if different to avoid reloading
      if (audio.src !== selectedSound.url) {
        audio.src = selectedSound.url;
        audio.load();
      }
      
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          // Ignore AbortError (pause called while playing) and NotAllowedError (autoplay policy)
          if (error.name === 'AbortError' || error.name === 'NotAllowedError') {
             return; 
          }
          console.error("Audio playback failed:", error);
        });
      }
    }
  }, [isActive, activeSound, isMuted]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(MODES[mode].minutes * 60);
  };

  const handleComplete = () => {
    setIsActive(false);
    if (audioRef.current) audioRef.current.pause(); // Stop ambient sound immediately

    // Vibration Intense : 500ms ON, 300ms OFF, 500ms ON, 300ms OFF, 1000ms ON
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([500, 300, 500, 300, 1000]);
    }
    
    const xpGain = MODES[mode].xp;
    if (xpGain > 0) {
      addXp(xpGain, `Session ${MODES[mode].label}`);
      completePomodoro(); // Track session history
      // Note: We intentionally do NOT call updateStreak() here.
      // Pomodoros give XP/Points but shouldn't farm the daily streak day-counter.
    } else {
      addToast("Pause terminée. Au travail !", 'info');
    }

    if (mode === 'pomodoro' || mode === 'deep') {
      setMode('shortBreak');
    } else if (mode === 'shortBreak') {
      setMode('pomodoro');
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? ((duration - timeLeft) / duration) * 100 : 0;
  const currentMode = MODES[mode];

  return (
    <div className={`pb-safe animate-fade-in flex flex-col h-full transition-all duration-300 ${isFullscreen ? 'fixed inset-0 z-[60] bg-dark-950 px-6 py-8 pt-safe' : 'space-y-6'}`}>
      
      {/* Header */}
      <div className={`flex justify-between items-center ${isFullscreen ? 'absolute top-6 right-6 z-50 w-full px-6 pointer-events-none pt-safe' : ''}`}>
        <div className={isFullscreen ? 'hidden' : 'block'}>
           <h1 className="text-2xl font-display font-bold text-gold-500 tracking-tight flex items-center gap-2">
             <Target size={24} /> WAR ROOM
           </h1>
           <p className="text-xs text-gray-400 font-medium">Zone de concentration totale</p>
        </div>
        <button 
          onClick={() => setIsFullscreen(!isFullscreen)}
          className={`p-2 bg-dark-800 rounded-full text-gray-400 hover:text-white transition-colors pointer-events-auto ${isFullscreen ? 'ml-auto shadow-lg border border-white/10' : ''}`}
        >
          {isFullscreen ? <Minimize2 size={24} /> : <Maximize2 size={20} />}
        </button>
      </div>

      {/* Task Input - Different style in fullscreen */}
      <div className={`transition-all duration-300 ${isFullscreen ? 'relative z-30 mt-12 mb-4' : ''} ${isActive ? 'opacity-80' : 'opacity-100'}`}>
         {isFullscreen ? (
            <div className="flex flex-col items-center bg-dark-900/90 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/10 shadow-2xl max-w-sm mx-auto animate-slide-up">
              <span className="text-[10px] font-bold text-gold-500 uppercase tracking-widest mb-1 flex items-center gap-2">
                 <Target size={12} /> Mission Actuelle
              </span>
              <input 
                 type="text" 
                 value={task}
                 onChange={(e) => setTask(e.target.value)}
                 maxLength={50}
                 placeholder="Objectif de la session..."
                 className="w-full bg-transparent border-none p-0 text-white font-display font-bold text-xl placeholder-gray-600 focus:ring-0 focus:outline-none text-center"
                 disabled={isActive}
               />
            </div>
         ) : (
            <Card>
              <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${isActive ? 'bg-green-500/10 text-green-500' : 'bg-dark-950 text-gray-500'}`}>
                    {isActive ? <Zap size={20} className="animate-pulse" /> : <Target size={20} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">
                      Mission Actuelle
                    </label>
                    <input 
                      type="text" 
                      value={task}
                      onChange={(e) => setTask(e.target.value)}
                      maxLength={50}
                      placeholder="Sur quoi travailles-tu ?"
                      className="w-full bg-transparent border-none p-0 text-white font-bold placeholder-gray-600 focus:ring-0 focus:outline-none truncate"
                      disabled={isActive}
                    />
                  </div>
              </div>
            </Card>
         )}
      </div>

      {/* Timer Circle */}
      <div className="flex-1 flex flex-col items-center justify-center min-h-[300px] relative">
         <div className={`absolute inset-0 bg-gold-500/5 blur-[100px] rounded-full transition-opacity duration-1000 ${isActive ? 'opacity-100' : 'opacity-20'}`}></div>
         
         {/* Fix: Reduced size in fullscreen and removed scale-110 to prevent overlap */}
         <div className={`relative z-10 transition-transform duration-500`}>
            <ProgressRing 
              percentage={progress} 
              size={isFullscreen ? 300 : 280} 
              strokeWidth={isFullscreen ? 14 : 12} 
              showText={false}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
               <div className={`${isFullscreen ? 'text-8xl' : 'text-6xl'} font-display font-black tracking-tighter tabular-nums text-white transition-all`}>
                 {formatTime(timeLeft)}
               </div>
               <div className={`text-sm font-bold uppercase tracking-widest mt-2 ${currentMode.color} flex items-center gap-2`}>
                  {React.createElement(currentMode.icon, { size: 14 })}
                  {currentMode.label}
               </div>
            </div>
         </div>

         {/* Controls */}
         <div className={`flex items-center gap-6 z-10 ${isFullscreen ? 'mt-12' : 'mt-8'}`}>
            <button 
              onClick={resetTimer}
              className="p-4 rounded-full bg-dark-800 text-gray-400 hover:bg-dark-700 hover:text-white transition-all active:scale-95 border border-transparent hover:border-gray-600"
            >
               <RotateCcw size={24} />
            </button>
            <button 
              onClick={toggleTimer}
              className={`
                w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-95
                ${isActive 
                  ? 'bg-dark-800 border-2 border-gold-500 text-gold-500' 
                  : 'bg-gold-500 text-dark-950 hover:bg-gold-400'
                }
              `}
            >
               {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
            </button>
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className={`p-4 rounded-full bg-dark-800 transition-all active:scale-95 border border-transparent hover:border-gray-600 ${activeSound !== 'none' && !isMuted ? 'text-gold-500' : 'text-gray-400'}`}
            >
               {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
            </button>
         </div>
      </div>

      {/* Modes & Sounds - HIDDEN IN FULLSCREEN */}
      {!isFullscreen && (
        <>
          <div className={`grid grid-cols-3 gap-2 transition-opacity duration-300 ${isActive ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
             {(['pomodoro', 'deep', 'monk'] as TimerMode[]).map((m) => (
               <button
                 key={m}
                 onClick={() => setMode(m)}
                 className={`
                   flex flex-col items-center p-3 rounded-xl border transition-all
                   ${mode === m 
                     ? 'bg-dark-800 border-gold-500/50 shadow-[0_0_15px_rgba(255,215,0,0.1)]' 
                     : 'bg-dark-900 border-dark-800 hover:bg-dark-800'}
                 `}
               >
                 <span className={`text-sm font-bold ${mode === m ? 'text-white' : 'text-gray-500'}`}>
                   {MODES[m].minutes} min
                 </span>
                 <span className="text-[10px] text-gray-500 uppercase font-bold mt-1">
                   {m === 'deep' ? 'Deep' : m === 'monk' ? 'Monk' : 'Pomo'}
                 </span>
               </button>
             ))}
          </div>

          <div className="space-y-3">
             <h3 className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
               <Music size={12} /> Ambiances Sonores
             </h3>
             <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                <button
                   onClick={() => setActiveSound('none')}
                   className={`
                     px-4 py-2 rounded-full text-xs font-bold border whitespace-nowrap transition-all
                     ${activeSound === 'none' 
                       ? 'bg-gray-800 text-white border-gray-600' 
                       : 'bg-dark-900 text-gray-500 border-dark-800'}
                   `}
                >
                   Silencieux
                </button>
                {SOUNDS.map((sound) => {
                   const isSelected = activeSound === sound.id;
                   return (
                     <button
                       key={sound.id}
                       onClick={() => setActiveSound(sound.id as SoundType)}
                       className={`
                         px-4 py-2 rounded-full text-xs font-bold border whitespace-nowrap transition-all flex items-center gap-2
                         ${isSelected 
                           ? 'bg-gold-500/10 text-gold-500 border-gold-500' 
                           : 'bg-dark-900 text-gray-500 border-dark-800 hover:border-gray-600'}
                       `}
                     >
                       {React.createElement(sound.icon, { size: 12 })}
                       {sound.label}
                       {isSelected && !isMuted && isActive && (
                         <span className="flex gap-0.5 h-2 items-end">
                           <span className="w-0.5 bg-current animate-bounce"></span>
                           <span className="w-0.5 bg-current animate-bounce delay-100"></span>
                           <span className="w-0.5 bg-current animate-bounce delay-200"></span>
                         </span>
                       )}
                     </button>
                   );
                })}
             </div>
          </div>
        </>
      )}

    </div>
  );
};
