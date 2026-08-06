import { FALLBACK_FESTIVALS, BUSAN_DISTRICTS, FESTIVAL_CATEGORIES } from './busanFestivals';
import { FestivalItem, ApiResponse } from '../types';

export function parseFestivalDates(dateStr: string | undefined): { startDate?: string; endDate?: string } {
  if (!dateStr) return {};
  
  const matches = dateStr.match(/\b(20\d{2})[. /-](0[1-9]|1[0-2])[. /-](0[1-9]|[12]\d|3[01])\b/g);
  if (matches && matches.length >= 2) {
    return {
      startDate: matches[0].replace(/[/.]/g, '-'),
      endDate: matches[1].replace(/[/.]/g, '-')
    };
  } else if (matches && matches.length === 1) {
    const formatted = matches[0].replace(/[/.]/g, '-');
    return {
      startDate: formatted,
      endDate: formatted
    };
  }
  return {};
}

export function getFestivalStatus(startDate?: string, endDate?: string): 'ongoing' | 'upcoming' | 'ended' {
  const today = new Date().toISOString().split('T')[0];
  if (!startDate && !endDate) return 'upcoming';
  if (startDate && startDate > today) return 'upcoming';
  if (endDate && endDate < today) return 'ended';
  return 'ongoing';
}

export function normalizeApiItem(raw: any, index: number): FestivalItem {
  const title = raw.TITLE || raw.MAIN_TITLE || '부산 축제';
  const dateText = raw.USAGE_DAY || raw.MIDDLE_SIZE_RM1 || raw.USAGE_DAY_WEEK_AND_TIME || '일정 문의';
  const { startDate, endDate } = parseFestivalDates(dateText);
  const status = getFestivalStatus(startDate, endDate);

  let category = '문화/예술';
  const textContent = `${title} ${raw.ITEMCNTNTS || ''}`;
  if (/불꽃|야경|빛|드론/.test(textContent)) category = '불꽃/야경';
  else if (/바다|해수욕장|해양|모래|포구|항구/.test(textContent)) category = '해양/해변';
  else if (/영화|영상|BIFF/.test(textContent)) category = '영화/영상';
  else if (/음악|록|공연|콘서트|가요|재즈|힙합/.test(textContent)) category = '음악/공연';
  else if (/역사|전통|읍성|조선|문화재|유래/.test(textContent)) category = '역사/전통';
  else if (/먹거리|수산물|맥주|파전|멸치|회|시장|자갈치/.test(textContent)) category = '음식/먹거리';
  else if (/꽃|생태|자연|공원|유채/.test(textContent)) category = '생태/자연';

  let lat = raw.LAT ? parseFloat(raw.LAT) : undefined;
  let lng = raw.LNG ? parseFloat(raw.LNG) : undefined;

  if (!lat && raw.GNG_CS) {
    const parts = raw.GNG_CS.split(',').map((p: string) => parseFloat(p.trim()));
    if (parts.length >= 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      lat = parts[0];
      lng = parts[1];
    }
  }

  return {
    id: String(raw.UC_SEQ || `api-${index + 1}`),
    title,
    subtitle: raw.SUBTITLE || raw.MAIN_PLACE || '',
    gugun: raw.GUGUN_NM || '부산전체',
    address: raw.ADDR1 ? `${raw.ADDR1} ${raw.ADDR2 || ''}`.trim() : '부산광역시',
    place: raw.MAIN_PLACE || raw.ADDR1 || '상세 장소 참조',
    dateText,
    startDate,
    endDate,
    status,
    timeInfo: raw.USAGE_DAY_WEEK_AND_TIME || '',
    feeInfo: raw.USAGE_AMOUNT || '무료 또는 홈페이지 참조',
    contact: raw.CNTCT || '',
    homepage: raw.HOMEPAGE_URL || '',
    imageUrl: raw.MAIN_IMG_NORMAL || raw.MAIN_IMG_THUMB || undefined,
    thumbUrl: raw.MAIN_IMG_THUMB || raw.MAIN_IMG_NORMAL || undefined,
    description: raw.ITEMCNTNTS || `${title}에 대한 상세 정보는 공식 홈페이지 및 문의처를 확인해주세요.`,
    lat,
    lng,
    category,
    tags: [raw.GUGUN_NM || '부산', category, '축제'].filter(Boolean)
  };
}

export async function handleFestivalsQuery(query: Record<string, any>): Promise<ApiResponse> {
  const pageNo = parseInt((query.pageNo as string) || '1', 10);
  const numOfRows = parseInt((query.numOfRows as string) || '100', 10);
  const gugunFilter = query.gugun as string;
  const monthFilter = query.month as string;
  const statusFilter = query.status as string;
  const searchQuery = ((query.search as string) || '').toLowerCase().trim();

  const serviceKey =
    process.env.BUSAN_FESTIVAL_SERVICE_KEY ||
    process.env.VITE_BUSAN_FESTIVAL_SERVICE_KEY ||
    '%2B1K5ODMu%2Bdj3OYnPmk6yhdrsJ1lOXWtdVixA1x8HzCjABonU19sucgTfENyIt6GSjBH82oAXl231iPir%2BGfR4A%3D%3D';

  let items: FestivalItem[] = [];
  let source: 'api' | 'fallback' = 'fallback';
  let message = '';

  try {
    const rawKey = serviceKey;
    const decodedKey = decodeURIComponent(serviceKey);

    const apiUrl = `https://apis.data.go.kr/6260000/FestivalService/getFestivalKr?serviceKey=${rawKey}&pageNo=${pageNo}&numOfRows=${numOfRows}&resultType=json`;

    const response = await fetch(apiUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(6000)
    });

    if (response.ok) {
      const json = await response.json();
      const rawItems = json?.getFestivalKr?.item;
      if (Array.isArray(rawItems) && rawItems.length > 0) {
        items = rawItems.map((item: any, idx: number) => normalizeApiItem(item, idx));
        source = 'api';
        message = '공공데이터포털(apis.data.go.kr) 실시간 데이터를 가져왔습니다.';
      } else {
        const retryUrl = `https://apis.data.go.kr/6260000/FestivalService/getFestivalKr?serviceKey=${encodeURIComponent(
          decodedKey
        )}&pageNo=${pageNo}&numOfRows=${numOfRows}&resultType=json`;
        const retryResp = await fetch(retryUrl, { signal: AbortSignal.timeout(5000) });
        if (retryResp.ok) {
          const retryJson = await retryResp.json();
          const retryItems = retryJson?.getFestivalKr?.item;
          if (Array.isArray(retryItems) && retryItems.length > 0) {
            items = retryItems.map((item: any, idx: number) => normalizeApiItem(item, idx));
            source = 'api';
            message = '공공데이터포털 실시간 데이터 수신 완료.';
          }
        }
      }
    }
  } catch (err: any) {
    console.warn('API Fetch failed, using cached fallback dataset:', err?.message || err);
  }

  if (items.length === 0) {
    items = [...FALLBACK_FESTIVALS];
    source = 'fallback';
    message = '공공데이터 API 연결 확인 중입니다. 고품질 부산 주요 축제 목록을 제공합니다.';
  }

  let filtered = items;

  if (gugunFilter && gugunFilter !== '전체' && gugunFilter !== 'ALL') {
    filtered = filtered.filter((item) => item.gugun.includes(gugunFilter) || gugunFilter.includes(item.gugun));
  }

  if (monthFilter && monthFilter !== '전체' && monthFilter !== 'ALL') {
    const targetMonth = parseInt(monthFilter, 10);
    if (!isNaN(targetMonth)) {
      filtered = filtered.filter((item) => {
        if (item.startDate) {
          const m = new Date(item.startDate).getMonth() + 1;
          if (m === targetMonth) return true;
        }
        if (item.endDate) {
          const m = new Date(item.endDate).getMonth() + 1;
          if (m === targetMonth) return true;
        }
        return (
          item.dateText.includes(`${targetMonth}월`) ||
          item.dateText.includes(`.${targetMonth.toString().padStart(2, '0')}.`)
        );
      });
    }
  }

  if (statusFilter && statusFilter !== 'ALL') {
    filtered = filtered.filter((item) => item.status === statusFilter);
  }

  if (searchQuery) {
    filtered = filtered.filter(
      (item) =>
        item.title.toLowerCase().includes(searchQuery) ||
        item.gugun.toLowerCase().includes(searchQuery) ||
        item.place.toLowerCase().includes(searchQuery) ||
        item.description.toLowerCase().includes(searchQuery) ||
        (item.tags && item.tags.some((t) => t.toLowerCase().includes(searchQuery)))
    );
  }

  return {
    success: true,
    totalCount: filtered.length,
    pageNo,
    numOfRows,
    items: filtered,
    districts: BUSAN_DISTRICTS,
    categories: FESTIVAL_CATEGORIES,
    source,
    message
  };
}
