import React from 'react';
import { Calendar, MapPin, Sparkles, Bookmark, Search, RefreshCw, Layers } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  savedCount: number;
  showSavedOnly: boolean;
  setShowSavedOnly: (val: boolean) => void;
  viewMode: 'grid' | 'calendar' | 'map';
  setViewMode: (mode: 'grid' | 'calendar' | 'map') => void;
  totalCount: number;
  apiSource: 'api' | 'fallback';
  onRefresh: () => void;
  loading: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  savedCount,
  showSavedOnly,
  setShowSavedOnly,
  viewMode,
  setViewMode,
  totalCount,
  apiSource,
  onRefresh,
  loading
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4">
          
          {/* Logo & Title */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setShowSavedOnly(false)}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center shadow-md shadow-cyan-500/20">
                <Sparkles className="w-5 h-5 text-white animate-pulse" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                    부산 축제 가이드
                  </h1>
                  <span className="hidden sm:inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    Busan Festivals
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  부산광역시 16개 구·군 실시간 축제 & 행사 정보
                </p>
              </div>
            </div>

            {/* Refresh / Source Badge for Mobile */}
            <div className="flex md:hidden items-center space-x-2">
              <button
                onClick={onRefresh}
                disabled={loading}
                title="데이터 새로고침"
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
              </button>
            </div>
          </div>

          {/* Search Input Bar */}
          <div className="flex-1 max-w-lg mx-0 md:mx-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="축제명, 장소, 구·군, 키워드 검색 (예: 불꽃, 해운대, 10월)..."
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Actions & View Controls */}
          <div className="flex items-center justify-between md:justify-end gap-2 text-xs sm:text-sm">
            
            {/* View Mode Switcher */}
            <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition-all font-medium ${
                  viewMode === 'grid'
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>카드</span>
              </button>
              
              <button
                onClick={() => setViewMode('calendar')}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition-all font-medium ${
                  viewMode === 'calendar'
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>달력</span>
              </button>

              <button
                onClick={() => setViewMode('map')}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition-all font-medium ${
                  viewMode === 'map'
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>지도</span>
              </button>
            </div>

            {/* Saved Favorites Button */}
            <button
              onClick={() => setShowSavedOnly(!showSavedOnly)}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl border font-medium transition-all ${
                showSavedOnly
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${savedCount > 0 ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span className="hidden sm:inline">관심 축제</span>
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-500/30 text-amber-200 text-xs font-bold">
                {savedCount}
              </span>
            </button>

            {/* Refresh Button Desktop */}
            <button
              onClick={onRefresh}
              disabled={loading}
              title="공공데이터 API 연결 상태 및 데이터 업데이트"
              className="hidden md:flex items-center space-x-1 px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
              <span className="text-slate-400">
                {apiSource === 'api' ? '실시간 API' : '기본 데이터'}
              </span>
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};
