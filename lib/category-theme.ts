export interface CategoryVisual {
  badgeClass: string;
}

const CATEGORY_PRESETS: Record<string, CategoryVisual> = {
  workshop: {
    badgeClass: 'border-[#DDD6FE] bg-[#F5F3FF]/95 text-[#7C3AED]',
  },
  music: {
    badgeClass: 'border-[#FECDD3] bg-[#FFF1F2]/95 text-[#F43F5E]',
  },
  conference: {
    badgeClass: 'border-[#BFDBFE] bg-[#EFF6FF]/95 text-[#3B82F6]',
  },
  art: {
    badgeClass: 'border-[#FDE68A] bg-[#FEFCE8]/95 text-[#D97706]',
  },
  sport: {
    badgeClass: 'border-[#A7F3D0] bg-[#ECFDF5]/95 text-[#047857]',
  },
  food: {
    badgeClass: 'border-[#FED7AA] bg-[#FFF7ED]/95 text-[#C2410C]',
  },
  travel: {
    badgeClass: 'border-[#BFDBFE] bg-[#EFF6FF]/95 text-[#2563EB]',
  },
};

const FALLBACK_VISUALS: readonly CategoryVisual[] = [
  {
    badgeClass: 'border-[#DDD6FE] bg-[#F5F3FF]/95 text-[#7C3AED]',
  },
  {
    badgeClass: 'border-[#FECDD3] bg-[#FFF1F2]/95 text-[#F43F5E]',
  },
  {
    badgeClass: 'border-[#BFDBFE] bg-[#EFF6FF]/95 text-[#3B82F6]',
  },
  {
    badgeClass: 'border-[#FDE68A] bg-[#FEFCE8]/95 text-[#D97706]',
  },
  {
    badgeClass: 'border-[#A7F3D0] bg-[#ECFDF5]/95 text-[#047857]',
  },
];

function normalizeKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase();
}

export function getCategoryVisual(
  slug?: string | null,
  name?: string | null,
  seedId?: number,
): CategoryVisual {
  const key = normalizeKey(`${slug ?? ''} ${name ?? ''}`);

  if (
    key.includes('workshop') ||
    key.includes('ky nang') ||
    key.includes('ky-nang') ||
    key.includes('khoa hoc') ||
    key.includes('khoa-hoc') ||
    key.includes('dao tao')
  ) {
    return CATEGORY_PRESETS.workshop;
  }

  if (
    key.includes('am nhac') ||
    key.includes('am-nhac') ||
    key.includes('nhac') ||
    key.includes('music') ||
    key.includes('concert') ||
    key.includes('live')
  ) {
    return CATEGORY_PRESETS.music;
  }

  if (
    key.includes('hoi thao') ||
    key.includes('hoi-thao') ||
    key.includes('talkshow') ||
    key.includes('conference') ||
    key.includes('cong nghe') ||
    key.includes('kinh doanh')
  ) {
    return CATEGORY_PRESETS.conference;
  }

  if (
    key.includes('nghe thuat') ||
    key.includes('nghe-thuat') ||
    key.includes('trien lam') ||
    key.includes('san khau') ||
    key.includes('kich') ||
    key.includes('van hoa') ||
    key.includes('art')
  ) {
    return CATEGORY_PRESETS.art;
  }

  if (
    key.includes('the thao') ||
    key.includes('the-thao') ||
    key.includes('sport') ||
    key.includes('chay bo') ||
    key.includes('giai dau')
  ) {
    return CATEGORY_PRESETS.sport;
  }

  if (
    key.includes('am thuc') ||
    key.includes('am-thuc') ||
    key.includes('food') ||
    key.includes('le hoi')
  ) {
    return CATEGORY_PRESETS.food;
  }

  if (
    key.includes('du lich') ||
    key.includes('du-lich') ||
    key.includes('trai nghiem') ||
    key.includes('tham quan')
  ) {
    return CATEGORY_PRESETS.travel;
  }

  const idx = Math.abs(seedId ?? key.length) % FALLBACK_VISUALS.length;
  return FALLBACK_VISUALS[idx];
}
