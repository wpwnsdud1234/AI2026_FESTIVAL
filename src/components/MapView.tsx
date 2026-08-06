import React, { useState } from 'react';
import { MapPin, Sparkles, Navigation, Calendar } from 'lucide-react';
import { FestivalItem } from '../types';

interface MapViewProps {
  festivals: FestivalItem[];
  onSelectFestival: (festival: FestivalItem) => void;
  selectedGugun: string;
  setSelectedGugun: (gugun: string) => void;
}

// Map center positions for Busan districts (Approximate lat/lng for display pin placement)
const DISTRICT_COORDS: Record<string, { lat: number; lng: number; xPercent: number; yPercent: number }> = {
  '해운대구': { lat: 35.1631, lng: 129.1636, xPercent: 78, yPercent: 42 },
  '수영구': { lat: 35.1456, lng: 129.1132, xPercent: 68, yPercent: 52 },
  '중구': { lat: 35.1062, lng: 129.0326, xPercent: 48, yPercent: 72 },
  '영도구': { lat: 35.0912, lng: 129.0678, xPercent: 52, yPercent: 82 },
  '동래구': { lat: 35.2048, lng: 129.0837, xPercent: 58, yPercent: 32 },
  '부산진구': { lat: 35.1631, lng: 129.0528, xPercent: 52, yPercent: 48 },
  '금정구': { lat: 35.2431, lng: 129.0921, xPercent: 62, yPercent: 18 },
  '강서구': { lat: 35.1721, lng: 128.9482, xPercent: 22, yPercent: 52 },
  '기장군': { lat: 35.2447, lng: 129.2223, xPercent: 88, yPercent: 22 },
  '사하구': { lat: 35.1042, lng: 128.9749, xPercent: 35, yPercent: 75 },
  '남구': { lat: 35.1365, lng: 129.0842, xPercent: 62, yPercent: 62 },
  '북구': { lat: 35.1972, lng: 128.9902, xPercent: 38, yPercent: 32 },
  '연제구': { lat: 35.1762, lng: 129.0798, xPercent: 58, yPercent: 42 },
  '사상구': { lat: 35.1528, lng: 128.9912, xPercent: 38, yPercent: 52 },
  '서구': { lat: 35.0978, lng: 129.0242, xPercent: 42, yPercent: 72 },
  '동구': { lat: 35.1292, lng: 129.0452, xPercent: 48, yPercent: 62 }
};

export const MapView: React.FC<MapViewProps> = ({
  festivals,
  onSelectFestival,
  selectedGugun,
  setSelectedGugun
}) => {
  const [activeDistrict, setActiveDistrict] = useState<string>(selectedGugun !== '전체' ? selectedGugun : '해운대구');

  // Count festivals per district
  const districtFestivals = festivals.filter(
    (f) => activeDistrict === '전체' || f.gugun.includes(activeDistrict) || activeDistrict.includes(f.gugun)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Visual Interactive Map Canvas */}
      <div className="lg:col-span-7 bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-800 shadow-xl flex flex-col justify-between">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center space-x-2">
              <MapPin className="w-5 h-5 text-cyan-400" />
              <span>부산 16개 구·군 지도 탐색</span>
            </h2>
            <p className="text-xs text-slate-400">
              지도의 지역 핀을 선택하면 해당 구·군의 축제를 확인합니다.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
            {activeDistrict} ({districtFestivals.length}건)
          </span>
        </div>

        {/* Map Graphic Canvas */}
        <div className="relative my-4 aspect-[4/3] w-full bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden flex items-center justify-center">
          
          {/* Decorative Sea Gradient & Coastline Effect */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-900/30 via-slate-950 to-slate-950" />

          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-cyan-950/20 rounded-t-full blur-2xl" />

          <p className="absolute top-3 left-4 text-[11px] font-bold text-slate-500 uppercase tracking-widest">
            BUSAN METROPOLITAN CITY MAP
          </p>

          {/* District Pins */}
          {Object.entries(DISTRICT_COORDS).map(([district, pos]) => {
            const count = festivals.filter(f => f.gugun.includes(district) || district.includes(f.gugun)).length;
            const isActive = activeDistrict === district;

            return (
              <button
                key={district}
                onClick={() => {
                  setActiveDistrict(district);
                  setSelectedGugun(district);
                }}
                style={{ left: `${pos.xPercent}%`, top: `${pos.yPercent}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 group transition-all duration-300 z-10`}
              >
                <div
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-xl text-xs font-bold shadow-lg transition-all ${
                    isActive
                      ? 'bg-cyan-500 text-slate-950 scale-110 shadow-cyan-500/40 border-2 border-white'
                      : count > 0
                      ? 'bg-slate-800/90 hover:bg-slate-700 text-cyan-300 border border-cyan-500/40'
                      : 'bg-slate-900/70 text-slate-500 border border-slate-800'
                  }`}
                >
                  <span className="text-xs">📍 {district}</span>
                  {count > 0 && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                        isActive ? 'bg-slate-950 text-cyan-300' : 'bg-cyan-500/20 text-cyan-300'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick District Buttons */}
        <div className="flex flex-wrap gap-1.5 pt-2">
          {Object.keys(DISTRICT_COORDS).map((d) => (
            <button
              key={d}
              onClick={() => {
                setActiveDistrict(d);
                setSelectedGugun(d);
              }}
              className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                activeDistrict === d
                  ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-400'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

      </div>

      {/* Selected District Festival List */}
      <div className="lg:col-span-5 bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
        
        <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <span>{activeDistrict} 주요 축제 목록</span>
          </h3>
          <span className="text-xs text-slate-400 font-medium">
            총 {districtFestivals.length}개
          </span>
        </div>

        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-700">
          {districtFestivals.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <MapPin className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-sm">
                선택한 {activeDistrict} 지역에 검색된 축제가 없습니다.
              </p>
            </div>
          ) : (
            districtFestivals.map((f) => (
              <div
                key={f.id}
                onClick={() => onSelectFestival(f)}
                className="group p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/70 hover:border-cyan-500/50 transition-all cursor-pointer flex gap-3 items-center"
              >
                {/* Thumbnail */}
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-950 flex-shrink-0">
                  <img
                    src={f.thumbUrl || f.imageUrl || 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=200&q=80'}
                    alt={f.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold px-2 py-0.2 rounded bg-cyan-500/20 text-cyan-300">
                      {f.gugun}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {f.status === 'ongoing' ? '🟢 진행중' : f.status === 'upcoming' ? '🔵 개최예정' : '⚪ 종료'}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 line-clamp-1">
                    {f.title}
                  </h4>

                  <p className="text-xs text-cyan-200/80 flex items-center space-x-1">
                    <Calendar className="w-3 h-3 text-cyan-400" />
                    <span className="line-clamp-1">{f.dateText}</span>
                  </p>
                </div>

                <Navigation className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 flex-shrink-0" />
              </div>
            ))
          )}
        </div>

      </div>

    </div>
  );
};
