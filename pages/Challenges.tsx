
import React, { useState, useMemo } from 'react';
import { 
  Flame, Calendar, Trophy, Crown, Zap, 
  Brain, Book, Snowflake, Check, Plus, Clock,
  ChevronRight, Award, Pencil, Search, Activity, Dumbbell,
  PenTool, Briefcase, Coffee, Music, Sun, Moon, Star, Heart,
  Droplets, Utensils, Bed, ShowerHead, Smile, Laptop, Smartphone, Gamepad,
  Leaf, Wallet, Plane, Camera, Bike, Anchor, Filter, PauseCircle, PlayCircle, Archive, Trash2, AlertTriangle,
  Sword, Shield, Target, Mountain, Footprints, Timer, Infinity, Lightbulb, UserX, Cigarette, Wine,
  ShoppingBag, Tv, EyeOff, Lock, RefreshCw, BarChart2, TrendingUp, PieChart, ArrowUpDown, SortAsc, SortDesc
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { ProgressRing } from '../components/ProgressRing';
import { Challenge, Badge, LeaderboardEntry, Difficulty, ChallengeStatus } from '../types';
import { useUser, XP_VALUES } from '../context/UserContext';

// Optimized Icon Map: Map keys to Components, not instances for performance
const ICON_MAP: Record<string, React.ElementType> = {
  trophy: Trophy, crown: Crown, flame: Flame, zap: Zap,
  run: Activity, dumbbell: Dumbbell, bike: Bike, water: Droplets,
  food: Utensils, book: Book, brain: Brain, pen: PenTool,
  smartphone: Smartphone, snowflake: Snowflake, coffee: Coffee,
  meditate: Anchor, sleep: Bed, sun: Sun, moon: Moon, star: Star,
  heart: Heart, game: Gamepad, leaf: Leaf, wallet: Wallet,
  travel: Plane, camera: Camera, work: Briefcase, laptop: Laptop,
  music: Music, smile: Smile, shower: ShowerHead,
  sword: Sword, shield: Shield, target: Target, mountain: Mountain,
  steps: Footprints, timer: Timer, infinity: Infinity, idea: Lightbulb,
  nouser: UserX, nosmoke: Cigarette, nodrink: Wine, noshop: ShoppingBag,
  notv: Tv, focus: EyeOff, lock: Lock
};

const getIcon = (name: string | undefined, className: string = "") => {
  const key = name && ICON_MAP[name] ? name : 'trophy';
  const IconComponent = ICON_MAP[key];
  return <IconComponent className={className} size={20} />;
};

type ChallengeFilter = 'all' | 'active' | 'completed' | 'paused' | 'archived';
type SortOption = 'recent' | 'oldest' | 'difficulty_desc' | 'difficulty_asc' | 'deadline_soon';

export const Challenges: React.FC = () => {
  const { addXp, challenges, addChallenge, updateChallenge, deleteChallenge, setChallengeStatus } = useUser();
  const [activeTab, setActiveTab] = useState<ChallengeFilter>('active');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all');
  const [sortOption, setSortOption] = useState<SortOption>('recent'); // State for sorting
  
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [showStats, setShowStats] = useState(false);
  
  // Modals state
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  const [editingChallengeId, setEditingChallengeId] = useState<string | null>(null);
  const [challengeToDelete, setChallengeToDelete] = useState<string | null>(null);
  
  // Form state
  const [newChallengeName, setNewChallengeName] = useState('');
  const [newChallengeDuration, setNewChallengeDuration] = useState('30');
  const [newChallengeDifficulty, setNewChallengeDifficulty] = useState<Difficulty>('medium');
  const [newChallengeDesc, setNewChallengeDesc] = useState('');
  const [newChallengeReminder, setNewChallengeReminder] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('trophy');

  // --- STATS CALCULATION ---
  const stats = useMemo(() => {
    const total = challenges.length;
    if (total === 0) return { successRate: 0, avgProgress: 0, topOfficial: null, topPersonal: null };

    const completed = challenges.filter(c => c.status === 'completed').length;
    const successRate = Math.round((completed / total) * 100);

    // Average progress across all active/completed/paused challenges
    const totalProgress = challenges.reduce((acc, c) => {
      const p = c.duration > 0 ? (c.progress / c.duration) : 0;
      return acc + Math.min(1, p); // Cap at 100%
    }, 0);
    const avgProgress = Math.round((totalProgress / total) * 100);

    // Find best performing challenges
    const getBest = (cat: 'official' | 'personal') => {
       const catChallenges = challenges.filter(c => c.category === cat);
       if (catChallenges.length === 0) return null;
       // Sort by completion status first, then by progress percentage
       return catChallenges.sort((a, b) => {
          if (a.status === 'completed' && b.status !== 'completed') return -1;
          if (b.status === 'completed' && a.status !== 'completed') return 1;
          const progressA = a.progress / a.duration;
          const progressB = b.progress / b.duration;
          return progressB - progressA;
       })[0];
    };

    return {
       successRate,
       avgProgress,
       topOfficial: getBest('official'),
       topPersonal: getBest('personal')
    };
  }, [challenges]);

  const getDifficultyColor = (diff: Difficulty) => {
    switch (diff) {
      case 'easy': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'medium': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      case 'hard': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'extreme': return 'text-red-500 bg-red-500/10 border-red-500/20';
      default: return 'text-gray-500';
    }
  };

  const getDifficultyRank = (diff: Difficulty): number => {
    switch (diff) {
      case 'easy': return 1;
      case 'medium': return 2;
      case 'hard': return 3;
      case 'extreme': return 4;
      default: return 0;
    }
  };

  const calculateChallengeXp = (duration: number, difficulty: Difficulty) => {
    let multiplier = XP_VALUES.CHALLENGE_MEDIUM;
    if (difficulty === 'easy') multiplier = XP_VALUES.CHALLENGE_EASY;
    if (difficulty === 'hard') multiplier = XP_VALUES.CHALLENGE_HARD;
    if (difficulty === 'extreme') multiplier = XP_VALUES.CHALLENGE_EXTREME;
    return duration * multiplier;
  };

  const resetForm = () => {
    setNewChallengeName('');
    setNewChallengeDuration('30');
    setNewChallengeDifficulty('medium');
    setNewChallengeDesc('');
    setNewChallengeReminder('');
    setSelectedIcon('trophy');
    setEditingChallengeId(null);
  };

  const handleSaveChallenge = () => {
    if (!newChallengeName) return;

    if (editingChallengeId) {
      const existing = challenges.find(c => c.id === editingChallengeId);
      if(existing) {
        updateChallenge({
          ...existing,
          title: newChallengeName,
          duration: parseInt(newChallengeDuration),
          difficulty: newChallengeDifficulty,
          description: newChallengeDesc,
          reminder: newChallengeReminder,
          icon: selectedIcon
        });
      }
    } else {
      const newChallenge: Challenge = {
        id: Date.now().toString(),
        title: newChallengeName,
        duration: parseInt(newChallengeDuration),
        description: newChallengeDesc,
        difficulty: newChallengeDifficulty,
        status: 'active',
        progress: 0,
        category: 'personal',
        reminder: newChallengeReminder,
        icon: selectedIcon
      };
      addChallenge(newChallenge);
    }
    setIsCreateModalOpen(false);
    resetForm();
  };

  const initiateDelete = (id: string) => {
    setChallengeToDelete(id);
    setIsDeleteModalOpen(true);
    // Close other modals to prevent overlap
    setIsCreateModalOpen(false);
    setIsDetailModalOpen(false);
  }

  const confirmDelete = () => {
    if (challengeToDelete) {
      deleteChallenge(challengeToDelete);
      setChallengeToDelete(null);
      setIsDeleteModalOpen(false);
      resetForm();
    }
  }

  const handleAction = (id: string, action: 'pause' | 'archive' | 'activate') => {
    let status: ChallengeStatus = 'active';
    if (action === 'pause') status = 'paused';
    if (action === 'archive') status = 'archived';
    
    setChallengeStatus(id, status);
    
    // Close modals depending on context
    if(editingChallengeId === id) setIsCreateModalOpen(false);
    if(selectedChallenge?.id === id) {
       setSelectedChallenge(prev => prev ? {...prev, status} : null);
    }
  }

  // --- SORTING & FILTERING LOGIC ---
  const filteredChallenges = useMemo(() => {
    let result = challenges.filter(c => {
      // Tab Filter
      if (activeTab === 'all') return true;
      if (activeTab === 'active' && c.status === 'active') return true;
      if (activeTab === 'completed' && c.status === 'completed') return true;
      if (activeTab === 'paused' && c.status === 'paused') return true;
      if (activeTab === 'archived' && c.status === 'archived') return true;
      return false;
    });

    // Difficulty Filter
    if (difficultyFilter !== 'all') {
      result = result.filter(c => c.difficulty === difficultyFilter);
    }

    // Sorting
    return result.sort((a, b) => {
      switch (sortOption) {
        case 'recent':
          // Assuming ID correlates to creation time or we treat order in array as creation order if ids aren't timestamps
          return parseInt(b.id) - parseInt(a.id);
        case 'oldest':
          return parseInt(a.id) - parseInt(b.id);
        case 'difficulty_desc':
          return getDifficultyRank(b.difficulty) - getDifficultyRank(a.difficulty);
        case 'difficulty_asc':
          return getDifficultyRank(a.difficulty) - getDifficultyRank(b.difficulty);
        case 'deadline_soon':
          // Urgency = Time Remaining = Duration - Progress
          const remainingA = a.duration - a.progress;
          const remainingB = b.duration - b.progress;
          return remainingA - remainingB;
        default:
          return 0;
      }
    });
  }, [challenges, activeTab, difficultyFilter, sortOption]);

  const activeChallenge = challenges.find(c => c.status === 'active' && c.category === 'official');

  return (
    <div className="pb-24 animate-fade-in space-y-6">
      
      {/* 1. Active Challenge Hero (Improved Visuals) */}
      {activeChallenge && activeTab === 'active' && !showStats && (
        <div 
          onClick={() => { setSelectedChallenge(activeChallenge); setIsDetailModalOpen(true); }}
          className="cursor-pointer group"
        >
          <Card goldBorder className="relative overflow-hidden group-hover:scale-[1.01] transition-transform p-5">
            {/* Background Icon Opacity */}
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none transform rotate-12 scale-150">
               {getIcon(activeChallenge.icon, "w-32 h-32 text-white")}
            </div>

            {/* Header: Title + XP Badge */}
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className="flex gap-4 items-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20 animate-pulse shrink-0 border border-white/10">
                  {getIcon(activeChallenge.icon, "text-dark-950 w-8 h-8")}
                </div>
                <div>
                  <h2 className="text-xl font-display font-bold text-white leading-tight">{activeChallenge.title}</h2>
                  <div className="flex items-center gap-2 mt-2">
                     <span className="text-gold-500 flex items-center gap-1.5 font-bold text-xs bg-gold-500/10 px-2 py-0.5 rounded border border-gold-500/20 shadow-[0_0_10px_rgba(255,215,0,0.1)]">
                        <Zap size={12} fill="currentColor" /> 
                        {calculateChallengeXp(activeChallenge.duration, activeChallenge.difficulty)} XP
                     </span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Big Progress Bar */}
            <div className="relative z-10 mb-6">
               <div className="flex justify-between items-end mb-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Progression</span>
                    <span className="text-2xl font-display font-black text-white drop-shadow-md">
                      {Math.round((activeChallenge.progress / activeChallenge.duration) * 100)}%
                    </span>
               </div>
               <div className="h-4 w-full bg-dark-950 rounded-full overflow-hidden border border-dark-700 shadow-inner">
                   <div 
                     className="h-full bg-gradient-to-r from-gold-400 via-orange-500 to-gold-600 shadow-[0_0_20px_rgba(255,215,0,0.4)] relative"
                     style={{ width: `${(activeChallenge.progress / (activeChallenge.duration || 1)) * 100}%` }}
                   >
                      {/* Animated Stripes Overlay */}
                      <div 
                        className="absolute inset-0 opacity-30" 
                        style={{
                          backgroundImage: 'linear-gradient(45deg,rgba(255,255,255,.25) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.25) 50%,rgba(255,255,255,.25) 75%,transparent 75%,transparent)',
                          backgroundSize: '20px 20px'
                        }}
                      ></div>
                   </div>
               </div>
            </div>

            {/* Info Grid Footer */}
            <div className="grid grid-cols-3 gap-2 relative z-10">
                <div className="bg-dark-900/60 backdrop-blur-sm rounded-lg p-2 border border-white/5 flex flex-col items-center justify-center">
                    <span className="text-[9px] text-gray-500 uppercase font-bold mb-0.5">Avancement</span>
                    <span className="text-sm font-bold text-white">
                      J {activeChallenge.progress} <span className="text-gray-600">/ {activeChallenge.duration}</span>
                    </span>
                </div>
                <div className="bg-dark-900/60 backdrop-blur-sm rounded-lg p-2 border border-white/5 flex flex-col items-center justify-center">
                    <span className="text-[9px] text-gray-500 uppercase font-bold mb-0.5">Restant</span>
                    <span className="text-sm font-bold text-orange-400">
                       {activeChallenge.duration - activeChallenge.progress} Jours
                    </span>
                </div>
                <div className="bg-dark-900/60 backdrop-blur-sm rounded-lg p-2 border border-white/5 flex flex-col items-center justify-center">
                    <span className="text-[9px] text-gray-500 uppercase font-bold mb-0.5">Niveau</span>
                    <span className={`text-sm font-bold capitalize ${getDifficultyColor(activeChallenge.difficulty).split(' ')[0]}`}>
                      {activeChallenge.difficulty}
                    </span>
                </div>
            </div>
          </Card>
        </div>
      )}

      {/* 2. STATS SECTION (TOGGLEABLE) */}
      {showStats && (
        <div className="animate-slide-up space-y-3">
           <div className="grid grid-cols-3 gap-2">
              <Card className="bg-dark-800 p-3 flex flex-col items-center justify-center text-center">
                 <span className="text-[10px] text-gray-500 uppercase font-bold flex items-center gap-1 mb-1">
                    <PieChart size={10} /> Succès Global
                 </span>
                 <span className={`text-xl font-bold font-display ${stats.successRate > 50 ? 'text-green-500' : 'text-orange-500'}`}>
                    {stats.successRate}%
                 </span>
              </Card>
              <Card className="bg-dark-800 p-3 flex flex-col items-center justify-center text-center">
                 <span className="text-[10px] text-gray-500 uppercase font-bold flex items-center gap-1 mb-1">
                    <TrendingUp size={10} /> Progression
                 </span>
                 <span className="text-xl font-bold font-display text-blue-500">
                    {stats.avgProgress}%
                 </span>
              </Card>
              <Card className="bg-dark-800 p-3 flex flex-col items-center justify-center text-center">
                 <span className="text-[10px] text-gray-500 uppercase font-bold flex items-center gap-1 mb-1">
                    <Target size={10} /> Total
                 </span>
                 <span className="text-xl font-bold font-display text-white">
                    {challenges.length}
                 </span>
              </Card>
           </div>
           
           <div className="grid grid-cols-2 gap-2">
              <div className="bg-gradient-to-br from-dark-800 to-dark-900 rounded-xl p-3 border border-dark-700 relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-2 opacity-10"><Crown size={40} /></div>
                 <h4 className="text-[10px] text-gray-500 uppercase font-bold mb-2">Top Officiel</h4>
                 {stats.topOfficial ? (
                   <div>
                      <div className="flex items-center gap-2 mb-1">
                         <div className="w-6 h-6 rounded bg-gold-500/20 flex items-center justify-center text-gold-500 shrink-0">
                            {getIcon(stats.topOfficial.icon, "w-3 h-3")}
                         </div>
                         <span className="text-xs font-bold text-white truncate max-w-[80px]">{stats.topOfficial.title}</span>
                      </div>
                      <div className="h-1 w-full bg-dark-950 rounded-full overflow-hidden">
                         <div className="h-full bg-gold-500" style={{ width: `${(stats.topOfficial.progress / stats.topOfficial.duration) * 100}%` }}></div>
                      </div>
                   </div>
                 ) : (
                   <span className="text-xs text-gray-600 italic">Aucun défi</span>
                 )}
              </div>

              <div className="bg-gradient-to-br from-dark-800 to-dark-900 rounded-xl p-3 border border-dark-700 relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-2 opacity-10"><Zap size={40} /></div>
                 <h4 className="text-[10px] text-gray-500 uppercase font-bold mb-2">Top Personnel</h4>
                 {stats.topPersonal ? (
                   <div>
                      <div className="flex items-center gap-2 mb-1">
                         <div className="w-6 h-6 rounded bg-blue-500/20 flex items-center justify-center text-blue-500 shrink-0">
                            {getIcon(stats.topPersonal.icon, "w-3 h-3")}
                         </div>
                         <span className="text-xs font-bold text-white truncate max-w-[80px]">{stats.topPersonal.title}</span>
                      </div>
                      <div className="h-1 w-full bg-dark-950 rounded-full overflow-hidden">
                         <div className="h-full bg-blue-500" style={{ width: `${(stats.topPersonal.progress / stats.topPersonal.duration) * 100}%` }}></div>
                      </div>
                   </div>
                 ) : (
                   <span className="text-xs text-gray-600 italic">Aucun défi</span>
                 )}
              </div>
           </div>
        </div>
      )}

      {/* 3. Header & Actions */}
      <div className="flex justify-between items-center">
         <div className="flex items-center gap-3">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <Trophy size={14} /> Liste des Défis
            </h3>
            {/* STATS TOGGLE BUTTON */}
            <button 
               onClick={() => setShowStats(!showStats)}
               className={`
                 text-[10px] font-bold uppercase px-2 py-1 rounded border transition-colors flex items-center gap-1
                 ${showStats 
                   ? 'bg-gold-500 text-dark-950 border-gold-500' 
                   : 'bg-dark-800 text-gray-500 border-dark-700 hover:text-white'}
               `}
            >
               <BarChart2 size={10} /> Stats
            </button>
         </div>
         <button 
           onClick={() => { resetForm(); setIsCreateModalOpen(true); }}
           className="text-[10px] bg-dark-800 hover:bg-dark-700 border border-dark-700 px-3 py-1.5 rounded-lg text-gold-500 font-bold flex items-center gap-1 transition-colors"
         >
           <Plus size={12} strokeWidth={3} /> CRÉER DÉFI
         </button>
      </div>

      {/* 4. Tabs & Filters */}
      <div className="space-y-3">
        {/* Status Tabs */}
        <div className="flex p-1 bg-dark-800 rounded-xl overflow-x-auto no-scrollbar gap-1">
          {[
            { id: 'all', label: 'Tous' },
            { id: 'active', label: 'Actifs' },
            { id: 'paused', label: 'En Pause' },
            { id: 'completed', label: 'Terminés' },
            { id: 'archived', label: 'Archivés' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`
                flex-1 py-2 px-3 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all duration-200 uppercase
                ${activeTab === tab.id 
                  ? 'bg-gold-500 text-dark-950 shadow-md' 
                  : 'text-gray-500 hover:text-gray-300 hover:bg-dark-700'
                }
              `}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Sorting Toolbar */}
        <div className="flex justify-end gap-2 items-center px-1">
           <span className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
              <ArrowUpDown size={10} /> Trier :
           </span>
           <div className="relative">
              <select 
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as SortOption)}
                className="bg-dark-800 border border-dark-700 text-white text-[10px] font-bold uppercase py-1.5 pl-3 pr-8 rounded-lg appearance-none focus:border-gold-500 focus:outline-none cursor-pointer"
              >
                 <option value="recent">Plus Récent</option>
                 <option value="oldest">Plus Ancien</option>
                 <option value="difficulty_desc">Plus Difficile</option>
                 <option value="difficulty_asc">Plus Facile</option>
                 <option value="deadline_soon">Urgence (Délai)</option>
              </select>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                 <ArrowUpDown size={10} />
              </div>
           </div>
        </div>
      </div>

      {/* 5. Challenges List */}
      <div className="space-y-3">
        {filteredChallenges.length === 0 ? (
          <div className="text-center py-10 bg-dark-800 rounded-xl border border-dark-700 text-gray-500 text-xs italic">
            Aucun défi trouvé avec ces filtres.
          </div>
        ) : (
          filteredChallenges.map(challenge => (
            <div 
              key={challenge.id} 
              onClick={() => { setSelectedChallenge(challenge); setIsDetailModalOpen(true); }}
              className="bg-dark-800 rounded-xl p-4 border border-dark-700 hover:border-gold-500/30 transition-all group relative overflow-hidden cursor-pointer active:scale-[0.99]"
            >
              {challenge.status === 'paused' && (
                 <div className="absolute top-0 right-0 bg-gray-700 text-white text-[9px] px-2 py-0.5 rounded-bl-lg font-bold uppercase z-10">
                   En Pause
                 </div>
              )}
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-full bg-dark-900 border border-dark-700 flex items-center justify-center relative shrink-0 ${challenge.status === 'archived' ? 'grayscale opacity-50' : ''}`}>
                   {getIcon(challenge.icon, "text-gray-400")}
                   {challenge.status === 'completed' && (
                     <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-0.5 border-2 border-dark-800">
                       <Check size={10} className="text-dark-950 stroke-[4]" />
                     </div>
                   )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                     <div className="flex items-center gap-2 min-w-0 flex-1">
                       <h4 className={`font-bold truncate ${challenge.status === 'archived' ? 'text-gray-500 line-through' : 'text-white'}`}>
                         {challenge.title}
                       </h4>
                       {/* Edit button directly in list for quick access */}
                       <button onClick={(e) => { e.stopPropagation(); setEditingChallengeId(challenge.id); setNewChallengeName(challenge.title); setSelectedIcon(challenge.icon || 'trophy'); setIsCreateModalOpen(true); }} className="text-gray-600 hover:text-white shrink-0 p-1">
                           <Pencil size={12} />
                       </button>
                     </div>
                     <span className={`shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase border ${getDifficultyColor(challenge.difficulty)}`}>
                       {challenge.difficulty}
                     </span>
                  </div>
                  <p className="text-xs text-gray-500 truncate mt-0.5">{challenge.description}</p>
                  <div className="flex items-center gap-3 mt-2">
                     <span className="text-[10px] text-gray-400 flex items-center gap-1 bg-dark-950 px-2 py-1 rounded">
                       <Clock size={10} /> {challenge.duration} Jours
                     </span>
                     {sortOption === 'deadline_soon' && challenge.status === 'active' && (
                        <span className="text-[9px] font-bold text-orange-400 flex items-center gap-1 animate-pulse">
                           <AlertTriangle size={10} /> Reste {Math.max(0, challenge.duration - challenge.progress)}j
                        </span>
                     )}
                  </div>
                </div>
                <div className="shrink-0">
                  {challenge.status === 'active' ? (
                     <div className="w-10 h-10 relative flex items-center justify-center">
                        <ProgressRing 
                          percentage={(challenge.progress / (challenge.duration || 1)) * 100} 
                          size={40} 
                          strokeWidth={4} 
                        />
                     </div>
                  ) : (
                     <div
                       className="bg-dark-950 group-hover:bg-gold-500 group-hover:text-dark-950 text-white p-2 rounded-lg transition-colors border border-dark-700"
                     >
                       <ChevronRight size={18} />
                     </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Details Modal */}
      <Modal 
        isOpen={isDetailModalOpen} 
        onClose={() => setIsDetailModalOpen(false)}
        title="Détails du Défi"
      >
        {selectedChallenge && (
          <div className="space-y-6 text-center">
             <div className="w-20 h-20 mx-auto rounded-full bg-dark-800 border-2 border-gold-500 flex items-center justify-center shrink-0">
                {getIcon(selectedChallenge.icon, "text-gold-500 w-10 h-10")}
             </div>
             
             <div>
               <h3 className="text-xl font-bold text-white mb-2">{selectedChallenge.title}</h3>
               <p className="text-sm text-gray-400">{selectedChallenge.description}</p>
             </div>

             <div className="grid grid-cols-3 gap-3">
                <div className="bg-dark-950 p-3 rounded-lg border border-dark-800">
                   <div className="text-[10px] text-gray-500 uppercase font-bold">Durée</div>
                   <div className="text-lg font-bold text-white">{selectedChallenge.duration}j</div>
                </div>
                <div className="bg-dark-950 p-3 rounded-lg border border-dark-800">
                   <div className="text-[10px] text-gray-500 uppercase font-bold">Niveau</div>
                   <div className={`text-lg font-bold capitalize ${getDifficultyColor(selectedChallenge.difficulty).split(' ')[0]}`}>
                     {selectedChallenge.difficulty}
                   </div>
                </div>
                <div className="bg-dark-950 p-3 rounded-lg border border-dark-800">
                   <div className="text-[10px] text-gray-500 uppercase font-bold">Gain Potentiel</div>
                   <div className="text-lg font-bold text-gold-500 flex items-center justify-center gap-1">
                     <Zap size={14} /> {calculateChallengeXp(selectedChallenge.duration, selectedChallenge.difficulty)}
                   </div>
                </div>
             </div>

             {/* Progress if active */}
             {selectedChallenge.status === 'active' && (
               <div className="bg-dark-950 p-4 rounded-lg border border-dark-800">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-xs font-bold text-gray-400 uppercase">Progression</span>
                    <span className="text-gold-500 font-bold">{Math.round((selectedChallenge.progress / selectedChallenge.duration) * 100)}%</span>
                  </div>
                  <div className="h-2 w-full bg-dark-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-gold-400 to-gold-600"
                      style={{ width: `${(selectedChallenge.progress / selectedChallenge.duration) * 100}%` }}
                    ></div>
                  </div>
                  <div className="mt-2 text-[10px] text-gray-500">
                    Jour {selectedChallenge.progress} sur {selectedChallenge.duration}
                  </div>
               </div>
             )}

             {/* Actions */}
             <div className="grid grid-cols-3 gap-2">
                {selectedChallenge.status === 'paused' ? (
                   <button onClick={() => handleAction(selectedChallenge.id, 'activate')} className="col-span-3 bg-green-500/10 text-green-500 border border-green-500/20 p-2 rounded-lg font-bold text-xs uppercase hover:bg-green-500/20 transition-colors flex flex-col items-center justify-center gap-1">
                      <PlayCircle size={18} />
                      Reprendre
                   </button>
                ) : selectedChallenge.status === 'active' ? (
                   <button onClick={() => handleAction(selectedChallenge.id, 'pause')} className="bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 p-2 rounded-lg font-bold text-xs uppercase hover:bg-yellow-500/20 transition-colors flex flex-col items-center justify-center gap-1">
                      <PauseCircle size={18} />
                      Pause
                   </button>
                ) : null}

                <button 
                  onClick={() => handleAction(selectedChallenge.id, selectedChallenge.status === 'archived' ? 'activate' : 'archive')} 
                  className={`p-2 rounded-lg font-bold text-xs uppercase transition-colors flex flex-col items-center justify-center gap-1
                     ${selectedChallenge.status === 'archived' 
                       ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20 hover:bg-blue-500/20' 
                       : 'bg-dark-800 text-gray-400 border border-dark-700 hover:bg-dark-700'
                     }`}
                >
                   {selectedChallenge.status === 'archived' ? <RefreshCw size={18} /> : <Archive size={18} />}
                   {selectedChallenge.status === 'archived' ? 'Désarchiver' : 'Archiver'}
                </button>
                
                <button onClick={() => initiateDelete(selectedChallenge.id)} className="bg-red-500/10 text-red-500 border border-red-500/20 p-2 rounded-lg font-bold text-xs uppercase hover:bg-red-500/20 transition-colors flex flex-col items-center justify-center gap-1">
                   <Trash2 size={18} />
                   Supprimer
                </button>
             </div>

             <Button variant="ghost" fullWidth onClick={() => setIsDetailModalOpen(false)}>Fermer</Button>
          </div>
        )}
      </Modal>

      {/* Create/Edit Challenge Modal */}
      <Modal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)}
        title={editingChallengeId ? "Modifier Défi" : "Créer un Défi"}
      >
         <div className="space-y-4">
           <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-xs uppercase font-bold text-gray-500">Nom du défi</label>
                <span className="text-[10px] text-gray-600">{newChallengeName.length}/40</span>
              </div>
              <input 
                value={newChallengeName}
                onChange={(e) => setNewChallengeName(e.target.value)}
                maxLength={40}
                className="w-full bg-dark-950 border border-dark-700 rounded-lg p-3 text-white focus:border-gold-500 focus:outline-none"
                placeholder="Ex: 100 Pompes par jour"
              />
           </div>
           
           <div className="space-y-2">
             <div className="flex justify-between items-center">
               <label className="text-xs uppercase font-bold text-gray-500">Icône</label>
             </div>
             
             <div className="grid grid-cols-6 gap-2 max-h-32 overflow-y-auto pr-1 no-scrollbar bg-dark-950/50 p-2 rounded-lg border border-dark-800">
               {Object.keys(ICON_MAP).map(key => {
                 const IconComponent = ICON_MAP[key];
                 return (
                   <button 
                     key={key}
                     onClick={() => setSelectedIcon(key)}
                     className={`
                       aspect-square rounded-full flex items-center justify-center transition-all
                       ${selectedIcon === key ? 'bg-gold-500 text-dark-950 scale-105' : 'bg-dark-800 text-gray-500'}
                     `}
                   >
                     <IconComponent size={20} className={selectedIcon === key ? 'text-dark-950' : 'currentColor'} />
                   </button>
                 );
               })}
             </div>
           </div>

           <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
                <label className="text-xs uppercase font-bold text-gray-500">Durée (Jours)</label>
                <select 
                  value={newChallengeDuration}
                  onChange={(e) => setNewChallengeDuration(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-lg p-3 text-white focus:border-gold-500 focus:outline-none"
                >
                  <option value="7">7 Jours</option>
                  <option value="14">14 Jours</option>
                  <option value="21">21 Jours</option>
                  <option value="30">30 Jours</option>
                </select>
             </div>
             <div className="space-y-2">
                <label className="text-xs uppercase font-bold text-gray-500">Difficulté</label>
                <select 
                  value={newChallengeDifficulty}
                  onChange={(e) => setNewChallengeDifficulty(e.target.value as Difficulty)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-lg p-3 text-white focus:border-gold-500 focus:outline-none"
                >
                  <option value="easy">Facile</option>
                  <option value="medium">Moyen</option>
                  <option value="hard">Difficile</option>
                  <option value="extreme">Extrême</option>
                </select>
             </div>
           </div>
           
           <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-xs uppercase font-bold text-gray-500">Description</label>
                <span className="text-[10px] text-gray-600">{newChallengeDesc.length}/120</span>
              </div>
              <textarea 
                value={newChallengeDesc}
                onChange={(e) => setNewChallengeDesc(e.target.value)}
                maxLength={120}
                rows={3}
                className="w-full bg-dark-950 border border-dark-700 rounded-lg p-3 text-white focus:border-gold-500 focus:outline-none"
                placeholder="Détails du défi..."
              />
           </div>

           {/* Edit Actions */}
           {editingChallengeId && (
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-dark-800">
                 <button onClick={() => {
                    const c = challenges.find(ch => ch.id === editingChallengeId);
                    handleAction(editingChallengeId, c?.status === 'paused' ? 'activate' : 'pause');
                 }} className="bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 p-2 rounded-lg font-bold text-[10px] uppercase hover:bg-yellow-500/20 transition-colors flex flex-col items-center gap-1">
                    <PauseCircle size={14}/> Pause
                 </button>
                 <button onClick={() => handleAction(editingChallengeId, 'archive')} className="bg-dark-800 text-gray-400 border border-dark-700 p-2 rounded-lg font-bold text-[10px] uppercase hover:bg-dark-700 transition-colors flex flex-col items-center gap-1">
                    <Archive size={14}/> Archiver
                 </button>
                 <button onClick={() => initiateDelete(editingChallengeId!)} className="bg-red-500/10 text-red-500 border border-red-500/20 p-2 rounded-lg font-bold text-[10px] uppercase hover:bg-red-500/20 transition-colors flex flex-col items-center gap-1">
                    <Trash2 size={14}/> Supprimer
                 </button>
              </div>
           )}

           <div className="flex gap-3 pt-2">
              <Button variant="ghost" fullWidth onClick={() => setIsCreateModalOpen(false)}>Annuler</Button>
              <Button fullWidth onClick={handleSaveChallenge}>
                {editingChallengeId ? 'Enregistrer' : 'Créer'}
              </Button>
           </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal 
        isOpen={isDeleteModalOpen} 
        onClose={() => { setIsDeleteModalOpen(false); setChallengeToDelete(null); }} 
        title="Confirmation"
      >
        <div className="flex flex-col items-center text-center space-y-4">
           <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center border-2 border-red-500/50 mb-2 animate-pulse">
              <AlertTriangle size={32} className="text-red-500" />
           </div>
           
           <div className="space-y-2">
             <h3 className="text-lg font-bold text-white">Supprimer ce défi ?</h3>
             <p className="text-sm text-gray-400">
               Attention : Cette action effacera toute votre progression sur ce défi.
             </p>
           </div>

           <div className="flex gap-3 w-full pt-4">
              <Button variant="ghost" fullWidth onClick={() => { setIsDeleteModalOpen(false); setChallengeToDelete(null); }}>Annuler</Button>
              <button 
                onClick={confirmDelete}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-lg transition-colors shadow-lg shadow-red-500/20"
              >
                SUPPRIMER
              </button>
           </div>
        </div>
      </Modal>

    </div>
  );
};
