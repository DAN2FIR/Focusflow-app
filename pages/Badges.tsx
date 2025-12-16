
import React, { useState } from 'react';
import { 
  ChevronLeft, Lock, Zap, Award, ShieldCheck, Infinity as InfinityIcon, 
  Target, Mountain, Heart, BatteryFull, TrendingUp, Eye, Anchor, CheckCircle
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Badge } from '../types';

// Map icons to visual components
const ICON_MAP: Record<string, React.ElementType> = {
  shield_check: ShieldCheck,
  infinity: InfinityIcon,
  zap_fast: Zap,
  target: Target,
  mountain: Mountain,
  heart_brain: Heart,
  battery_full: BatteryFull,
  trending_up: TrendingUp,
  eye: Eye,
  anchor: Anchor,
  default: Award
};

interface BadgesProps {
  onBack: () => void;
}

export const Badges: React.FC<BadgesProps> = ({ onBack }) => {
  const { allBadges } = useUser();
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);

  // Helper pour déterminer l'unité de progression
  const getProgressUnit = (badgeId: string) => {
    switch (badgeId) {
      case 'b_discipline': return 'habitudes';
      case 'b_constance': 
      case 'b_endurance': return 'jours de suite';
      case 'b_anti_proc':
      case 'b_ambition':
      case 'b_vision': return 'niveaux';
      case 'b_focus': return 'sessions';
      case 'b_stoic':
      case 'b_mastery': return 'entrées journal';
      case 'b_resilience': return 'XP';
      default: return 'points';
    }
  };

  // Sorting: Unlocked first, then by name
  const sortedBadges = [...allBadges].sort((a, b) => {
    if (a.unlocked && !b.unlocked) return -1;
    if (!a.unlocked && b.unlocked) return 1;
    return 0; // Maintain definition order for logical grouping
  });

  const unlockedCount = allBadges.filter(b => b.unlocked).length;
  const totalCount = allBadges.length;
  const progressPercent = Math.round((unlockedCount / totalCount) * 100);

  return (
    <div className="pb-24 animate-fade-in space-y-6">
      
      {/* Header Fixed */}
      <div className="flex items-center gap-4 mb-2 sticky top-0 bg-dark-950/90 backdrop-blur-md z-20 py-3 px-1 border-b border-white/5">
        <button 
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-dark-800 border border-dark-700 flex items-center justify-center text-gray-400 hover:text-white hover:border-gold-500 transition-all active:scale-95 shrink-0"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="flex-1 min-w-0">
           <h1 className="text-2xl font-display font-black text-gold-500 tracking-tight flex items-center gap-2 drop-shadow-sm">
             <Award size={24} /> BADGES
           </h1>
           <p className="text-xs text-gray-400 font-medium truncate uppercase tracking-widest">Hall of Legends</p>
        </div>
      </div>

      {/* Global Progress Card */}
      <div className="bg-dark-800 rounded-xl p-6 border border-dark-700 relative overflow-hidden shadow-2xl">
         <div className="absolute top-0 right-0 w-32 h-32 bg-gold-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
         
         <div className="flex justify-between items-end mb-3 relative z-10">
            <div>
               <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Progression Totale</span>
               <div className="text-4xl font-display font-black text-white mt-1">
                 {progressPercent}%
               </div>
            </div>
            <Award size={40} className="text-gold-500 drop-shadow-[0_0_10px_rgba(255,215,0,0.5)]" />
         </div>

         <div className="h-2 w-full bg-dark-950 rounded-full overflow-hidden border border-dark-700 relative z-10">
            <div 
               className="h-full bg-gradient-to-r from-gold-400 to-gold-600 shadow-[0_0_15px_rgba(255,215,0,0.6)] transition-all duration-1000 ease-out"
               style={{ width: `${progressPercent}%` }}
            ></div>
         </div>
         <p className="text-[10px] text-gray-500 mt-2 text-right relative z-10">
            {unlockedCount} sur {totalCount} débloqués
         </p>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-2 gap-3">
         {sortedBadges.map((badge, idx) => {
            const Icon = ICON_MAP[badge.icon] || ICON_MAP.default;
            const progress = badge.progress || 0;
            const max = badge.maxProgress || 1;
            const percent = Math.min(100, Math.round((progress / max) * 100));
            
            return (
               <div 
                 key={badge.id}
                 onClick={() => setSelectedBadge(badge)}
                 className={`
                   relative p-4 rounded-xl border flex flex-col items-center text-center gap-3 overflow-hidden group cursor-pointer transition-all duration-500
                   ${badge.unlocked 
                     ? 'bg-dark-800 border-gold-500/50 shadow-[0_0_20px_-5px_rgba(255,215,0,0.15)] scale-100 hover:scale-[1.02] hover:shadow-[0_0_30px_-5px_rgba(255,215,0,0.3)] animate-elastic' 
                     : 'bg-dark-950/40 border-white/5 opacity-80 grayscale hover:opacity-100 hover:grayscale-0 hover:bg-dark-900'}
                 `}
                 style={{ animationDelay: `${idx * 50}ms` }}
               >
                  {/* Background Glow for Unlocked */}
                  {badge.unlocked && (
                     <div className={`absolute inset-0 bg-gradient-to-br ${badge.gradient} opacity-10 group-hover:opacity-20 transition-opacity duration-500`}></div>
                  )}

                  {/* Halo Ring for Unlocked */}
                   {badge.unlocked && (
                     <div className="absolute inset-0 border border-gold-500/20 rounded-xl animate-pulse-slow"></div>
                   )}

                  {/* Icon Container */}
                  <div className={`
                     w-16 h-16 rounded-full flex items-center justify-center relative shrink-0 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 overflow-hidden
                     ${badge.unlocked 
                       ? `bg-gradient-to-br ${badge.gradient} text-white shadow-lg ring-2 ring-white/10` 
                       : 'bg-dark-900 border border-dark-700 text-gray-400'}
                  `}>
                     <Icon size={28} className={`relative z-10 ${badge.unlocked ? 'drop-shadow-md' : ''}`} />
                     
                     {/* Lock Overlay */}
                     {!badge.unlocked && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full backdrop-blur-[1px] z-20">
                           <Lock size={14} className="text-gray-400" />
                        </div>
                     )}
                     
                     {/* FLARE ANIMATION (Only when unlocked) */}
                     {badge.unlocked && (
                        <div className="absolute inset-0 w-full h-full pointer-events-none z-20">
                           <div className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/70 to-transparent -skew-x-12 animate-flare"></div>
                        </div>
                     )}
                     
                     {/* Success Checkmark overlay for Unlocked */}
                     {badge.unlocked && (
                        <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-1 border-2 border-dark-800 shadow-sm z-30">
                           <CheckCircle size={10} className="text-white" />
                        </div>
                     )}
                  </div>

                  {/* Text Info */}
                  <div className="relative z-10 w-full">
                     <h3 className={`font-bold text-sm mb-1 truncate ${badge.unlocked ? 'text-white' : 'text-gray-400'}`}>
                        {badge.name}
                     </h3>
                     
                     {/* Mini Progress Bar for Locked Items */}
                     {!badge.unlocked && (
                        <div className="mt-2 w-full space-y-1">
                           <div className="flex justify-between text-[9px] text-gray-500 font-bold uppercase">
                              <span>Progression</span>
                              <span>{percent}%</span>
                           </div>
                           <div className="h-1.5 w-full bg-dark-950 rounded-full overflow-hidden border border-dark-800">
                              <div 
                                 className="h-full bg-gray-600 transition-all duration-500" 
                                 style={{ width: `${percent}%` }}
                              ></div>
                           </div>
                        </div>
                     )}
                     
                     {/* Description for Unlocked Items */}
                     {badge.unlocked && (
                        <p className="text-[10px] text-gray-400 line-clamp-2 leading-tight px-1">
                           {badge.description}
                        </p>
                     )}
                  </div>
               </div>
            );
         })}
      </div>

      {/* Badge Detail Modal */}
      <Modal 
        isOpen={!!selectedBadge} 
        onClose={() => setSelectedBadge(null)}
        title={selectedBadge?.unlocked ? "BADGE DÉBLOQUÉ" : "BADGE VERROUILLÉ"}
      >
        {selectedBadge && (
           <div className="flex flex-col items-center text-center space-y-6 pt-2">
              
              {/* Icon Large Container with Wrapper for positioning Lock outside overflow */}
              <div className="relative">
                 <div className={`
                    w-28 h-28 rounded-full flex items-center justify-center shadow-2xl overflow-hidden
                    ${selectedBadge.unlocked 
                      ? `bg-gradient-to-br ${selectedBadge.gradient} text-white ring-4 ring-white/10` 
                      : 'bg-dark-900 border-2 border-dark-700 text-gray-400 grayscale'}
                 `}>
                     {(() => {
                        const Icon = ICON_MAP[selectedBadge.icon] || ICON_MAP.default;
                        return <Icon size={48} className="relative z-10" />;
                     })()}

                     {/* Flare in Modal too */}
                     {selectedBadge.unlocked && (
                        <div className="absolute inset-0 w-full h-full pointer-events-none z-10">
                           <div className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/50 to-transparent -skew-x-12 animate-flare"></div>
                        </div>
                     )}
                 </div>
                 
                 {/* Lock Indicator moved outside the overflow-hidden container */}
                 {!selectedBadge.unlocked && (
                    <div className="absolute top-0 right-0 bg-dark-800 rounded-full p-2 border border-dark-600 z-20 shadow-lg translate-x-1 -translate-y-1">
                       <Lock size={16} className="text-gray-400" />
                    </div>
                 )}
              </div>

              {/* Title & Desc */}
              <div className="space-y-2">
                 <h2 className={`text-2xl font-display font-black uppercase ${selectedBadge.unlocked ? 'text-gold-500 drop-shadow-sm' : 'text-gray-400'}`}>
                    {selectedBadge.name}
                 </h2>
                 <p className="text-sm text-gray-300 px-4 leading-relaxed">
                    {selectedBadge.description}
                 </p>
              </div>

              {/* Requirement / Progress Section */}
              <div className="w-full bg-dark-950 rounded-xl p-4 border border-dark-800 space-y-3">
                 <div className="flex justify-between items-center text-xs font-bold text-gray-500 uppercase tracking-widest">
                    <span>Condition</span>
                    <span>Status</span>
                 </div>
                 <div className="text-sm font-bold text-white flex items-center justify-between">
                    <span className="flex items-center gap-2">
                       <Target size={14} className="text-gold-500" />
                       {selectedBadge.requirement}
                    </span>
                    <span className={selectedBadge.unlocked ? "text-green-500" : "text-gray-500"}>
                       {selectedBadge.unlocked ? "ACQUIS" : "EN COURS"}
                    </span>
                 </div>
                 
                 {/* Detailed Progress Bar */}
                 <div className="space-y-1 pt-2 border-t border-dark-800">
                    <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                       <span>{selectedBadge.progress}</span>
                       <span>{selectedBadge.maxProgress}</span>
                    </div>
                    <div className="h-3 w-full bg-dark-900 rounded-full overflow-hidden border border-dark-700">
                       <div 
                          className={`h-full transition-all duration-1000 ease-out ${selectedBadge.unlocked ? 'bg-gradient-to-r from-green-400 to-green-600' : 'bg-gradient-to-r from-gold-500 to-orange-500'}`}
                          style={{ width: `${Math.min(100, ((selectedBadge.progress || 0) / (selectedBadge.maxProgress || 1)) * 100)}%` }}
                       ></div>
                    </div>
                    {!selectedBadge.unlocked && (
                       <p className="text-[10px] text-gold-500 font-bold mt-1">
                          Encore {Math.max(0, (selectedBadge.maxProgress || 0) - (selectedBadge.progress || 0))} {getProgressUnit(selectedBadge.id)} pour débloquer
                       </p>
                    )}
                 </div>
              </div>

              <Button fullWidth onClick={() => setSelectedBadge(null)}>
                 Fermer
              </Button>
           </div>
        )}
      </Modal>

    </div>
  );
};
