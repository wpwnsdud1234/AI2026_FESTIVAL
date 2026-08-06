export interface FestivalItem {
  id: string;
  title: string;
  subtitle?: string;
  gugun: string; // District name e.g. "해운대구", "수영구"
  address: string;
  place: string;
  dateText: string;
  startDate?: string; // YYYY-MM-DD
  endDate?: string;   // YYYY-MM-DD
  status: 'ongoing' | 'upcoming' | 'ended';
  timeInfo?: string;
  feeInfo?: string;
  contact?: string;
  homepage?: string;
  imageUrl?: string;
  thumbUrl?: string;
  description: string;
  lat?: number;
  lng?: number;
  category?: string; // e.g., "문화예술", "해양/불꽃", "음식/먹거리", "역사/전통", "음악/공연"
  tags?: string[];
}

export interface BusanDistrict {
  id: string;
  name: string;
  code: string;
  count?: number;
}

export interface FestivalFilter {
  gugun: string; // "ALL" or specific district e.g. "해운대구"
  dateRange: {
    start: string; // YYYY-MM-DD
    end: string;   // YYYY-MM-DD
  };
  status: 'ALL' | 'ongoing' | 'upcoming' | 'ended';
  month: number | 'ALL'; // 1-12 or 'ALL'
  category: string; // "ALL" or specific category
  searchQuery: string;
  sort: 'date' | 'title' | 'popular';
}

export interface ApiResponse {
  success: boolean;
  totalCount: number;
  pageNo: number;
  numOfRows: number;
  items: FestivalItem[];
  districts: string[];
  categories: string[];
  source: 'api' | 'fallback';
  message?: string;
}
