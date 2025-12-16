
import React, { useState, useMemo } from 'react';
import { 
  Plus, Check, Flame, Dumbbell, Book, Brain, Snowflake, PenTool, Activity, 
  Trophy, TrendingUp, Zap, Briefcase, Coffee, Music, Sun, Moon, Star, Heart,
  Droplets, Utensils, Bed, ShowerHead, Smile, Laptop, Smartphone, Gamepad, 
  Leaf, Wallet, Plane, Camera, Bike, Anchor, Eye, EyeOff, Trash2, Archive, 
  PauseCircle, PlayCircle, RefreshCw, AlertTriangle, ArrowUpDown, History, ListTodo,
  Tag
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { Habit, HabitFilter, SortOption, HabitCategory } from '../types';
import { useUser } from '../context/UserContext';

// Lazy load chart to prevent load errors
const HabitsPerformanceChart = React.lazy(() => import('../components/HabitsPerformanceChart'));

const ICON_MAP: Record<string, React.ElementType> = {
  work: Briefcase, laptop: Laptop, phone: Smartphone,
  pen: PenTool, book: Book, brain: Brain,
  run: Activity, dumbbell: Dumbbell, bike: Bike,
  snowflake: Snowflake, water: Droplets, food: Utensils,
  sleep: Bed, shower: ShowerHead, meditate: Anchor,
  coffee: Coffee, music: Music, sun: Sun,
  moon: Moon, star: Star, heart: Heart,
  game: Gamepad, leaf: Leaf, wallet: Wallet,
  travel: Plane, photo: Camera, trophy: Trophy,
  zap: Zap, fire: Flame
};

const CATEGORIES: { id: HabitCategory, label: string, color: string }[] = [
  { id: 'physique', label: 'Physique', color: 'bg-red-500' },
  { id: 'mental', label: 'Mental', color: 'bg-blue-500' },
  { id: 'focus', label: 'Focus', color: 'bg-yellow-500' },
  { id: 'sommeil', label: 'Sommeil', color: 'bg-purple-500' },
  { id: 'discipline', label: 'Discipline', color: 'bg-gray-500' },
  { id: 'social', label: 'Social', color: 'bg-green-500' },
  { id: 'general', label: 'Général', color: 'bg-white' },
];

const getIcon = (name: string | undefined, className: string = "") => {
  const key = name && ICON_MAP[name] ? name : 'run';
  const IconComponent = ICON_MAP[key];
  return <IconComponent className={className} size={20} />;
};

export const Habits: React.FC = () => {
  const { habits, toggleHabit, addHabit, updateHabit, deleteHabit, setHabitStatus, history } = useUser();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [habitToDelete, setHabitToDelete] = useState<string | null>(null);
  const [showChart, setShowChart] = useState(true);
  
  // Filter & Sort State
  const [currentFilter, setCurrentFilter] = useState<HabitFilter | 'all'>('active');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption | 'manual'>('manual');
  
  // Form State
  const [newHabitName, setNewHabitName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('run');
  const [habitDuration, setHabitDuration] = useState('');
  const [habitTime, setHabitTime] = useState('');
  const [habitCategory, setHabitCategory] = useState<HabitCategory>('general');

  const resetForm = () => {
    setNewHabitName('');
    setSelectedIcon('run');
    setHabitDuration('');
    setHabitTime('');
    setHabitCategory('general');
    setEditingId(null);
  };

  const openNewModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (habit: Habit) => {
    setEditingId(habit.id);
    setNewHabitName(habit.title);
    setSelectedIcon(habit.icon || 'run');
    setHabitDuration(habit.duration || '');
    setHabitTime(habit.time || '');
    setHabitCategory(habit.category || 'general');
    setIsModalOpen(true);
  };

  const handleSaveHabit = () => {
    if (!newHabitName) return;

    if (editingId) {
      const updatedHabit = habits.find(h => h.id === editingId);
      if (updatedHabit) {
        updateHabit({
          ...updatedHabit,
          title: newHabitName,
          icon: selectedIcon,
          duration: habitDuration || updatedHabit.duration,
          time: habitTime || updatedHabit.time,
          category: habitCategory
        });
      }
    } else {
      const newHabit: Habit = {
        id: Date.now().toString(),
        title: newHabitName,
        duration: habitDuration || '30min',
        time: habitTime,
        completed: false,
        status: 'active',
        icon: selectedIcon,
        category: habitCategory,
        streak: 0,
        bestStreak: 0,
        completionRate: 0,
        history: [],
        favorite: false
      };
      addHabit(newHabit);
    }
    
    setIsModalOpen(false);
    resetForm();
  };

  // ... (Keep existing delete/archive/pause/reset handlers exactly as they were)
  const initiateDelete = () => {
    if (editingId) {
      setHabitToDelete(editingId);
      setIsDeleteModalOpen(true);
      setIsModalOpen(false); 
    }
  };

  const confirmDelete = () => {
    if (habitToDelete) {
      deleteHabit(habitToDelete);
      setHabitToDelete(null);
      setIsDeleteModalOpen(false);
      resetForm(); 
    }
  };

  const cancelDelete = () => {
    setIsDeleteModalOpen(false);
    setHabitToDelete(null);
    if (editingId) setIsModalOpen(true); 
  };

  const handleArchive = () => {
    if (editingId) {
      const habit = habits.find(h => h.id === editingId);
      if (habit?.status === 'archived') {
        setHabitStatus(editingId, 'active');
        setIsModalOpen(false);
      } else {
        setIsArchiveModalOpen(true);
        setIsModalOpen(false);
      }
    }
  }

  const confirmArchive = () => {
    if (editingId) {
      setHabitStatus(editingId, 'archived');
      setIsArchiveModalOpen(false);
      resetForm();
    }
  };

  const cancelArchive = () => {
    setIsArchiveModalOpen(false);
    if (editingId) setIsModalOpen(true);
  };

  const handlePause = () => {
    if (editingId) {
      const habit = habits.find(h => h.id === editingId);
      const newStatus = habit?.status === 'paused' ? 'active' : 'paused';
      setHabitStatus(editingId, newStatus);
      setIsModalOpen(false);
    }
  }
  
  const initiateResetStreak = () => {
    if (editingId) {
       setIsResetModalOpen(true);
       setIsModalOpen(false);
    }
  };

  const confirmResetStreak = () => {
    if (editingId) {
       const habit = habits.find(h => h.id === editingId);
       if(habit) {
          updateHabit({...habit, streak: 0, completionRate: 0});
       }
       setIsResetModalOpen(false);
       resetForm();
    }
  };

  const cancelResetStreak = () => {
    setIsResetModalOpen(false);
    if (editingId) setIsModalOpen(true);
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const h = habits.find(h => h.id === id);
    if (h) updateHabit({ ...h, favorite: !h.favorite });
  };

  // Filter & Sort Logic
  const processedHabits = useMemo(() => {
    let result = habits.filter(h => {
      if (showFavoritesOnly && !h.favorite) return false;
      if (currentFilter === 'all') return true;
      return h.status === currentFilter;
    });

    return result.sort((a, b) => {
      switch (sortBy) {
        case 'name': return a.title.localeCompare(b.title);
        case 'streak': return (b.streak || 0) - (a.streak || 0);
        case 'success': return (b.completionRate || 0) - (a.completionRate || 0);
        default: return parseInt(b.id) - parseInt(a.id); 
      }
    });
  }, [habits, currentFilter, showFavoritesOnly, sortBy]);

  // Chart Data
  const chartData = useMemo(() => {
    const data = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const log = history[dateStr];
      data.push({
        date: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
        score: log ? log.score : 0,
        habits: log ? log.habitsCompleted : 0
      });
    }
    return data;
  }, [history]);

  return (
    <div className="pb-24 animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-2xl font-display font-bold text-gold-500 tracking-tight flex items-center gap-2">
          <ListTodo size={28} /> HABITUDES
        </h1>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
            className={`
              w-9 h-9 rounded-lg flex items-center justify-center border transition-all active:scale-95
              ${showFavoritesOnly 
                ? 'bg-gold-500 text-dark-950 border-gold-500 shadow-lg shadow-gold-500/20' 
                : 'bg-dark-800 text-gray-500 border-dark-700 hover:text-gold-500'}
            `}
          >
            <Star size={18} fill={showFavoritesOnly ? "currentColor" : "none"} />
          </button>
          <button 
            onClick={openNewModal}
            className="bg-gradient-to-r from-gold-400 to-gold-600 text-dark-950 px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 shadow-lg shadow-gold-500/20 active:scale-95 transition-transform"
          >
            <Plus size={16} strokeWidth={3} /> AJOUTER
          </button>
        </div>
      </div>

      {/* Filters & Sort */}
      <div className="space-y-3">
        <div className="flex p-1 bg-dark-800 rounded-xl overflow-x-auto no-scrollbar gap-1">
          {[
            { id: 'active', label: 'Actifs' },
            { id: 'paused', label: 'Pause' },
            { id: 'archived', label: 'Archivés' },
            { id: 'all', label: 'Tous' }
          ].map((filter) => (
            <button
              key={filter.id}
              onClick={() => setCurrentFilter(filter.id as any)}
              className={`
                flex-1 py-2 px-3 rounded-lg text-[10px] uppercase font-bold whitespace-nowrap transition-all duration-200
                ${currentFilter === filter.id 
                  ? 'bg-gold-500 text-dark-950 shadow-md' 
                  : 'text-gray-500 hover:text-gray-300 hover:bg-dark-700'
                }
              `}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="flex justify-end px-1">
           <div className="relative flex items-center gap-2 bg-dark-800 rounded-lg px-3 py-1.5 border border-dark-700">
             <ArrowUpDown size={12} className="text-gray-500" />
             <select
               value={sortBy}
               onChange={(e) => setSortBy(e.target.value as any)}
               className="bg-transparent text-[10px] font-bold text-gray-400 uppercase focus:outline-none appearance-none cursor-pointer"
             >
               <option value="manual" className="bg-dark-900">Tri: Récents</option>
               <option value="name" className="bg-dark-900">Tri: Nom</option>
               <option value="streak" className="bg-dark-900">Tri: Flamme</option>
               <option value="success" className="bg-dark-900">Tri: Succès</option>
             </select>
           </div>
        </div>
      </div>

      {/* Habits List */}
      <div className="space-y-4">
        {processedHabits.length === 0 ? (
          <div className="text-center py-10 text-gray-500 text-sm bg-dark-800 rounded-xl border border-dark-700">
            {showFavoritesOnly ? "Aucune habitude favorite trouvée." : "Aucune habitude dans cette catégorie."}
          </div>
        ) : (
          processedHabits.map(habit => (
          <div 
            key={habit.id} 
            onClick={() => openEditModal(habit)}
            className={`
              bg-dark-800 rounded-xl p-4 border transition-all relative overflow-hidden cursor-pointer active:bg-dark-700/50
              ${(habit.status === 'paused' || habit.status === 'archived') ? 'border-dashed border-gray-600 opacity-75' : 'border-dark-700/50 hover:border-gold-500/20'}
              ${habit.status === 'archived' ? 'grayscale' : ''}
            `}
          >
            {(habit.status === 'paused' || habit.status === 'archived') && (
              <div className="absolute top-0 right-0 bg-gray-700 text-white text-[9px] px-2 py-0.5 rounded-bl-lg font-bold uppercase z-10">
                {habit.status === 'paused' ? 'En Pause' : 'Archivé'}
              </div>
            )}
            
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-500/10 shrink-0 ${habit.status !== 'active' ? 'grayscale' : ''}`}>
                  {getIcon(habit.icon, "text-dark-950")}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1 min-w-0">
                      <h3 className={`font-bold text-base transition-colors duration-500 truncate ${habit.completed ? 'text-gray-500' : 'text-white'}`}>
                        {habit.title}
                      </h3>
                      <span 
                        className={`absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-gray-500 transition-all duration-500 ease-out ${habit.completed ? 'w-full' : 'w-0'}`}
                      />
                    </div>
                    <div className="flex gap-0.5 shrink-0">
                      <button 
                        onClick={(e) => toggleFavorite(habit.id, e)}
                        className={`p-1 transition-transform hover:scale-110 ${habit.favorite ? 'text-gold-500' : 'text-dark-600 hover:text-gold-500/50'}`}
                      >
                         <Star size={12} fill={habit.favorite ? "currentColor" : "none"} />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400 font-mono mt-0.5">
                    {/* Category Label */}
                    <span className="flex items-center gap-1 bg-dark-900 px-1.5 py-0.5 rounded text-[9px] uppercase font-bold text-gray-500 border border-dark-700">
                        <Tag size={8} /> {habit.category || 'Général'}
                    </span>
                    <span>{habit.duration}</span>
                    {habit.time && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                        <span>{habit.time}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              
              {habit.status === 'active' && (
                <div className="flex items-center gap-3 ml-2">
                   <div className="flex flex-col items-end">
                      <span className="text-[10px] text-gray-500 uppercase">Streak</span>
                      <span className="text-xs font-bold text-orange-400 flex items-center gap-1">
                        <Flame size={10} fill="currentColor" /> {habit.streak}
                      </span>
                   </div>
                   <button 
                    onClick={(e) => { e.stopPropagation(); toggleHabit(habit.id); }}
                    className={`
                      w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300 relative overflow-hidden shrink-0
                      ${habit.completed 
                        ? 'bg-gold-500 border-gold-500 shadow-[0_0_15px_rgba(255,215,0,0.6)] scale-110' 
                        : 'border-dark-600 bg-transparent hover:border-gold-500/50'
                      }
                    `}
                  >
                    {habit.completed && <Check size={16} className="text-dark-950 stroke-[4] animate-fade-in" />}
                  </button>
                </div>
              )}
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] uppercase font-bold text-gray-500">
                <span>Succès</span>
                <span>{habit.completionRate || 0}%</span>
              </div>
              <div className="h-1.5 w-full bg-dark-950 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${habit.status === 'active' ? 'bg-gold-500' : 'bg-gray-600'}`}
                  style={{ width: `${habit.completionRate || 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        )))}
      </div>

      {/* Performance Chart */}
      <div className="space-y-2 pt-4 border-t border-dark-800">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1 flex items-center gap-2">
            <TrendingUp size={14} /> Performance (7 Jours)
          </h3>
          <button 
            onClick={() => setShowChart(!showChart)}
            className="text-[10px] uppercase font-bold text-gray-500 hover:text-gold-500 transition-colors flex items-center gap-1 bg-dark-800 border border-dark-700 px-2 py-1 rounded"
          >
            {showChart ? <EyeOff size={12} /> : <Eye size={12} />}
          </button>
        </div>
        
        {showChart && chartData.length > 0 && (
          <React.Suspense fallback={<div className="h-48 w-full bg-dark-800 rounded-xl animate-pulse flex items-center justify-center"><Skeleton className="w-full h-full" /></div>}>
             <HabitsPerformanceChart data={chartData} />
          </React.Suspense>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={editingId ? "Détails Habitude" : "Nouvelle Habitude"}
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between">
               <label className="text-xs uppercase font-bold text-gray-500">Nom</label>
               <span className="text-[10px] text-gray-600">{newHabitName.length}/40</span>
            </div>
            <input 
              type="text" 
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              maxLength={40}
              placeholder="Ex: Lecture, Sport..." 
              className="w-full bg-dark-950 border border-dark-700 rounded-lg p-3 text-white focus:border-gold-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Category Selector (NEW) */}
          <div className="space-y-2">
             <label className="text-xs uppercase font-bold text-gray-500">Catégorie (Pour Analytics)</label>
             <div className="flex flex-wrap gap-2">
               {CATEGORIES.map(cat => (
                 <button 
                   key={cat.id}
                   onClick={() => setHabitCategory(cat.id)}
                   className={`
                     px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase border transition-all
                     ${habitCategory === cat.id 
                       ? 'bg-gold-500 text-dark-950 border-gold-500' 
                       : 'bg-dark-950 text-gray-500 border-dark-700 hover:border-gray-500'}
                   `}
                 >
                   {cat.label}
                 </button>
               ))}
             </div>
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
                       aspect-square rounded-full flex items-center justify-center transition-all shrink-0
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
               <label className="text-xs uppercase font-bold text-gray-500">Durée</label>
               <input type="text" maxLength={10} value={habitDuration} onChange={(e) => setHabitDuration(e.target.value)} placeholder="30 min" className="w-full bg-dark-950 border border-dark-700 rounded-lg p-3 text-white text-sm focus:border-gold-500 focus:outline-none" />
            </div>
            <div className="space-y-2">
               <div className="flex justify-between items-center">
                  <label className="text-xs uppercase font-bold text-gray-500">Heure prévue <span className="normal-case font-normal text-gray-600 text-[9px]">(Opt)</span></label>
                  {habitTime && <button onClick={() => setHabitTime('')} className="text-[9px] text-red-400 hover:text-white transition-colors">Effacer</button>}
               </div>
               <input 
                 type="time" 
                 value={habitTime} 
                 onChange={(e) => setHabitTime(e.target.value)} 
                 className="w-full bg-dark-950 border border-dark-700 rounded-lg p-3 text-white text-sm focus:border-gold-500 focus:outline-none" 
               />
            </div>
          </div>

          {/* Action Buttons */}
          {editingId && (
            <div className="grid grid-cols-4 gap-2 pt-2">
               {(() => {
                 const habit = habits.find(h => h.id === editingId);
                 if (!habit) return null;
                 const isPaused = habit.status === 'paused';
                 const isArchived = habit.status === 'archived';

                 return (
                   <>
                     <button 
                       onClick={handlePause} 
                       className={`flex flex-col items-center justify-center p-2 rounded-lg border text-[10px] font-bold uppercase transition-colors gap-1
                         ${isPaused 
                           ? 'bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500/20' 
                           : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20 hover:bg-yellow-500/20'
                         }`}
                     >
                       {isPaused ? <PlayCircle size={14} /> : <PauseCircle size={14} />}
                       {isPaused ? 'Reprendre' : 'Pause'}
                     </button>

                     <button 
                       onClick={handleArchive} 
                       className={`flex flex-col items-center justify-center p-2 rounded-lg border text-[10px] font-bold uppercase transition-colors gap-1
                         ${isArchived
                           ? 'bg-blue-500/10 text-blue-500 border-blue-500/20 hover:bg-blue-500/20'
                           : 'border-dark-700 bg-dark-800 text-gray-400 hover:text-white hover:bg-dark-700'
                         }`}
                     >
                       {isArchived ? <RefreshCw size={14} /> : <Archive size={14} />}
                       {isArchived ? 'Activer' : 'Archiver'}
                     </button>
                     
                     <button 
                       onClick={initiateResetStreak} 
                       className="flex flex-col items-center justify-center p-2 rounded-lg border border-dark-700 bg-dark-800 text-gray-400 hover:text-white hover:bg-dark-700 transition-colors gap-1 text-[10px] font-bold uppercase"
                       title="Réinitialiser le Streak"
                     >
                       <History size={14} />
                       Reset
                     </button>

                     <button 
                       onClick={initiateDelete} 
                       className="flex flex-col items-center justify-center p-2 rounded-lg border border-red-500/20 bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors gap-1 text-[10px] font-bold uppercase"
                     >
                       <Trash2 size={14} />
                       Suppr.
                     </button>
                   </>
                 );
               })()}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button variant="ghost" fullWidth onClick={() => setIsModalOpen(false)}>Annuler</Button>
            <Button variant="primary" fullWidth onClick={handleSaveHabit}>{editingId ? "Enregistrer" : "Créer"}</Button>
          </div>
        </div>
      </Modal>

      {/* Confirmation Modals */}
      <Modal isOpen={isArchiveModalOpen} onClose={cancelArchive} title="Archiver">
        <div className="flex flex-col items-center text-center space-y-4">
           <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center border-2 border-blue-500/50 mb-2">
              <Archive size={32} className="text-blue-500" />
           </div>
           <div className="space-y-2">
             <h3 className="text-lg font-bold text-white">Es-tu sûr de vouloir archiver cette habitude ?</h3>
             <p className="text-sm text-gray-400">Elle sera déplacée dans l'onglet "Archivés".</p>
           </div>
           <div className="flex gap-3 w-full pt-4">
              <Button variant="ghost" fullWidth onClick={cancelArchive}>Annuler</Button>
              <button onClick={confirmArchive} className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-colors shadow-lg shadow-blue-500/20">ARCHIVER</button>
           </div>
        </div>
      </Modal>

      <Modal isOpen={isResetModalOpen} onClose={cancelResetStreak} title="Réinitialiser">
        <div className="flex flex-col items-center text-center space-y-4">
           <div className="w-16 h-16 rounded-full bg-orange-500/10 flex items-center justify-center border-2 border-orange-500/50 mb-2">
              <History size={32} className="text-orange-500" />
           </div>
           <div className="space-y-2">
             <h3 className="text-lg font-bold text-white">Réinitialiser le Streak ?</h3>
             <p className="text-sm text-gray-400">Cette action remettra votre compteur de jours à zéro.</p>
           </div>
           <div className="flex gap-3 w-full pt-4">
              <Button variant="ghost" fullWidth onClick={cancelResetStreak}>Annuler</Button>
              <button onClick={confirmResetStreak} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-6 rounded-lg transition-colors shadow-lg shadow-orange-500/20">RÉINITIALISER</button>
           </div>
        </div>
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={cancelDelete} title="Confirmation">
        <div className="flex flex-col items-center text-center space-y-4">
           <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center border-2 border-red-500/50 mb-2 animate-pulse">
              <AlertTriangle size={32} className="text-red-500" />
           </div>
           <div className="space-y-2">
             <h3 className="text-lg font-bold text-white">Supprimer cette habitude ?</h3>
             <p className="text-sm text-gray-400">Action irréversible.</p>
           </div>
           <div className="flex gap-3 w-full pt-4">
              <Button variant="ghost" fullWidth onClick={cancelDelete}>Annuler</Button>
              <button onClick={confirmDelete} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-lg transition-colors shadow-lg shadow-red-500/20">SUPPRIMER</button>
           </div>
        </div>
      </Modal>

    </div>
  );
};
