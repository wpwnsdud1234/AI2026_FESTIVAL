import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, MapPin, Sparkles } from 'lucide-react';
import { FestivalItem } from '../types';

interface CalendarViewProps {
  festivals: FestivalItem[];
  onSelectFestival: (festival: FestivalItem) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ festivals, onSelectFestival }) => {
  // Current month view state (Default to October 2026 or current date)
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [currentMonth, setCurrentMonth] = useState<number>(10); // 1-12
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  // Helper to generate calendar grid for current year & month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month, 0).getDate();
  };

  const getFirstDayOfWeek = (year: number, month: number) => {
    return new Date(year, month - 1, 1).getDay(); // 0 = Sunday
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const startDayOfWeek = getFirstDayOfWeek(currentYear, currentMonth);

  const prevMonth = () => {
    if (currentMonth === 1) {
      setCurrentYear(currentYear - 1);
      setCurrentMonth(12);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
    setSelectedDay(null);
  };

  const nextMonth = () => {
    if (currentMonth === 12) {
      setCurrentYear(currentYear + 1);
      setCurrentMonth(1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
    setSelectedDay(null);
  };

  // Helper to check if a festival occurs on a specific YYYY-MM-DD
  const getFestivalsForDay = (day: number) => {
    const formattedMonth = currentMonth.toString().padStart(2, '0');
    const formattedDay = day.toString().padStart(2, '0');
    const targetDateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;

    return festivals.filter((f) => {
      if (f.startDate && f.endDate) {
        return targetDateStr >= f.startDate && targetDateStr <= f.endDate;
      }
      if (f.startDate) {
        return f.startDate === targetDateStr;
      }
      // Check dateText string for month and day
      return f.dateText.includes(`${currentMonth}월`) || f.dateText.includes(`.${formattedMonth}.`);
    });
  };

  // Active day festivals
  const dayFestivals = selectedDay ? getFestivalsForDay(selectedDay) : [];

  return (
    <div className="bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-800 shadow-xl space-y-6">
      
      {/* Calendar Month Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-2xl bg-cyan-500/10 text-cyan-400">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              {currentYear}년 {currentMonth}월 부산 축제 달력
            </h2>
            <p className="text-xs text-slate-400">
              날짜를 클릭하면 해당 일자에 진행되는 축제 목록을 확인할 수 있습니다.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={prevMonth}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700"
            title="이전 달"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <span className="text-sm font-bold text-cyan-300 px-3 py-1 rounded-lg bg-slate-800 border border-slate-700">
            {currentYear}.{currentMonth.toString().padStart(2, '0')}
          </span>

          <button
            onClick={nextMonth}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700"
            title="다음 달"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Days of Week Header */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs font-bold text-slate-400">
        <div className="py-2 text-rose-400">일</div>
        <div className="py-2">월</div>
        <div className="py-2">화</div>
        <div className="py-2">수</div>
        <div className="py-2">목</div>
        <div className="py-2">금</div>
        <div className="py-2 text-sky-400">토</div>
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {/* Empty cells for padding */}
        {Array.from({ length: startDayOfWeek }).map((_, idx) => (
          <div key={`empty-${idx}`} className="h-20 sm:h-28 rounded-xl bg-slate-950/20" />
        ))}

        {/* Days cells */}
        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const day = idx + 1;
          const dayFestivalsList = getFestivalsForDay(day);
          const hasFestivals = dayFestivalsList.length > 0;
          const isSelected = selectedDay === day;

          return (
            <div
              key={`day-${day}`}
              onClick={() => setSelectedDay(day)}
              className={`group relative h-20 sm:h-28 p-1.5 sm:p-2 rounded-xl sm:rounded-2xl border transition-all cursor-pointer flex flex-col justify-between overflow-hidden ${
                isSelected
                  ? 'bg-cyan-950/60 border-cyan-400 shadow-lg shadow-cyan-500/20'
                  : hasFestivals
                  ? 'bg-slate-800/90 hover:bg-slate-800 border-slate-700/80 hover:border-cyan-500/50'
                  : 'bg-slate-950/40 border-slate-800/50 text-slate-500 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs sm:text-sm font-bold ${
                    isSelected
                      ? 'text-cyan-300'
                      : hasFestivals
                      ? 'text-white'
                      : 'text-slate-500'
                  }`}
                >
                  {day}
                </span>

                {hasFestivals && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-cyan-500 text-slate-950 font-extrabold">
                    {dayFestivalsList.length}개
                  </span>
                )}
              </div>

              {/* Badges preview inside cell */}
              <div className="space-y-1 overflow-hidden">
                {dayFestivalsList.slice(0, 2).map((f) => (
                  <div
                    key={f.id}
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-200 truncate border border-cyan-800/60"
                  >
                    {f.title}
                  </div>
                ))}
                {dayFestivalsList.length > 2 && (
                  <div className="text-[9px] text-cyan-400 font-bold text-right">
                    +{dayFestivalsList.length - 2}개 더보기
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Day Festival List Detail Box */}
      {selectedDay && (
        <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-slate-800/90 border border-cyan-500/40 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-700 pb-3">
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <span>
                {currentYear}년 {currentMonth}월 {selectedDay}일 축제 ({dayFestivals.length}건)
              </span>
            </h3>
            <button
              onClick={() => setSelectedDay(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              닫기 ✕
            </button>
          </div>

          {dayFestivals.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">
              선택한 날짜에 등록된 축제가 없습니다.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {dayFestivals.map((f) => (
                <div
                  key={f.id}
                  onClick={() => onSelectFestival(f)}
                  className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-950 border border-slate-700 hover:border-cyan-400 transition-all cursor-pointer flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold">
                      📍 {f.gugun}
                    </span>
                    <h4 className="text-sm font-bold text-white line-clamp-1">{f.title}</h4>
                    <p className="text-xs text-slate-400 flex items-center space-x-1">
                      <MapPin className="w-3 h-3 text-slate-500" />
                      <span className="line-clamp-1">{f.place || f.address}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
