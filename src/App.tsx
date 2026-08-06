import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { FestivalCard } from './components/FestivalCard';
import { FestivalModal } from './components/FestivalModal';
import { CalendarView } from './components/CalendarView';
import { MapView } from './components/MapView';
import { FestivalStats } from './components/FestivalStats';
import { FestivalItem, ApiResponse } from './types';
import { FALLBACK_FESTIVALS } from './data/busanFestivals';
import { Sparkles, RefreshCw, AlertCircle, Bookmark, Compass, Filter, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [festivals, setFestivals] = useState<FestivalItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [apiSource, setApiSource] = useState<'api' | 'fallback'>('fallback');
  const [apiMessage, setApiMessage] = useState<string>('');

  // Filters
  const [selectedGugun, setSelectedGugun] = useState<string>('전체');
  const [selectedMonth, setSelectedMonth] = useState<number | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | 'ongoing' | 'upcoming' | 'ended'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'date' | 'title' | 'status'>('status');

  // View & Modal
  const [viewMode, setViewMode] = useState<'grid' | 'calendar' | 'map'>('grid');
  const [selectedFestival, setSelectedFestival] = useState<FestivalItem | null>(null);

  // Saved / Bookmarks
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('busan_festivals_saved');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);

  // Save to LocalStorage
  const handleToggleSave = useCallback((id: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const updated = exists ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('busan_festivals_saved', JSON.stringify(updated));
      } catch (e) {
        console.error('LocalStorage write error', e);
      }
      return updated;
    });
  }, []);

  // Fetch Festivals Data from Express Backend or Vercel Serverless Function
  const fetchFestivals = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/festivals?numOfRows=200');
      if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
      const data: ApiResponse = await res.json();

      if (data.success && Array.isArray(data.items) && data.items.length > 0) {
        setFestivals(data.items);
        setApiSource(data.source || 'fallback');
        setApiMessage(data.message || '');
      } else {
        throw new Error(data.message || '데이터를 불러오는데 실패했습니다.');
      }
    } catch (err: any) {
      console.error('Fetch festivals error:', err);
      setFestivals(FALLBACK_FESTIVALS);
      setApiSource('fallback');
      setApiMessage('공공데이터 API 통신 확인 중입니다. 고품질 부산 주요 축제 정보를 제공합니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFestivals();
  }, [fetchFestivals]);

  // District Counts for Badges
  const districtCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    festivals.forEach((item) => {
      if (item.gugun) {
        counts[item.gugun] = (counts[item.gugun] || 0) + 1;
      }
    });
    return counts;
  }, [festivals]);

  // Reset Filters
  const handleResetFilters = () => {
    setSelectedGugun('전체');
    setSelectedMonth('ALL');
    setSelectedStatus('ALL');
    setSelectedCategory('전체');
    setStartDate('');
    setEndDate('');
    setSearchQuery('');
    setShowSavedOnly(false);
  };

  // Filtered and Sorted Festival List
  const filteredFestivals = useMemo(() => {
    let result = [...festivals];

    // Saved Only Filter
    if (showSavedOnly) {
      result = result.filter((f) => savedIds.includes(f.id));
    }

    // District Filter
    if (selectedGugun !== '전체') {
      result = result.filter(
        (f) => f.gugun.includes(selectedGugun) || selectedGugun.includes(f.gugun)
      );
    }

    // Month Filter
    if (selectedMonth !== 'ALL') {
      const m = typeof selectedMonth === 'number' ? selectedMonth : parseInt(selectedMonth, 10);
      result = result.filter((f) => {
        if (f.startDate) {
          const monthNum = new Date(f.startDate).getMonth() + 1;
          if (monthNum === m) return true;
        }
        if (f.endDate) {
          const monthNum = new Date(f.endDate).getMonth() + 1;
          if (monthNum === m) return true;
        }
        return f.dateText.includes(`${m}월`) || f.dateText.includes(`.${m.toString().padStart(2, '0')}.`);
      });
    }

    // Status Filter
    if (selectedStatus !== 'ALL') {
      result = result.filter((f) => f.status === selectedStatus);
    }

    // Category Filter
    if (selectedCategory !== '전체') {
      result = result.filter((f) => f.category === selectedCategory);
    }

    // Date Range Filter
    if (startDate || endDate) {
      result = result.filter((f) => {
        const itemStart = f.startDate || '1970-01-01';
        const itemEnd = f.endDate || '2099-12-31';

        if (startDate && endDate) {
          return itemStart <= endDate && itemEnd >= startDate;
        }
        if (startDate) {
          return itemEnd >= startDate;
        }
        if (endDate) {
          return itemStart <= endDate;
        }
        return true;
      });
    }

    // Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (f) =>
          f.title.toLowerCase().includes(q) ||
          f.gugun.toLowerCase().includes(q) ||
          f.place.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q) ||
          (f.tags && f.tags.some((t) => t.toLowerCase().includes(q)))
      );
    }

    // Sort Order
    result.sort((a, b) => {
      if (sortBy === 'status') {
        const statusOrder = { ongoing: 0, upcoming: 1, ended: 2 };
        return statusOrder[a.status] - statusOrder[b.status];
      } else if (sortBy === 'date') {
        const dateA = a.startDate || '9999-99-99';
        const dateB = b.startDate || '9999-99-99';
        return dateA.localeCompare(dateB);
      } else {
        return a.title.localeCompare(b.title, 'ko');
      }
    });

    return result;
  }, [
    festivals,
    showSavedOnly,
    savedIds,
    selectedGugun,
    selectedMonth,
    selectedStatus,
    selectedCategory,
    startDate,
    endDate,
    searchQuery,
    sortBy
  ]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      
      {/* Header */}
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        savedCount={savedIds.length}
        showSavedOnly={showSavedOnly}
        setShowSavedOnly={setShowSavedOnly}
        viewMode={viewMode}
        setViewMode={setViewMode}
        totalCount={filteredFestivals.length}
        apiSource={apiSource}
        onRefresh={fetchFestivals}
        loading={loading}
      />

      {/* Filter Bar */}
      <FilterBar
        selectedGugun={selectedGugun}
        setSelectedGugun={setSelectedGugun}
        selectedMonth={selectedMonth}
        setSelectedMonth={setSelectedMonth}
        selectedStatus={selectedStatus}
        setSelectedStatus={setSelectedStatus}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
        onReset={handleResetFilters}
        totalFilteredCount={filteredFestivals.length}
        districtCounts={districtCounts}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* API Notification Banner */}
        {apiMessage && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 px-4 flex items-center justify-between text-xs sm:text-sm text-slate-300 shadow-sm">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
              <span>{apiMessage}</span>
            </div>
            <span className="hidden sm:inline-block text-[11px] font-mono text-slate-500">
              API KEY: %2B1K5ODMu...
            </span>
          </div>
        )}

        {/* Quick Stats Bar */}
        <FestivalStats
          festivals={festivals}
          savedCount={savedIds.length}
          selectedGugun={selectedGugun}
          setSelectedGugun={setSelectedGugun}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
        />

        {/* Sorting & Filter Summary header for Grid view */}
        {viewMode === 'grid' && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/50 p-3 sm:p-4 rounded-2xl border border-slate-800/80">
            <div className="flex items-center space-x-2 text-sm text-slate-300">
              <Compass className="w-4 h-4 text-cyan-400" />
              <span>
                <strong className="text-white">{selectedGugun}</strong> 지역 /{' '}
                <strong className="text-white">
                  {selectedMonth === 'ALL' ? '전체 월' : `${selectedMonth}월`}
                </strong> 축제
              </span>
              <span className="text-xs text-cyan-400 font-bold bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
                {filteredFestivals.length}건
              </span>
            </div>

            {/* Sort options */}
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-slate-400 font-medium">정렬:</span>
              <button
                onClick={() => setSortBy('status')}
                className={`px-2.5 py-1 rounded-lg border font-medium transition-all ${
                  sortBy === 'status'
                    ? 'bg-cyan-600 text-white border-cyan-500'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
              >
                진행상태순
              </button>
              <button
                onClick={() => setSortBy('date')}
                className={`px-2.5 py-1 rounded-lg border font-medium transition-all ${
                  sortBy === 'date'
                    ? 'bg-cyan-600 text-white border-cyan-500'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
              >
                날짜순
              </button>
              <button
                onClick={() => setSortBy('title')}
                className={`px-2.5 py-1 rounded-lg border font-medium transition-all ${
                  sortBy === 'title'
                    ? 'bg-cyan-600 text-white border-cyan-500'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
              >
                가나다순
              </button>
            </div>
          </div>
        )}

        {/* View Component Switcher */}
        {loading ? (
          <div className="py-24 text-center space-y-4">
            <RefreshCw className="w-10 h-10 text-cyan-400 animate-spin mx-auto" />
            <p className="text-sm text-slate-300 font-medium">
              부산시 공공데이터포털 축제 정보를 로딩 중입니다...
            </p>
          </div>
        ) : filteredFestivals.length === 0 ? (
          <div className="py-20 text-center bg-slate-900/60 rounded-3xl border border-slate-800 p-8 space-y-4 max-w-lg mx-auto">
            <Filter className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-lg font-bold text-white">조건에 맞는 축제가 없습니다.</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              선택한 구·군, 개최 월, 또는 날짜 필터를 조절하시거나 검색어를 변경해보세요.
            </p>
            <button
              onClick={handleResetFilters}
              className="mt-2 inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>전체 필터 초기화</span>
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          /* Grid Card View */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredFestivals.map((festival) => (
              <FestivalCard
                key={festival.id}
                festival={festival}
                isSaved={savedIds.includes(festival.id)}
                onToggleSave={handleToggleSave}
                onSelect={(f) => setSelectedFestival(f)}
              />
            ))}
          </div>
        ) : viewMode === 'calendar' ? (
          /* Calendar View */
          <CalendarView
            festivals={filteredFestivals}
            onSelectFestival={(f) => setSelectedFestival(f)}
          />
        ) : (
          /* Map View */
          <MapView
            festivals={filteredFestivals}
            onSelectFestival={(f) => setSelectedFestival(f)}
            selectedGugun={selectedGugun}
            setSelectedGugun={setSelectedGugun}
          />
        )}

      </main>

      {/* Modal View */}
      {selectedFestival && (
        <FestivalModal
          festival={selectedFestival}
          onClose={() => setSelectedFestival(null)}
          isSaved={savedIds.includes(selectedFestival.id)}
          onToggleSave={handleToggleSave}
        />
      )}

      {/* Footer */}
      <footer className="mt-12 bg-slate-900 border-t border-slate-800 text-slate-400 text-xs py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <p className="font-bold text-slate-200">
              부산광역시 축제 및 문화행사 정보 서비스 (Busan Festival Service)
            </p>
            <p className="text-slate-500">
              본 서비스는 공공데이터포털(apis.data.go.kr)의 부산광역시 축제 정보 API를 기반으로 작성되었습니다.
            </p>
          </div>
          <div className="flex items-center space-x-3 text-slate-400">
            <span className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-[11px] font-mono">
              BUSAN_FESTIVAL_SERVICE_KEY
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
