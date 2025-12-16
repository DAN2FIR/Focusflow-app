
import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, Trophy, Search, Star, Medal, Crown, Shield,
  ShieldCheck, Infinity as InfinityIcon, Zap, Target, Mountain, Heart, BatteryFull, TrendingUp, Eye, Anchor, Award
} from 'lucide-react';
import { LeaderboardEntry } from '../types';
import { useAuth } from '../context/AuthContext';
import { useUser } from '../context/UserContext';

interface LeaderboardProps {
  onBack: () => void;
}

// Helper pour formater les nombres (ex: 1200 -> 1.2k)
const formatPoints = (num: number) => {
  return new Intl.NumberFormat('en-US', {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(num);
};

// Helper pour récupérer l'icône du badge (Dupliqué de Community/Badges pour l'affichage)
const getBadgeIcon = (badgeName: string | undefined, className: string = "") => {
  if (!badgeName) return <Award size={14} className={className} />;
  
  switch (badgeName) {
    case 'Discipline': return <ShieldCheck size={14} className={className} />;
    case 'Constance': return <InfinityIcon size={14} className={className} />;
    case 'Anti-Procrastination': return <Zap size={14} className={className} />;
    case 'Focus Absolu': return <Target size={14} className={className} />;
    case 'Stoïcien': return <Mountain size={14} className={className} />;
    case 'Maîtrise Ém.': return <Heart size={14} className={className} />;
    case 'Endurance': return <BatteryFull size={14} className={className} />;
    case 'Ambition': return <TrendingUp size={14} className={className} />;
    case 'Visionnaire': return <Eye size={14} className={className} />;
    case 'Résilience': return <Anchor size={14} className={className} />;
    default: return <Award size={14} className={className} />;
  }
};

export const Leaderboard: React.FC<LeaderboardProps> = ({ onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();
  const { stats, allBadges } = useUser();
  
  // Get real username from AuthContext
  const currentUserName = user?.user_metadata?.username || "Moi";

  // Find the highest unlocked badge name for "Moi"
  const myBestBadge = useMemo(() => {
     const unlocked = allBadges.filter(b => b.unlocked);
     return unlocked.length > 0 ? unlocked[unlocked.length - 1].name : 'Novice';
  }, [allBadges]);

  // Données étendues avec les NOUVEAUX BADGES uniquement
  const rawLeaderboard: LeaderboardEntry[] = [
    { rank: 1, name: 'DisciplineMaster', badge: 'Visionnaire', points: 34560, successRate: 98 },
    { rank: 2, name: 'IronWill_99', badge: 'Ambition', points: 15234, successRate: 95 },
    { rank: 3, name: 'BeastMode_47', badge: 'Endurance', points: 12123, successRate: 92 },
    // "Moi" placeholder, will be replaced
    { rank: 4, name: currentUserName, badge: myBestBadge, points: stats.points, successRate: 88 },
    { rank: 5, name: 'FocusKing', badge: 'Maîtrise Ém.', points: 2750, successRate: 85 },
    { rank: 6, name: 'David_Goggins_Fan', badge: 'Discipline', points: 2600, successRate: 82 },
    { rank: 7, name: 'MorningStar', badge: 'Constance', points: 2540, successRate: 78 },
    { rank: 8, name: 'ZenLife', badge: 'Stoïcien', points: 2300, successRate: 75 },
    { rank: 9, name: 'Runner_01', badge: 'Endurance', points: 2150, successRate: 70 },
    { rank: 10, name: 'NoPainNoGain', badge: 'Anti-Procrastination', points: 1980, successRate: 65 },
    { rank: 11, name: 'ShadowBoxer', badge: 'Focus Absolu', points: 1800, successRate: 60 },
    { rank: 12, name: 'BookWorm', badge: 'Visionnaire', points: 1750, successRate: 95 },
    { rank: 13, name: 'ColdShowerGuy', badge: 'Résilience', points: 1600, successRate: 55 },
    { rank: 14, name: 'EarlyBird', badge: 'Discipline', points: 1540, successRate: 60 },
    { rank: 15, name: 'Spartan_X', badge: 'Ambition', points: 1400, successRate: 50 },
  ];

  // Re-sort the leaderboard including the real user stats to define true rank
  const fullLeaderboard = useMemo(() => {
     // Create a new array to avoid mutating the static one
     const entries = rawLeaderboard.map(entry => {
        if (entry.name === currentUserName) {
           return { ...entry, points: stats.points, badge: myBestBadge };
        }
        return entry;
     });
     
     // Sort by points desc
     return entries.sort((a, b) => b.points - a.points).map((entry, index) => ({
        ...entry,
        rank: index + 1
     }));
  }, [stats.points, myBestBadge, currentUserName]);

  const filteredLeaderboard = fullLeaderboard.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="pb-24 animate-fade-in space-y-6">
      
      {/* Header */}
      <div className="flex items-center gap-4 mb-2 sticky top-0 bg-dark-950/80 backdrop-blur-md z-10 py-2">
        <button 
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-dark-800 border border-dark-700 flex items-center justify-center text-gray-400 hover:text-white hover:border-gold-500 transition-all active:scale-95 shrink-0"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="flex-1 min-w-0">
           <h1 className="text-2xl font-display font-bold text-gold-500 tracking-tight flex items-center gap-2">
             <Trophy size={24} /> CLASSEMENT
           </h1>
           <p className="text-xs text-gray-400 font-medium truncate">Mondial • Cette Semaine</p>
        </div>
      </div>

      {/* Podium Top 3 */}
      <div className="grid grid-cols-3 gap-2 items-end mb-8 pt-4 px-2">
         {/* 2nd Place */}
         <div className="flex flex-col items-center min-w-0">
            <div className="relative">
               {/* Icone Flottante Argent */}
               <Medal size={24} className="text-gray-300 absolute -top-8 left-1/2 -translate-x-1/2 z-20 animate-float delay-100 drop-shadow-lg" />
               
               <div className="w-16 h-16 rounded-full border-2 border-gray-400 bg-dark-800 relative mb-2 overflow-hidden shadow-[0_0_15px_rgba(156,163,175,0.2)] shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-400 to-gray-700 opacity-20"></div>
                  <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-gray-300">2</span>
               </div>
            </div>
            <span className="text-xs font-bold text-white mb-0.5 truncate w-full text-center">{fullLeaderboard[1].name}</span>
            <div className="flex items-center gap-1 mb-1">
               {getBadgeIcon(fullLeaderboard[1].badge, "text-gray-400 w-3 h-3")}
               <span className="text-[9px] text-gray-400">{fullLeaderboard[1].badge}</span>
            </div>
            <span className="text-[10px] text-gray-500 font-mono">{formatPoints(fullLeaderboard[1].points)} pts</span>
         </div>

         {/* 1st Place */}
         <div className="flex flex-col items-center -mt-6 min-w-0">
            <div className="relative">
              {/* Icone Flottante Or */}
              <Crown size={32} className="text-gold-500 absolute -top-10 left-1/2 -translate-x-1/2 z-20 animate-float drop-shadow-lg" fill="currentColor" />
              
              <div className="w-20 h-20 rounded-full border-2 border-gold-500 bg-dark-800 relative mb-2 overflow-hidden shadow-[0_0_20px_rgba(255,215,0,0.3)] shrink-0 z-10">
                 <div className="absolute inset-0 bg-gradient-to-br from-gold-400 to-yellow-700 opacity-20"></div>
                 <span className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-gold-500">1</span>
              </div>
            </div>
            <span className="text-sm font-bold text-gold-500 mb-0.5 truncate w-full text-center">{fullLeaderboard[0].name}</span>
            <div className="flex items-center gap-1 mb-1">
               {getBadgeIcon(fullLeaderboard[0].badge, "text-gold-400 w-3 h-3")}
               <span className="text-[10px] text-gold-400/80">{fullLeaderboard[0].badge}</span>
            </div>
            <span className="text-xs text-gold-500/80 font-mono font-bold">{formatPoints(fullLeaderboard[0].points)} pts</span>
         </div>

         {/* 3rd Place */}
         <div className="flex flex-col items-center min-w-0">
            <div className="relative">
               {/* Icone Flottante Bronze */}
               <Medal size={24} className="text-orange-700 absolute -top-8 left-1/2 -translate-x-1/2 z-20 animate-float delay-200 drop-shadow-lg" />

               <div className="w-16 h-16 rounded-full border-2 border-orange-700 bg-dark-800 relative mb-2 overflow-hidden shadow-[0_0_15px_rgba(194,65,12,0.2)] shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-600 to-orange-900 opacity-20"></div>
                  <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-orange-600">3</span>
               </div>
            </div>
            <span className="text-xs font-bold text-white mb-0.5 truncate w-full text-center">{fullLeaderboard[2].name}</span>
            <div className="flex items-center gap-1 mb-1">
               {getBadgeIcon(fullLeaderboard[2].badge, "text-orange-500 w-3 h-3")}
               <span className="text-[9px] text-gray-400">{fullLeaderboard[2].badge}</span>
            </div>
            <span className="text-[10px] text-gray-500 font-mono">{formatPoints(fullLeaderboard[2].points)} pts</span>
         </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input 
          type="text" 
          placeholder="Rechercher un guerrier..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-dark-800 border border-dark-700 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-gold-500 transition-colors"
        />
      </div>

      {/* Full List */}
      <div className="space-y-2">
        <div className="flex justify-between px-4 text-[10px] uppercase font-bold text-gray-600">
           <span>Rang & Utilisateur</span>
           <span>Points & Succès</span>
        </div>
        
        {filteredLeaderboard.map((u) => {
           const isCurrentUser = u.name === currentUserName;
           return (
             <div 
               key={u.rank} 
               className={`
                 flex items-center justify-between p-4 rounded-xl border transition-all
                 ${isCurrentUser 
                   ? 'bg-gold-500/10 border-gold-500 shadow-[0_0_10px_rgba(255,215,0,0.1)]' 
                   : 'bg-dark-800 border-dark-700 hover:border-gray-600'}
               `}
             >
               <div className="flex items-center gap-4 min-w-0 flex-1 mr-4">
                  <div className={`
                    w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm font-display shrink-0
                    ${u.rank === 1 ? 'bg-gold-500 text-dark-950' : 
                      u.rank === 2 ? 'bg-gray-300 text-dark-950' : 
                      u.rank === 3 ? 'bg-orange-700 text-white' : 'bg-dark-900 text-gray-500 border border-dark-700'}
                  `}>
                    {u.rank}
                  </div>
                  <div className="flex flex-col min-w-0">
                     <span className={`text-sm font-bold flex items-center gap-2 truncate ${isCurrentUser ? 'text-gold-500' : 'text-white'}`}>
                       <span className="truncate">{u.name}</span>
                       {isCurrentUser && <span className="text-[8px] bg-gold-500 text-dark-950 px-1.5 py-0.5 rounded font-bold uppercase shrink-0">Moi</span>}
                     </span>
                     <div className="flex items-center gap-2 text-[10px] text-gray-500">
                        <span className="flex items-center gap-1">
                          {getBadgeIcon(u.badge, u.rank <= 3 ? "text-gold-500" : "text-gray-500")}
                          {u.badge}
                        </span>
                     </div>
                  </div>
               </div>
               
               <div className="text-right shrink-0">
                 <div className={`text-sm font-bold font-mono ${isCurrentUser ? 'text-white' : 'text-gray-300'}`}>
                   {formatPoints(u.points)}
                 </div>
                 <div className={`text-[10px] font-bold ${u.successRate && u.successRate > 90 ? 'text-green-500' : 'text-gray-600'}`}>
                   {u.successRate}% succès
                 </div>
               </div>
             </div>
           );
        })}
        
        {filteredLeaderboard.length === 0 && (
          <div className="text-center py-8 text-gray-500 text-sm italic">
            Aucun utilisateur trouvé.
          </div>
        )}
      </div>

    </div>
  );
};
