
import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, CheckCircle, XCircle, MinusCircle, Flame, Timer } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { useUser } from '../context/UserContext';
import { DayLog } from '../types';

interface FullCalendarProps {
  onBack: () => void;
}

interface HabitLog {
  title: string;
  status: 'completed' | 'missed' | 'skipped';
  time?: string;
}

export const FullCalendar: React.FC<FullCalendarProps> = ({ onBack }) => {
  const { history, habits } = useUser(); // Using real habits too
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- CALENDAR LOGIC ---
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  // Adjust for Monday start (0 = Sunday, 1 = Monday ...) -> (0=Mon, ... 6=Sun)
  const startDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const monthName = currentDate.toLocaleString('fr-FR', { month: 'long', year: 'numeric' });
  const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDayClick = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDate(date);
    setIsModalOpen(true);
  };

  // --- DATA ---
  const getDayHabits = (date: Date): HabitLog[] => {
     // Format date for key lookup
     // Need to be careful with timezones. Simple YYYY-MM-DD from local date.
     const offset = date.getTimezoneOffset();
     const dateLocal = new Date(date.getTime() - (offset*60*1000));
     const dateStr = dateLocal.toISOString().split('T')[0];
     
     const todayStr = new Date().toISOString().split('T')[0];
     const isToday = dateStr === todayStr;
     const isFuture = dateStr > todayStr;

     // 1. Future Dates
     if (isFuture) {
        return habits.filter(h => h.status === 'active').map(h => ({
            title: h.title,
            status: 'skipped', // Show as neutral/skipped for future
            time: h.time
        }));
     }

     // 2. Today (Use Live Status)
     if (isToday) {
        return habits.filter(h => h.status === 'active').map(h => ({
            title: h.title,
            status: h.completed ? 'completed' : 'missed', // 'missed' visually implies pending/incomplete here
            time: h.time
        }));
     }

     // 3. Past Dates (Use History)
     const log = history[dateStr];
     const completedIds = log?.completedHabitIds || [];
     
     // Map current active habits against history
     return habits.filter(h => h.status === 'active').map(h => ({
        title: h.title,
        status: completedIds.includes(h.id) ? 'completed' : 'missed',
        time: h.time
     }));
  };

  const getDayHistory = (date: Date) => {
     const offset = date.getTimezoneOffset();
     const dateLocal = new Date(date.getTime() - (offset*60*1000));
     const dateStr = dateLocal.toISOString().split('T')[0];
     return history[dateStr] || { pomodoros: 0, score: 0 };
  };

  const getDayScore = (day: number) => {
     const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
     const hist = getDayHistory(date);
     if (hist.score > 80) return 2;
     if (hist.score > 40) return 1;
     return 0;
  };

  const selectedHabits = useMemo(() => {
    if (!selectedDate) return [];
    return getDayHabits(selectedDate);
  }, [selectedDate, habits, history]);
  
  const selectedHistory = useMemo(() => {
    if (!selectedDate) return { pomodoros: 0, score: 0 };
    return getDayHistory(selectedDate);
  }, [selectedDate, history]);

  return (
    <div className="pb-24 animate-fade-in space-y-6">
      
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <button 
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-dark-800 border border-dark-700 flex items-center justify-center text-gray-400 hover:text-white hover:border-gold-500 transition-all active:scale-95"
        >
          <ChevronLeft size={20} />
        </button>
        <div>
           <h1 className="text-2xl font-display font-bold text-gold-500 tracking-tight flex items-center gap-2">
             <CalendarIcon size={24} /> CALENDRIER
           </h1>
           <p className="text-xs text-gray-400 font-medium">Historique complet</p>
        </div>
      </div>

      <Card goldBorder className="p-4">
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-6">
           <button onClick={handlePrevMonth} className="p-2 hover:bg-dark-700 rounded-full text-gray-400 hover:text-white transition-colors">
             <ChevronLeft size={20} />
           </button>
           <h2 className="text-lg font-bold text-white capitalize">{monthName}</h2>
           <button onClick={handleNextMonth} className="p-2 hover:bg-dark-700 rounded-full text-gray-400 hover:text-white transition-colors">
             <ChevronRight size={20} />
           </button>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-7 gap-1 mb-2">
           {weekDays.map(day => (
             <div key={day} className="text-center text-[10px] font-bold text-gray-500 uppercase py-1">
               {day}
             </div>
           ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
           {/* Empty cells for start of month */}
           {Array.from({ length: startDay }).map((_, i) => (
             <div key={`empty-${i}`} className="aspect-square"></div>
           ))}

           {/* Days */}
           {Array.from({ length: daysInMonth }).map((_, i) => {
             const day = i + 1;
             const score = getDayScore(day);
             const isToday = new Date().getDate() === day && new Date().getMonth() === currentDate.getMonth() && new Date().getFullYear() === currentDate.getFullYear();
             
             let bgClass = 'bg-dark-700 border-dark-600 text-gray-400';
             if (score === 2) bgClass = 'bg-green-500/20 border-green-500 text-green-400';
             if (score === 1) bgClass = 'bg-yellow-500/20 border-yellow-500 text-yellow-400';
             // If score is 0 but it's today, keep default or highlight
             if (score === 0 && !isToday) bgClass = 'bg-dark-700 border-dark-600 text-gray-500';
             
             if (isToday) bgClass = 'bg-gold-500 text-dark-950 border-gold-500 font-black shadow-[0_0_10px_rgba(255,215,0,0.5)]';

             return (
               <button
                 key={day}
                 onClick={() => handleDayClick(day)}
                 className={`
                   aspect-square rounded-lg border flex flex-col items-center justify-center relative transition-all active:scale-95 hover:brightness-110
                   ${bgClass}
                 `}
               >
                 <span className="text-sm">{day}</span>
                 {/* Mini dots indicator */}
                 {!isToday && score > 0 && (
                   <div className="flex gap-0.5 mt-1">
                     <div className={`w-1 h-1 rounded-full ${score === 2 ? 'bg-green-400' : 'bg-yellow-400'}`}></div>
                   </div>
                 )}
               </button>
             );
           })}
        </div>
      </Card>

      {/* Stats Summary for Month (Calculated on real history roughly) */}
      <div className="grid grid-cols-3 gap-3">
         {/* Simplified stats visualization based on mock calculation logic for UI demo */}
         <div className="bg-dark-800 rounded-xl p-3 border border-dark-700 flex flex-col items-center">
            <span className="text-[10px] text-gray-500 uppercase font-bold">Parfaits</span>
            <span className="text-xl font-bold text-green-500">
               {Object.values(history).filter((h: DayLog) => h.score > 80).length}
            </span>
         </div>
         <div className="bg-dark-800 rounded-xl p-3 border border-dark-700 flex flex-col items-center">
            <span className="text-[10px] text-gray-500 uppercase font-bold">Moyens</span>
            <span className="text-xl font-bold text-yellow-500">
               {Object.values(history).filter((h: DayLog) => h.score > 40 && h.score <= 80).length}
            </span>
         </div>
         <div className="bg-dark-800 rounded-xl p-3 border border-dark-700 flex flex-col items-center">
            <span className="text-[10px] text-gray-500 uppercase font-bold">Total Focus</span>
            <span className="text-xl font-bold text-red-500">
               {Object.values(history).reduce((acc: number, h: DayLog) => acc + h.pomodoros, 0)}
            </span>
         </div>
      </div>

      {/* Details Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Habitudes du ${selectedDate?.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`}
      >
         <div className="space-y-4">
            {/* Score Header */}
            <div className="flex justify-center mb-2">
               <div className="flex flex-col items-center">
                  <div className="text-3xl font-bold text-white flex items-center gap-2">
                     {selectedHistory.score}% <Flame size={24} className="text-orange-500" />
                  </div>
                  <span className="text-xs text-gray-500 uppercase font-bold">Score journalier</span>
               </div>
            </div>

            {/* Pomodoro Stats for Day */}
            <div className="bg-dark-950 p-3 rounded-xl border border-dark-800 flex items-center justify-between">
                <span className="text-sm font-bold text-gray-400 flex items-center gap-2">
                  <Timer size={16} /> Sessions Focus
                </span>
                <span className="text-xl font-bold text-red-500">{selectedHistory.pomodoros}</span>
            </div>

            {/* Habits List */}
            {selectedHabits.length > 0 ? (
                <div className="space-y-2">
                {selectedHabits.map((habit, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-dark-950 border border-dark-800 rounded-xl">
                        <div className="flex items-center gap-3">
                        <div className={`
                            w-8 h-8 rounded-full flex items-center justify-center border-2
                            ${habit.status === 'completed' ? 'bg-green-500/10 border-green-500 text-green-500' : ''}
                            ${habit.status === 'missed' ? 'bg-red-500/10 border-red-500 text-red-500' : ''}
                            ${habit.status === 'skipped' ? 'bg-gray-500/10 border-gray-500 text-gray-500' : ''}
                        `}>
                            {habit.status === 'completed' && <CheckCircle size={16} />}
                            {habit.status === 'missed' && <XCircle size={16} />}
                            {habit.status === 'skipped' && <MinusCircle size={16} />}
                        </div>
                        <div>
                            <div className={`text-sm font-bold ${habit.status === 'skipped' ? 'text-gray-500 line-through' : 'text-white'}`}>
                                {habit.title}
                            </div>
                            {habit.time && <div className="text-[10px] text-gray-500">{habit.time}</div>}
                        </div>
                        </div>
                        <span className="text-[10px] font-bold uppercase text-gray-600">
                        {habit.status === 'completed' ? 'Fait' : habit.status === 'missed' ? 'Manqué' : 'Sauté'}
                        </span>
                    </div>
                ))}
                </div>
            ) : (
                <div className="text-center py-6 text-gray-500 text-sm italic">
                    Aucune donnée pour ce jour.
                </div>
            )}

            <Button fullWidth onClick={() => setIsModalOpen(false)}>Fermer</Button>
         </div>
      </Modal>

    </div>
  );
};
