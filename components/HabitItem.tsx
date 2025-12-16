
import React from 'react';
import { Check } from 'lucide-react';
import { Habit } from '../types';

interface HabitItemProps {
  habit: Habit;
  onToggle: (id: string) => void;
}

export const HabitItem: React.FC<HabitItemProps> = ({ habit, onToggle }) => {
  const handleClick = () => {
    if (navigator.vibrate) navigator.vibrate(50);
    onToggle(habit.id);
  };

  return (
    <div 
      onClick={handleClick}
      className="flex items-center justify-between bg-dark-800/50 p-4 rounded-xl border border-dark-700/50 mb-3 cursor-pointer active:bg-dark-800 transition-all duration-200 hover:border-gold-500/30 group animate-slide-up"
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div 
          className={`
            w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all duration-300 shrink-0
            ${habit.completed 
              ? 'bg-gold-500 border-gold-500 animate-elastic' 
              : 'border-gray-500 bg-transparent group-hover:border-gold-500/50'
            }
          `}
        >
          {habit.completed && <Check size={14} className="text-dark-950 stroke-[4] checkbox-draw" />}
        </div>
        
        {/* Correction : Conteneur Flex imbriqué pour largeur intrinsèque */}
        <div className="flex flex-1 min-w-0">
          <div className="relative max-w-full">
            <div className={`font-medium text-sm md:text-base transition-colors duration-500 truncate pr-1 ${habit.completed ? 'text-gray-500' : 'text-white'}`}>
              {habit.title}
            </div>
            <span 
              className={`absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-gray-500 transition-all duration-500 ease-out ${habit.completed ? 'w-full' : 'w-0'}`}
            />
          </div>
        </div>
      </div>
      
      {habit.time && (
        <span className="text-xs text-gray-500 font-mono bg-dark-950 px-2 py-1 rounded shrink-0">
          {habit.time}
        </span>
      )}
    </div>
  );
};
