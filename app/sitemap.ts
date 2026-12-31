import type { MetadataRoute } from 'next';
import { getPosts, getTags, isIndexable, tagSlug, INDEX_ALL, MIN_HUB_INDEX, HUB_SEARCH_MIN, postUrl } from '@/lib/posts';
import fs from 'node:fs';
import path from 'node:path';
import { CATEGORIES, SITE } from '@/lib/site';
import { editorUrl } from '@/lib/editor';
import { getQAs } from '@/lib/qa';
import { getDraws, getGold } from '@/lib/live';
import { getLeagueData, LEAGUES } from '@/lib/football';
import { allMatches, allTeams, matchIndexable } from '@/lib/football-match';
import { CITIES, getWeather } from '@/lib/weather';
import { categoryIndexable } from '@/lib/category-page';

export const dynamic = 'force-static';

// lastmod must never be in the future (match dates are fixtures, not edit times).
const NOW = new Date();
const clampPast = (d?: string | Date) => { if (!d) return undefined; const t = new Date(d); return isNaN(+t) ? undefined : t > NOW ? NOW : d; };

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const latest = posts[0]?.createdAt;
  const draws = getDraws();
  const gold = getGold();
  // tag page changes when a newer post with that tag appears; posts are sorted newest first
  const tagLatest = new Map<string, string>();
  for (const p of posts) for (const t of p.tags) { const k = tagSlug(t); if (!tagLatest.has(k)) tagLatest.set(k, p.createdAt); }
  return [
    ...(draws.length ? [{ url: `${SITE.url}/lottery/`, lastModified: draws[0].fetchedAt, changeFrequency: 'daily' as const, priority: 0.9 }, ...draws.slice(1).map((d) => ({ url: `${SITE.url}/lottery/${d.date}/`, lastModified: d.fetchedAt, priority: 0.5 }))] : []),
    { url: `${SITE.url}/football/`, changeFrequency: 'hourly' as const, priority: 0.9 },
    { url: `${SITE.url}/football/predict/`, changeFrequency: 'hourly' as const, priority: 0.8 },
    { url: `${SITE.url}/football/fan-xi/`, changeFrequency: 'daily' as const, priority: 0.7 },
    { url: `${SITE.url}/football/best11/`, changeFrequency: 'weekly' as const, priority: 0.7 },
    ...allMatches().filter(matchIndexable).map((m) => ({ url: `${SITE.url}/football/match/${m.id}/`, lastModified: clampPast(m.date), changeFrequency: 'hourly' as const, priority: m.status === 'post' ? 0.5 : 0.7 })),
    ...allTeams().map((t) => ({ url: `${SITE.url}/football/team/${t.slug}/`, changeFrequency: 'daily' as const, priority: 0.6 })),
    ...(getWeather().cities.length ? [{ url: `${SITE.url}/weather/`, lastModified: getWeather().updatedAt, changeFrequency: 'hourly' as const, priority: 0.85 }, ...CITIES.map((c) => ({ url: `${SITE.url}/weather/${c.slug}/`, lastModified: getWeather().updatedAt, changeFrequency: 'hourly' as const, priority: 0.7 }))] : []),
    ...LEAGUES.filter((l) => getLeagueData(l.slug)).map((l) => ({ url: `${SITE.url}/football/${l.slug}/`, lastModified: getLeagueData(l.slug)!.updatedAt, changeFrequency: 'hourly' as const, priority: 0.85 })),
    ...(gold.items.length ? [{ url: `${SITE.url}/gold/`, lastModified: gold.updatedAt, changeFrequency: 'hourly' as const, priority: 0.9 }] : []),
    { url: `${SITE.url}/`, lastModified: latest, changeFrequency: 'hourly', priority: 1 },
    ...CATEGORIES.filter((c) => (INDEX_ALL || c.slug === 'korea') && categoryIndexable(posts.filter((p) => p.category === c.name).length)).map((c) => ({ url: `${SITE.url}/category/${c.slug}/`, lastModified: posts.find((p) => p.category === c.name)?.createdAt, changeFrequency: 'hourly' as const, priority: 0.8 })),
    ...posts.filter(isIndexable).map((p) => ({ url: `${SITE.url}${postUrl(p)}`, lastModified: p.updatedAt ?? p.createdAt, priority: 0.7, ...(p.thumb ? { images: [`${SITE.url}${p.thumb}`] } : {}) })),
    ...[...getTags()].filter(([s, t]) => t.count >= HUB_SEARCH_MIN && (INDEX_ALL || fs.existsSync(path.join(process.cwd(), 'content', 'hubs', `${s}.json`)))).map(([s]) => ({ url: `${SITE.url}/tag/${s}/`, lastModified: tagLatest.get(s), priority: 0.4 })),
    { url: `${SITE.url}/holidays/2570/`, lastModified: '2026-12-10', priority: 0.8 },
    { url: `${SITE.url}/lottery/schedule-2570/`, lastModified: '2026-12-09', priority: 0.8 },
    { url: `${SITE.url}/lottery/foreigners/`, lastModified: '2026-12-09', priority: 0.7 },
    { url: `${SITE.url}/pm25-guide/`, lastModified: '2026-12-10', priority: 0.7 },
    { url: `${SITE.url}/khon-la-khrueng/`, lastModified: '2026-12-10', priority: 0.7 },
    { url: `${SITE.url}/hub/`, changeFrequency: 'daily' as const, priority: 0.6 },
    { url: `${SITE.url}${editorUrl()}`, lastModified: latest, priority: 0.5 },
    ...['about', ...(getQAs().length >= 3 ? ['ask'] : []), 'editorial-policy', 'privacy', 'terms', 'contact'].map((s) => ({ url: `${SITE.url}/${s}/`, priority: 0.2 })),
  ];
}
