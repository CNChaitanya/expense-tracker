import React from 'react';
import { useStreaks } from '../hooks/useStreaks';
import { Flame } from 'lucide-react';

export const StreakCounter: React.FC = () => {
  const streak = useStreaks();

  if (streak === 0) return null;

  return (
    <div className="glass-card px-4 py-2 rounded-xl flex items-center gap-2 text-orange-500 font-bold">
      <Flame size={20} className="animate-pulse" fill="currentColor" />
      <span>{streak} Day Streak!</span>
    </div>
  );
};
