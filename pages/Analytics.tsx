
import React, { useState, useMemo } from 'react';
import { 
  BarChart2, ChevronLeft, Calendar, Activity, Clock, Zap, Target, CalendarRange
} from 'lucide-react';
import { 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, Tooltip, Cell
} from 'recharts';
import { Card } from '../components/ui/Card';
import { useUser } from '../context/UserContext';
import { DayLog } from '../types';

interface AnalyticsProps {
  onBack: () => void;
  onNavigate: (tab: string) => void;
}

interface DisplayDayStats {
  day: number;
  month: number;
  score: number;
  dateStr: string;
}

export const Analytics: React.FC<AnalyticsProps> = ({ onBack, onNavigate }) => {
  const { history, habits } = useUser();
  const [selectedDay, setSelectedDay] = useState<DisplayDayStats | null>(null);

  // --- DATA GENERATION FROM HISTORY ---
  
  // 1. Heatmap Data (Dynamic based on current month)
  const heatmapData = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); // 0-11
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    return Array.from({ length: daysInMonth }).map((_, i) => {
      const day = i + 1;
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      
      const log = history[dateStr];
      const score = log ? log.score : 0;

      return {
        day: day,
        month: month,
        score: score,
        dateStr: dateStr
      };
    });
  }, [history]);

  // 2. Radar Data (REAL STATS based on Habits Categories)
  const radarData = useMemo(() => {
    // Initialize accumulators for each category
    const categoryStats: Record<string, { totalRate: number, count: number }> = {
      'physique': { totalRate: 0, count: 0 },
      'mental': { totalRate: 0, count: 0 },
      'focus': { totalRate: 0, count: 0 },
      'sommeil': { totalRate: 0, count: 0 },
      'discipline': { totalRate: 0, count: 0 },
      'social': { totalRate: 0, count: 0 }
    };

    // Process all ACTIVE habits
    habits.forEach(h => {
      if (h.status === 'active' && h.category && categoryStats[h.category]) {
        categoryStats[h.category].totalRate += (h.completionRate || 0);
        categoryStats[h.category].count += 1;
      }
    });

    // Transform to chart data format
    return Object.keys(categoryStats).map(key => {
      const stat = categoryStats[key];
      // Calculate average completion rate for the category
      const average = stat.count > 0 ? Math.round(stat.totalRate / stat.count) : 0;
      
      return {
        subject: key.charAt(0).toUpperCase() + key.slice(1),
        A: average, // Value (0-100)
        fullMark: 100
      };
    });
  }, [habits]);

  // 3. Hourly Productivity - Mocked
  const productivityData = [
    { time: '6h', value: 30 },
    { time: '9h', value: 80 },
    { time: '12h', value: 50 },
    { time: '15h', value: 60 },
    { time: '18h', value: 90 },
    { time: '21h', value: 40 },
  ];

  // --- HELPERS ---

  const getGreenColor = (score: number) => {
    if (score === 0) return 'bg-dark-800 border-dark-700'; 
    if (score < 30) return 'bg-green-900/60 border-green-900'; 
    if (score < 60) return 'bg-green-700/80 border-green-700'; 
    if (score < 90) return 'bg-green-500 border-green-500'; 
    return 'bg-green-400 border-green-400 shadow-[0_0_5px_rgba(74,222,128,0.5)]'; 
  };

  const getMonthName = (monthIndex: number) => {
    return new Date(2023, monthIndex).toLocaleString('fr-FR', { month: 'long' });
  };

  return (
    <div className="pb-24 animate-fade-in space-y-6">
      
      {/* 1. Header with Back Button and Calendar Link */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-dark-800 border border-dark-700 flex items-center justify-center text-gray-400 hover:text-white hover:border-gold-500 transition-all active:scale-95"
          >
            <ChevronLeft size={20} />
          </button>
          <div>
             <h1 className="text-2xl font-display font-bold text-gold-500 tracking-tight flex items-center gap-2">
               <BarChart2 size={24} /> ANALYTICS
             </h1>
             <p className="text-xs text-gray-400 font-medium">Vos performances détaillées</p>
          </div>
        </div>
        
        {/* CALENDAR BUTTON */}
        <button 
          onClick={() => onNavigate('calendar')}
          className="w-10 h-10 rounded-full bg-dark-800 border border-gold-500/30 text-gold-500 flex items-center justify-center shadow-lg hover:bg-gold-500 hover:text-dark-950 transition-all active:scale-95"
          title="Ouvrir le calendrier complet"
        >
          <CalendarRange size={20} />
        </button>
      </div>

      {/* 2. KPIs Overview */}
      <div className="grid grid-cols-2 gap-3">
         <Card className="bg-dark-800 flex flex-col items-center justify-center py-4">
            <span className="text-[10px] text-gray-500 uppercase font-bold">Moyenne Mensuelle</span>
            <span className="text-2xl font-display font-bold text-green-500 flex items-center gap-1 mt-1">
               <Activity size={20} /> 
               {heatmapData.filter(d => d.score > 0).length > 0 
                 ? Math.round(heatmapData.reduce((acc, curr) => acc + curr.score, 0) / heatmapData.filter(d => d.score > 0).length) 
                 : 0}%
            </span>
         </Card>
         <Card className="bg-dark-800 flex flex-col items-center justify-center py-4">
            <span className="text-[10px] text-gray-500 uppercase font-bold">Habitudes Actives</span>
            <span className="text-2xl font-display font-bold text-blue-400 flex items-center gap-1 mt-1">
               <Target size={20} /> {habits.filter(h => h.status === 'active').length}
            </span>
         </Card>
      </div>

      {/* 3. HEATMAP SECTION */}
      <Card goldBorder className="space-y-4">
         <div className="flex justify-between items-end">
            <div>
               <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                 <Calendar size={16} className="text-green-500" /> Consistance
               </h3>
               <p className="text-[10px] text-gray-500 mt-0.5 capitalize">
                 {getMonthName(new Date().getMonth())} {new Date().getFullYear()}
               </p>
            </div>
            {/* Interaction Feedback Display */}
            <div className="text-right h-8 flex flex-col justify-end">
               {selectedDay ? (
                 <div className="animate-fade-in">
                   <span className="text-xs font-bold text-white block">
                     {selectedDay.day} {getMonthName(selectedDay.month)}
                   </span>
                   <span className={`text-[10px] font-bold ${selectedDay.score >= 50 ? 'text-green-500' : 'text-orange-500'}`}>
                     {selectedDay.score}% Score
                   </span>
                 </div>
               ) : (
                 <span className="text-[10px] text-gray-600 italic">Touchez un jour</span>
               )}
            </div>
         </div>

         {/* The Grid */}
         <div className="flex justify-center">
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
               {['L','M','M','J','V','S','D'].map(d => (
                 <div key={d} className="text-[9px] text-gray-600 text-center font-bold mb-1">{d}</div>
               ))}

               {heatmapData.map((data, index) => (
                 <button 
                   key={index}
                   onClick={() => setSelectedDay(data)}
                   className={`
                     w-8 h-8 sm:w-10 sm:h-10 rounded-[4px] border transition-all duration-200 hover:scale-110 focus:ring-2 focus:ring-white/20
                     ${getGreenColor(data.score)}
                     ${selectedDay?.day === data.day ? 'ring-2 ring-white scale-110 z-10' : ''}
                   `}
                 />
               ))}
            </div>
         </div>
      </Card>

      {/* 4. RADAR CHART (REAL STATS) */}
      <div className="space-y-2">
         <div className="flex justify-between items-end px-1">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <Target size={14} className="text-purple-500" /> Équilibre (Réel)
            </h3>
            <span className="text-[9px] text-gray-600 uppercase font-bold">Basé sur vos habitudes</span>
         </div>
         <Card className="h-64 relative flex items-center justify-center">
           {habits.filter(h => h.status === 'active').length === 0 ? (
             <div className="text-center space-y-2">
                <p className="text-xs text-gray-500">Aucune habitude active.</p>
                <p className="text-[10px] text-gray-600">Créez des habitudes et assignez-leur<br/>une catégorie pour voir ce graphique.</p>
             </div>
           ) : (
             <ResponsiveContainer width="100%" height="100%">
               <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                 <PolarGrid stroke="#333" />
                 <PolarAngleAxis dataKey="subject" tick={{ fill: '#888', fontSize: 10, fontWeight: 'bold' }} />
                 <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                 <Radar
                   name="Performance"
                   dataKey="A"
                   stroke="#FFD700"
                   strokeWidth={2}
                   fill="#FFD700"
                   fillOpacity={0.4}
                 />
                 <Tooltip 
                    contentStyle={{ backgroundColor: '#111', borderColor: '#333', fontSize: '12px', color: '#fff' }}
                    itemStyle={{ color: '#FFD700' }}
                    formatter={(value: any) => [`${value}%`, 'Succès Moyen']}
                 />
               </RadarChart>
             </ResponsiveContainer>
           )}
         </Card>
      </div>

      {/* 5. PRODUCTIVITY CHART */}
      <div className="space-y-2">
         <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider ml-1 flex items-center gap-2">
           <Zap size={14} className="text-orange-500" /> Pic de Productivité
         </h3>
         <Card className="h-48 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productivityData}>
                <XAxis dataKey="time" tick={{fontSize: 10, fill: '#666'}} axisLine={false} tickLine={false} />
                <Tooltip 
                   contentStyle={{ backgroundColor: '#111', borderColor: '#333', fontSize: '12px', color: '#fff' }}
                   cursor={{fill: 'rgba(255,255,255,0.05)'}}
                   formatter={(value: any) => [`${value}%`, 'Productivité']}
                />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={24}>
                  {
                    productivityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 4 ? '#FFD700' : '#333'} />
                    ))
                  }
                </Bar>
              </BarChart>
            </ResponsiveContainer>
         </Card>
      </div>

    </div>
  );
};
