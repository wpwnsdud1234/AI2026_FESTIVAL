import React, { useState } from 'react';
import { X, Calendar, MapPin, Phone, Globe, DollarSign, Bookmark, Share2, Navigation, Check, Clock, Info } from 'lucide-react';
import { FestivalItem } from '../types';

interface FestivalModalProps {
  festival: FestivalItem | null;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
}

export const FestivalModal: React.FC<FestivalModalProps> = ({
  festival,
  onClose,
  isSaved,
  onToggleSave
}) => {
  const [copied, setCopied] = useState(false);

  if (!festival) return null;

  const defaultImage = 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80';
  const displayImage = festival.imageUrl || festival.thumbUrl || defaultImage;

  const handleShare = () => {
    const shareText = `[부산 축제 정보] ${festival.title}\n일정: ${festival.dateText}\n장소: ${festival.place || festival.address}\n${window.location.href}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const mapSearchUrl = festival.lat && festival.lng
    ? `https://map.kakao.com/link/map/${encodeURIComponent(festival.title)},${festival.lat},${festival.lng}`
    : `https://map.naver.com/v5/search/${encodeURIComponent(festival.address || festival.place || festival.title)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-8 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-3xl max-h-[90vh] bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-y-auto text-slate-100 flex flex-col scrollbar-thin scrollbar-thumb-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-slate-950/70 text-slate-300 hover:text-white hover:bg-slate-950 transition-colors border border-slate-700"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Poster & Header Banner */}
        <div className="relative aspect-[16/9] w-full bg-slate-950 overflow-hidden">
          <img
            src={displayImage}
            alt={festival.title}
            onError={(e) => {
              (e.target as HTMLImageElement).src = defaultImage;
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />

          {/* Badges on image */}
          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 rounded-lg text-xs font-bold bg-cyan-500 text-slate-950 shadow-md">
                  📍 부산 {festival.gugun}
                </span>
                {festival.category && (
                  <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-800/90 text-cyan-300 border border-cyan-500/30">
                    #{festival.category}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">

          {/* Title & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {festival.title}
              </h2>
              {festival.subtitle && (
                <p className="text-sm text-cyan-400 font-medium mt-1">
                  {festival.subtitle}
                </p>
              )}
            </div>

            <div className="flex items-center space-x-2 flex-shrink-0">
              <button
                onClick={() => onToggleSave(festival.id)}
                className={`flex items-center space-x-1.5 px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all ${
                  isSaved
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-slate-950' : ''}`} />
                <span>{isSaved ? '저장됨' : '관심축제'}</span>
              </button>

              <button
                onClick={handleShare}
                className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs sm:text-sm transition-all"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                <span>{copied ? '복사됨!' : '공유하기'}</span>
              </button>
            </div>
          </div>

          {/* Key Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-800/60 rounded-2xl p-4 sm:p-5 border border-slate-700/60">
            
            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 mt-0.5">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-medium block">축제 기간</span>
                <span className="text-sm font-semibold text-white">{festival.dateText}</span>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 mt-0.5">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-medium block">장소 / 위치</span>
                <span className="text-sm font-semibold text-white">{festival.place || festival.address}</span>
              </div>
            </div>

            {festival.timeInfo && (
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 mt-0.5">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-medium block">운영 시간</span>
                  <span className="text-sm text-slate-200">{festival.timeInfo}</span>
                </div>
              </div>
            )}

            {festival.feeInfo && (
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 mt-0.5">
                  <DollarSign className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-medium block">입장료 / 요금</span>
                  <span className="text-sm text-slate-200">{festival.feeInfo}</span>
                </div>
              </div>
            )}

            {festival.contact && (
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 mt-0.5">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-medium block">문의처</span>
                  <a href={`tel:${festival.contact}`} className="text-sm font-semibold text-cyan-400 hover:underline">
                    {festival.contact}
                  </a>
                </div>
              </div>
            )}

            {festival.address && (
              <div className="flex items-start space-x-3">
                <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 mt-0.5">
                  <Info className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-medium block">도로명 주소</span>
                  <span className="text-xs text-slate-300">{festival.address}</span>
                </div>
              </div>
            )}

          </div>

          {/* Description Section */}
          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <span className="w-1.5 h-4 bg-cyan-400 rounded-full"></span>
              <span>축제 상세 소개</span>
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line bg-slate-950/40 p-4 rounded-xl border border-slate-800">
              {festival.description}
            </p>
          </div>

          {/* External Action Links */}
          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            <a
              href={mapSearchUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm shadow-lg shadow-cyan-600/20 transition-all"
            >
              <Navigation className="w-4 h-4" />
              <span>길찾기 및 지도 보기</span>
            </a>

            {festival.homepage && (
              <a
                href={festival.homepage.startsWith('http') ? festival.homepage : `http://${festival.homepage}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-sm transition-all"
              >
                <Globe className="w-4 h-4 text-cyan-400" />
                <span>공식 홈페이지 방문</span>
              </a>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
