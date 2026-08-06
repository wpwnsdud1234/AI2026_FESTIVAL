import React from 'react';
import { MapPin, Calendar, Clock, Bookmark, ExternalLink, ArrowRight, DollarSign } from 'lucide-react';
import { FestivalItem } from '../types';

interface FestivalCardProps {
  festival: FestivalItem;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onSelect: (festival: FestivalItem) => void;
}

export const FestivalCard: React.FC<FestivalCardProps> = ({
  festival,
  isSaved,
  onToggleSave,
  onSelect
}) => {
  // Default fallback image if festival has no image
  const defaultImage = 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=80';
  const displayImage = festival.imageUrl || festival.thumbUrl || defaultImage;

  const getStatusBadge = () => {
    switch (festival.status) {
      case 'ongoing':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500 text-slate-950 shadow-sm animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-950 mr-1.5"></span>
            진행중
          </span>
        );
      case 'upcoming':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-500/90 text-white shadow-sm">
            개최예정
          </span>
        );
      case 'ended':
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-700/80 text-slate-300">
            종료
          </span>
        );
    }
  };

  return (
    <div
      className="group relative bg-slate-800/90 hover:bg-slate-800 rounded-2xl overflow-hidden border border-slate-700/70 hover:border-cyan-500/50 shadow-md hover:shadow-xl hover:shadow-cyan-500/10 transition-all duration-300 flex flex-col justify-between cursor-pointer"
      onClick={() => onSelect(festival)}
    >
      <div>
        {/* Poster Image & Badges Overlay */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
          <img
            src={displayImage}
            alt={festival.title}
            onError={(e) => {
              (e.target as HTMLImageElement).src = defaultImage;
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80" />

          {/* District & Status Badges */}
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-900/90 text-cyan-300 border border-cyan-500/30 backdrop-blur-md">
              📍 {festival.gugun}
            </span>
            {getStatusBadge()}
          </div>

          {/* Bookmark Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(festival.id);
            }}
            title={isSaved ? '관심 축제 취소' : '관심 축제 저장'}
            className={`absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md transition-all shadow-md ${
              isSaved
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'bg-slate-900/70 text-slate-300 hover:text-amber-400 hover:bg-slate-900'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-slate-950' : ''}`} />
          </button>

          {/* Category Tag */}
          {festival.category && (
            <div className="absolute bottom-3 left-3">
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-900/80 text-slate-300 border border-slate-700">
                #{festival.category}
              </span>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-3">
          
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-1">
              {festival.title}
            </h3>
            {festival.subtitle && (
              <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                {festival.subtitle}
              </p>
            )}
          </div>

          {/* Info Lines */}
          <div className="space-y-1.5 text-xs text-slate-300">
            <div className="flex items-center space-x-2 text-cyan-200">
              <Calendar className="w-3.5 h-3.5 flex-shrink-0 text-cyan-400" />
              <span className="font-medium line-clamp-1">{festival.dateText}</span>
            </div>

            <div className="flex items-center space-x-2 text-slate-300">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
              <span className="line-clamp-1">{festival.place || festival.address}</span>
            </div>

            {festival.feeInfo && (
              <div className="flex items-center space-x-2 text-slate-400">
                <DollarSign className="w-3.5 h-3.5 flex-shrink-0 text-slate-400" />
                <span className="line-clamp-1">{festival.feeInfo}</span>
              </div>
            )}
          </div>

          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {festival.description}
          </p>

        </div>
      </div>

      {/* Footer Action */}
      <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-2 border-t border-slate-700/50 flex items-center justify-between text-xs font-semibold text-cyan-400 group-hover:text-cyan-300">
        <span className="flex items-center space-x-1">
          <span>상세 일정 및 위치 보기</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </span>
        {festival.homepage && (
          <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-400" />
        )}
      </div>
    </div>
  );
};
