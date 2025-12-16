
import React, { useState } from 'react';
import { Lock, Smile, Frown, Save, Calendar, ChevronRight, TrendingUp, Zap, Check, AlertCircle, Book } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { JournalEntry } from '../types';
import { useUser, XP_VALUES } from '../context/UserContext';
import { useToast } from '../context/ToastContext';

export const Journal: React.FC = () => {
  const { addXp, journalEntries, addJournalEntry, habits } = useUser();
  const { addToast } = useToast();
  
  // Local Form State
  const [mood, setMood] = useState(5);
  const [gratitude1, setGratitude1] = useState('');
  const [gratitude2, setGratitude2] = useState('');
  const [gratitude3, setGratitude3] = useState('');
  const [reflection, setReflection] = useState('');
  
  // Use global habits for the daily checklist
  const [selectedHabitIds, setSelectedHabitIds] = useState<string[]>([]);
  
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  const toggleDailyHabitCheck = (id: string) => {
    setSelectedHabitIds(prev => prev.includes(id) ? prev.filter(hid => hid !== id) : [...prev, id]);
  };

  const getMoodColor = (val: number) => {
    if (val < 4) return 'text-orange-500';
    if (val < 7) return 'text-gold-500';
    return 'text-green-500';
  };

  const getMoodGradient = (val: number) => {
     if (val < 4) return 'from-red-500 to-orange-500';
     if (val < 7) return 'from-yellow-500 to-gold-500';
     return 'from-green-400 to-emerald-600';
  };

  const handleSave = () => {
    if (!gratitude1 || !gratitude2 || !gratitude3) {
      alert("Remplissez les 3 gratitudes pour valider.");
      return;
    }
    if (reflection.length < 50) {
      alert("La réflexion doit faire au moins 50 caractères. Creusez plus profond.");
      return;
    }

    // Capture habit state at this moment
    const habitSnapshot = habits.map(h => ({
      name: h.title,
      completed: selectedHabitIds.includes(h.id) || h.completed // Check manual selection or actual completion
    }));

    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      date: new Date(),
      mood,
      gratitude: [gratitude1, gratitude2, gratitude3],
      reflection,
      habits: habitSnapshot
    };

    addJournalEntry(newEntry);
    addToast(`Entrée enregistrée ! +${XP_VALUES.JOURNAL} XP`, 'success');
    
    // Reset Form
    setReflection('');
    setGratitude1('');
    setGratitude2('');
    setGratitude3('');
    setMood(5);
    setSelectedHabitIds([]);
  };

  const openEntryDetails = (entry: JournalEntry) => {
    setSelectedEntry(entry);
    setIsDetailModalOpen(true);
  };

  return (
    <div className="pb-24 animate-fade-in relative">
      
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-gold-500 tracking-tight flex items-center gap-2">
             <Book size={28} /> MENTAL LOG
          </h1>
          <p className="text-xs text-gray-400 italic mt-1 font-medium">
            "Sois honnête avec toi-même. Tu sais quand tu triches."
          </p>
        </div>
        <div className="flex items-center gap-1 bg-dark-800 border border-dark-700 px-2 py-1 rounded text-[10px] text-gray-400 uppercase font-bold">
          <Lock size={10} /> Privé
        </div>
      </div>

      {/* Daily Entry Card */}
      <Card goldBorder className="mb-6 space-y-6">
        
        {/* 1. Mood Slider */}
        <div className="space-y-3">
          <div className="flex justify-between items-center text-xs font-bold text-gray-500 uppercase">
             <span>Mood du jour</span>
             <span className={`text-lg font-display ${getMoodColor(mood)}`}>{mood}/10</span>
          </div>
          <div className="flex items-center gap-4">
             <Frown size={24} className="text-gray-600" />
             <input 
               type="range" 
               min="1" 
               max="10" 
               value={mood} 
               onChange={(e) => setMood(parseInt(e.target.value))}
               className="w-full h-2 bg-dark-950 rounded-lg appearance-none cursor-pointer accent-gold-500"
               style={{
                 backgroundImage: `linear-gradient(to right, #FF6B35 0%, #FFD700 50%, #00FF7F 100%)`
               }}
             />
             <Smile size={24} className="text-gold-500" />
          </div>
        </div>

        {/* 2. Habits Checklist (Snapshot for Journal) */}
        <div className="space-y-2">
           <label className="text-xs font-bold text-gray-500 uppercase">Habitudes Complétées (Snapshot)</label>
           <div className="grid grid-cols-2 gap-2">
             {habits.map(habit => {
               const isSelected = selectedHabitIds.includes(habit.id) || habit.completed;
               return (
               <button 
                 key={habit.id}
                 onClick={() => toggleDailyHabitCheck(habit.id)}
                 className={`
                   flex items-center gap-2 p-2 rounded-lg border text-xs font-medium transition-all
                   ${isSelected
                     ? 'bg-gold-500/10 border-gold-500 text-white' 
                     : 'bg-dark-950 border-dark-700 text-gray-500'
                   }
                 `}
               >
                 <div className={`
                   w-4 h-4 rounded border flex items-center justify-center
                   ${isSelected ? 'bg-gold-500 border-gold-500' : 'border-gray-600'}
                 `}>
                   {isSelected && <Check size={10} className="text-dark-950" />}
                 </div>
                 {habit.title}
               </button>
             )})}
           </div>
        </div>

        {/* 3. Gratitude */}
        <div className="space-y-3">
           <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
             <Zap size={12} className="text-gold-500" /> Gratitude & Victoires
           </label>
           <input value={gratitude1} onChange={(e) => setGratitude1(e.target.value)} maxLength={100} placeholder="1. Ce pour quoi je suis reconnaissant..." className="w-full bg-dark-950 border border-dark-700 rounded-lg p-3 text-white text-sm focus:border-gold-500 focus:outline-none" />
           <input value={gratitude2} onChange={(e) => setGratitude2(e.target.value)} maxLength={100} placeholder="2. Une victoire d'aujourd'hui..." className="w-full bg-dark-950 border border-dark-700 rounded-lg p-3 text-white text-sm focus:border-gold-500 focus:outline-none" />
           <input value={gratitude3} onChange={(e) => setGratitude3(e.target.value)} maxLength={100} placeholder="3. Une leçon apprise..." className="w-full bg-dark-950 border border-dark-700 rounded-lg p-3 text-white text-sm focus:border-gold-500 focus:outline-none" />
        </div>

        {/* 4. Reflection */}
        <div className="space-y-2">
           <label className="text-xs font-bold text-gray-500 uppercase">Réflexion du jour</label>
           <textarea value={reflection} onChange={(e) => setReflection(e.target.value)} maxLength={500} rows={4} placeholder="Sois honnête. Qu'as-tu fait de bien ? Où peux-tu t'améliorer ?" className="w-full bg-dark-950 border border-dark-700 rounded-lg p-3 text-white text-sm focus:border-gold-500 focus:outline-none" />
           <div className="text-[10px] text-right text-gray-600">{reflection.length}/500 (Min 50)</div>
        </div>

        <Button fullWidth onClick={handleSave}>ENREGISTRER L'ENTRÉE</Button>
      </Card>

      {/* Recent Entries from Context */}
      <div className="space-y-3">
         <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
            <Calendar size={14} /> Entrées Récentes
          </h3>
          <div className="space-y-3">
            {journalEntries.length === 0 ? <p className="text-gray-500 text-xs italic">Pas d'entrées encore.</p> : journalEntries.map(entry => (
              <div 
                key={entry.id}
                onClick={() => openEntryDetails(entry)}
                className="bg-dark-800 rounded-xl p-4 border border-dark-700 hover:border-gold-500/30 transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-start mb-2">
                   <div>
                      <span className="block text-sm font-bold text-white mb-0.5">
                        {new Date(entry.date).toLocaleDateString('fr-FR', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </span>
                      <div className="flex items-center gap-3 text-[10px] text-gray-500 font-medium uppercase">
                         <span className={getMoodColor(entry.mood)}>Mood {entry.mood}/10</span>
                         <span>•</span>
                         <span>{entry.habits?.filter(h => h.completed).length || 0} Habitudes</span>
                      </div>
                   </div>
                   <ChevronRight size={16} className="text-gray-600 group-hover:text-white transition-colors" />
                </div>
                <p className="text-xs text-gray-400 line-clamp-2 italic border-l-2 border-dark-700 pl-2">
                  "{entry.reflection}"
                </p>
              </div>
            ))}
          </div>
      </div>

      {/* Details Modal */}
      <Modal 
        isOpen={isDetailModalOpen} 
        onClose={() => setIsDetailModalOpen(false)}
        title={selectedEntry ? new Date(selectedEntry.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Détails'}
      >
        {selectedEntry && (
          <div className="space-y-6">
             {/* Mood Display */}
             <div className="bg-dark-950 rounded-lg p-3 border border-dark-800 text-center">
                <span className="text-[10px] uppercase font-bold text-gray-500">Humeur Enregistrée</span>
                <div className="text-3xl font-display font-bold text-white my-1">{selectedEntry.mood}/10</div>
                <div className="h-1.5 w-full bg-dark-800 rounded-full overflow-hidden mt-1">
                   <div 
                     className={`h-full bg-gradient-to-r ${getMoodGradient(selectedEntry.mood)}`}
                     style={{ width: `${selectedEntry.mood * 10}%` }}
                   ></div>
                </div>
             </div>

             {/* Habits List */}
             <div>
                <h4 className="text-xs uppercase font-bold text-gray-500 mb-2">Habitudes</h4>
                <div className="grid grid-cols-2 gap-2">
                  {selectedEntry.habits?.map((h, i) => (
                    <div key={i} className={`flex items-center gap-2 p-2 rounded border text-xs ${h.completed ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/5 border-red-500/20 text-red-400'}`}>
                       {h.completed ? <Check size={12} /> : <div className="w-3 h-3 rounded-full border border-current opacity-50"></div>}
                       {h.name}
                    </div>
                  ))}
                </div>
             </div>

             {/* Gratitude */}
             <div>
                <h4 className="text-xs uppercase font-bold text-gray-500 mb-2 flex items-center gap-1">
                   <Zap size={10} className="text-gold-500" /> Gratitude
                </h4>
                <ul className="space-y-2">
                   {selectedEntry.gratitude.map((g, i) => (
                     <li key={i} className="text-sm text-white pl-3 border-l-2 border-gold-500 italic bg-dark-950 p-2 rounded-r-lg">
                       "{g}"
                     </li>
                   ))}
                </ul>
             </div>

             {/* Reflection */}
             <div>
                <h4 className="text-xs uppercase font-bold text-gray-500 mb-2">Réflexion</h4>
                <p className="text-sm text-gray-300 leading-relaxed bg-dark-950 p-3 rounded-lg border border-dark-800">
                   {selectedEntry.reflection}
                </p>
             </div>

             <Button variant="outline" fullWidth onClick={() => setIsDetailModalOpen(false)}>
                Fermer
             </Button>
          </div>
        )}
      </Modal>

    </div>
  );
};
