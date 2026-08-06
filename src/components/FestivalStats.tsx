import React from 'react';
import { Sparkles, Clock, Calendar, Bookmark, MapPin } from 'lucide-react';
import { FestivalItem } from '../types';

interface FestivalStatsProps {
  festivals: FestivalItem[];
  savedCount: number;
  selectedGugun: string;
  setSelectedGugun: (gugun: string) => void;
  selectedStatus: string;
  setSelectedStatus: (status: any) => void;
}

export const FestivalStats: React.FC<FestivalStatsProps> = ({
  festivals,
  savedCount,
  selectedGugun,
  setSelectedGugun,
  selectedStatus,
  setSelectedStatus
}) => {
  const ongoingCount = festivals.filter(f => f.status === 'ongoing').length;
  const upcomingCount = festivals.filter(f => f.status === 'upcoming').length;
  const endedCount = festivals.filter(f => f.status === 'ended').length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 my-6">
      
      {/* 1. Total Count */}
      <div
        onClick={() => {
          setSelectedGugun('전체');
          setSelectedStatus('ALL');
        }}
        className="cursor-pointer bg-slate-900/80 hover:bg-slate-900 p-4 rounded-2xl border border-slate-800 hover:border-cyan-500/50 transition-all flex items-center space-x-3 shadow-md"
      >
        <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xs text-slate-400 font-medium block">전체 축제</span>
          <span className="text-xl font-black text-white">{festivals.length}<span className="text-xs text-slate-400 ml-1 font-normal">건</span></span>
        </div>
      </div>

      {/* 2. Ongoing Count */}
      <div
        onClick={() => setSelectedStatus('ongoing')}
        className={`cursor-pointer p-4 rounded-2xl border transition-all flex items-center space-x-3 shadow-md ${
          selectedStatus === 'ongoing'
            ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200'
            : 'bg-slate-900/80 hover:bg-slate-900 border-slate-800 hover:border-emerald-500/50'
        }`}
      >
        <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xs text-slate-400 font-medium block">🟢 진행 중</span>
          <span className="text-xl font-black text-emerald-400">{ongoingCount}<span className="text-xs text-slate-400 ml-1 font-normal">건</span></span>
        </div>
      </div>

      {/* 3. Upcoming Count */}
      <div
        onClick={() => setSelectedStatus('upcoming')}
        className={`cursor-pointer p-4 rounded-2xl border transition-all flex items-center space-x-3 shadow-md ${
          selectedStatus === 'upcoming'
            ? 'bg-sky-950/60 border-sky-500 text-sky-200'
            : 'bg-slate-900/80 hover:bg-slate-900 border-slate-800 hover:border-sky-500/50'
        }`}
      >
        <div className="p-3 rounded-xl bg-sky-500/10 text-sky-400">
          <Calendar className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xs text-slate-400 font-medium block">🔵 개최 예정</span>
          <span className="text-xl font-black text-sky-400">{upcomingCount}<span className="text-xs text-slate-400 ml-1 font-normal">건</span></span>
        </div>
      </div>

      {/* 4. Saved Count */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 flex items-center space-x-3 shadow-md">
        <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
          <Bookmark className="w-5 h-5" />
        </div>
        <div>
          <span className="text-xs text-slate-400 font-medium block">⭐ 관심 축제</span>
          <span className="text-xl font-black text-amber-300">{savedCount}<span className="text-xs text-slate-400 ml-1 font-normal">개</span></span>
        </div>
      </div>

    </div>
  );
};
