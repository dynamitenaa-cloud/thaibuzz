export const SITE = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || 'ThaiBuzz',
  tagline: 'ข่าวบันเทิงไทย-เกาหลี ทันกระแส',
  description:
    'ThaiBuzz รวมประเด็นร้อน ข่าวบันเทิงไทย และข่าว K-pop ซีรีส์เกาหลีส่งตรงจากสื่อเกาหลี ดูแลโดยบรรณาธิการชาวเกาหลี สรุปกระชับ อ่านง่าย พร้อมอ้างอิงแหล่งข่าวต้นทาง อัปเดตตลอด 24 ชั่วโมง',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'contact@example.com',
  locale: 'th_TH',
  // 애드센스 게시자 번호 (사장 확인 2026-12-29). GitHub 변수 ADSENSE_ID 가 있으면 그 값이 우선
  adsense: process.env.NEXT_PUBLIC_ADSENSE_ID || 'ca-pub-7308941037330924',
  // 디스플레이 광고 단위의 data-ad-slot 값 (본문/목록용, 사이드바용). 없으면 자동 광고만 사용
  adsenseSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT || '',
  adsenseSlotSide: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDE || '',
  shopee: process.env.NEXT_PUBLIC_SHOPEE_AFFILIATE_ID || '',
  gaId: process.env.NEXT_PUBLIC_GA_ID || '',
  // Meta 앱 ID (공개 값): 글 하단 페이스북 댓글 플러그인. 비어 있으면 댓글창 표시 안 함
  fbAppId: process.env.NEXT_PUBLIC_FB_APP_ID || '',
  // 공식 소셜 계정 (푸터 "ติดตามเรา"). 비어 있으면 표시 안 함 — GitHub Variables 로 설정
  social: {
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || '',
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || '',
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || '',
    threads: process.env.NEXT_PUBLIC_THREADS_URL || '',
    tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL || '',
  },
  perPage: 24,
};

// slug ↔ ชื่อหมวด (ต้องตรงกับ enum ใน scripts/run-pipeline.mjs)
export const CATEGORIES = [
  { slug: 'entertainment', name: 'บันเทิง', emoji: '🎤', color: '#e11d48' },
  { slug: 'korea', name: 'K-บันเทิง', emoji: '🇰🇷', color: '#0047a0' },
  { slug: 'series', name: 'ซีรีส์/หนัง', emoji: '🎬', color: '#7c3aed' },
  { slug: 'viral', name: 'โซเชียล/ไวรัล', emoji: '📱', color: '#0ea5e9' },
  { slug: 'news', name: 'ข่าวทั่วไป', emoji: '📰', color: '#475569' },
  { slug: 'sports', name: 'กีฬา', emoji: '⚽', color: '#16a34a' },
  { slug: 'lifestyle', name: 'ไลฟ์สไตล์', emoji: '✨', color: '#f59e0b' },
] as const;

export type Category = (typeof CATEGORIES)[number];
export const categoryByName = (name: string): Category =>
  CATEGORIES.find((c) => c.name === name) ?? CATEGORIES[3];
export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
