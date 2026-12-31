import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

// Plain-text brief for answer engines. No numbers are hard-coded; it only points to the live sections.
export function GET() {
  const u = SITE.url;
  const body = `# ThaiBuzz

> Thai-language news site: Thai and Korean entertainment, K-pop and series, plus daily utility pages (Thai government lottery results, gold prices, weather, football fixtures and results). Articles cite their original sources and show their publish date.

## Sections
- [Latest articles](${u}/)
- [Lottery results (Thai government lottery)](${u}/lottery/)
- [Gold price](${u}/gold/)
- [Weather](${u}/weather/)
- [Football](${u}/football/)
- [Premier League table and fixtures](${u}/football/premier-league/)
- [La Liga](${u}/football/laliga/) · [Serie A](${u}/football/serie-a/) · [Bundesliga](${u}/football/bundesliga/) · [UEFA Champions League](${u}/football/ucl/)
- [Thai bank holidays 2570 (2027)](${u}/holidays/2570/)
- [Can foreigners buy Thai lottery tickets? (English)](${u}/lottery/foreigners/)
- [Thai lottery draw dates 2027 (Thai)](${u}/lottery/schedule-2570/)
- [PM2.5 guide](${u}/pm25-guide/)
- [Khon La Khrueng / Thai Chuay Thai Plus co-payment scheme status (Thai)](${u}/khon-la-khrueng/)
- [Ask the Korean editor (reader Q&A)](${u}/ask/)
- [People and series hubs](${u}/hub/)
- [Editorial policy](${u}/editorial-policy/)
- [About](${u}/about/)
- [Contact](${u}/contact/)

## Notes
- Pages are in Thai. Every article lists its source links.
- Utility pages (lottery, gold, weather, football) show their own last-updated time; use the page itself for current numbers.
- RSS: ${u}/feed.xml
- Sitemap: ${u}/sitemap.xml
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
