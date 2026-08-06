import React from 'react';
import { Calendar, MapPin, Tag, Clock, RotateCcw, Filter } from 'lucide-react';
import { BUSAN_DISTRICTS, FESTIVAL_CATEGORIES } from '../data/busanFestivals';

interface FilterBarProps {
  selectedGugun: string;
  setSelectedGugun: (gugun: string) => void;
  selectedMonth: number | 'ALL';
  setSelectedMonth: (month: number | 'ALL') => void;
  selectedStatus: 'ALL' | 'ongoing' | 'upcoming' | 'ended';
  setSelectedStatus: (status: 'ALL' | 'ongoing' | 'upcoming' | 'ended') => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  startDate: string;
  setStartDate: (date: string) => void;
  endDate: string;
  setEndDate: (date: string) => void;
  onReset: () => void;
  totalFilteredCount: number;
  districtCounts: Record<string, number>;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  selectedGugun,
  setSelectedGugun,
  selectedMonth,
  setSelectedMonth,
  selectedStatus,
  setSelectedStatus,
  selectedCategory,
  setSelectedCategory,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  onReset,
  totalFilteredCount,
  districtCounts
}) => {
  const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  const hasActiveFilters =
    selectedGugun !== '전체' ||
    selectedMonth !== 'ALL' ||
    selectedStatus !== 'ALL' ||
    selectedCategory !== '전체' ||
    Boolean(startDate) ||
    Boolean(endDate);

  return (
    <div className="bg-slate-900 border-b border-slate-800 py-4 px-4 sm:px-6 lg:px-8 text-slate-100">
      <div className="max-w-7xl mx-auto space-y-4">

        {/* 1. 지역별 (District Filter) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-cyan-400 tracking-wider uppercase">
            <span className="flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>부산 구·군 지역별 조회</span>
            </span>
            <span className="text-slate-400 font-normal">
              총 <span className="text-white font-bold">{totalFilteredCount}</span>개 축제 검색됨
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none text-xs sm:text-sm">
            {BUSAN_DISTRICTS.map((gugun) => {
              const isSelected = selectedGugun === gugun;
              const count = districtCounts[gugun] || 0;
              return (
                <button
                  key={gugun}
                  onClick={() => setSelectedGugun(gugun)}
                  className={`flex-shrink-0 flex items-center space-x-1 px-3 py-1.5 rounded-full transition-all border ${
                    isSelected
                      ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-400 shadow-md shadow-cyan-500/20'
                      : 'bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border-slate-700/60'
                  }`}
                >
                  <span>{gugun}</span>
                  {gugun !== '전체' && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        isSelected
                          ? 'bg-slate-900 text-cyan-300'
                          : 'bg-slate-700 text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. 날짜별/월별 & 상태 필터 */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-800/80">
          
          {/* 월별 선택 */}
          <div className="md:col-span-6 space-y-1.5">
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-cyan-400">
              <Calendar className="w-3.5 h-3.5" />
              <span>개최 월별 조회 (Month)</span>
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
              <button
                onClick={() => setSelectedMonth('ALL')}
                className={`px-2.5 py-1 rounded-lg border font-medium flex-shrink-0 transition-all ${
                  selectedMonth === 'ALL'
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                전체 월
              </button>
              {months.map((m) => {
                const isSelected = selectedMonth === m;
                return (
                  <button
                    key={m}
                    onClick={() => setSelectedMonth(m)}
                    className={`px-2.5 py-1 rounded-lg border font-medium flex-shrink-0 transition-all ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    {m}월
                  </button>
                );
              })}
            </div>
          </div>

          {/* 진행 상태 필터 */}
          <div className="md:col-span-3 space-y-1.5">
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-cyan-400">
              <Clock className="w-3.5 h-3.5" />
              <span>진행 상태 (Status)</span>
            </div>
            <div className="flex items-center gap-1 text-xs">
              <button
                onClick={() => setSelectedStatus('ALL')}
                className={`px-2.5 py-1 rounded-lg border font-medium transition-all ${
                  selectedStatus === 'ALL'
                    ? 'bg-slate-100 text-slate-900 border-white'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                전체
              </button>
              <button
                onClick={() => setSelectedStatus('ongoing')}
                className={`px-2.5 py-1 rounded-lg border font-medium transition-all ${
                  selectedStatus === 'ongoing'
                    ? 'bg-emerald-500 text-slate-950 font-bold border-emerald-400'
                    : 'bg-slate-800 text-emerald-400 border-slate-700 hover:bg-slate-700'
                }`}
              >
                🟢 진행중
              </button>
              <button
                onClick={() => setSelectedStatus('upcoming')}
                className={`px-2.5 py-1 rounded-lg border font-medium transition-all ${
                  selectedStatus === 'upcoming'
                    ? 'bg-sky-500 text-slate-950 font-bold border-sky-400'
                    : 'bg-slate-800 text-sky-400 border-slate-700 hover:bg-slate-700'
                }`}
              >
                🔵 개최예정
              </button>
            </div>
          </div>

          {/* 기간 직접 지정 날짜 피커 */}
          <div className="md:col-span-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-cyan-400">
              <span className="flex items-center space-x-1.5">
                <Filter className="w-3.5 h-3.5" />
                <span>날짜 검색</span>
              </span>
              {hasActiveFilters && (
                <button
                  onClick={onReset}
                  className="flex items-center space-x-1 text-[11px] text-rose-400 hover:text-rose-300 underline"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>필터 초기화</span>
                </button>
              )}
            </div>
            <div className="flex items-center space-x-1 text-xs">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />
              <span className="text-slate-500">~</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />
            </div>
          </div>

        </div>

        {/* 3. 카테고리 태그 */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 text-xs">
          <span className="text-slate-500 text-[11px] font-medium flex items-center space-x-1 flex-shrink-0">
            <Tag className="w-3 h-3 text-cyan-400" />
            <span>테마:</span>
          </span>
          {FESTIVAL_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-0.5 rounded-md transition-all flex-shrink-0 ${
                  isSelected
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                    : 'bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

      </div>
    </div>
  );
};
