import fs from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import { getLeagueData, LEAGUES, thTeam, type Match, type Row } from './football';
import { getRosters, type Team } from './football-xi';

// 경기 프리뷰(/football/match/<id>/)·팀(/football/team/<slug>/) 페이지용 데이터. 전부 content/live/football 의 ESPN 공개 데이터에서 나옴
export type MatchEx = Match & { league: string; leagueName: string; leagueEn: string };

const NOW = () => Date.now();
// 사이트에 페이지를 만들 경기: 앞으로 10일 안 + 끝난 경기 전부(최근 7일은 리그 파일, 그 전은 archive.json).
// 예전엔 7일이 지나면 페이지가 사라져 사이트맵에 있던 주소가 404 가 됐음 (2026-12-04 수정)
const readArchive = (): Record<string, Match & { league: string }> => {
  try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'live', 'football', 'archive.json'), 'utf8')); } catch { return {}; }
};
export const allMatches = cache((): MatchEx[] => {
  const seen = new Map<string, MatchEx>();
  for (const m of Object.values(readArchive())) {
    const l = LEAGUES.find((x) => x.slug === m.league);
    if (!l || !/^[0-9]{5,12}$/.test(m.id) || m.status !== 'post') continue;
    seen.set(m.id, { ...m, league: l.slug, leagueName: l.name, leagueEn: l.en });
  }
  for (const l of LEAGUES) {
    const d = getLeagueData(l.slug);
    if (!d) continue;
    for (const m of [...d.results, ...d.fixtures]) {
      if (!/^[0-9]{5,12}$/.test(m.id)) continue;
      const t = Date.parse(m.date);
      if (!(t < NOW() + 10 * 864e5 && t > NOW() - 7 * 864e5)) continue;
      seen.set(m.id, { ...m, league: l.slug, leagueName: l.name, leagueEn: l.en });
    }
  }
  return [...seen.values()].sort((a, b) => a.date.localeCompare(b.date));
});
export const getMatch = (id: string) => allMatches().find((m) => m.id === id);

// 끝난 경기 페이지는 숫자만 바뀌는 같은 틀이라 얇다 → 끝난 지 3일이 지나면 색인 제외(noindex + 사이트맵 제외).
// 예정 경기와 막 끝난 경기(결과를 찾는 기간)만 색인. 페이지 자체는 그대로 남는다.
const RESULT_INDEX_DAYS = 3;
export const matchIndexable = (m: { status: string; date: string }) => m.status !== 'post' || Date.now() - +new Date(m.date) < RESULT_INDEX_DAYS * 86400000;

export const tableRow = (league: string, team: string): Row | undefined => getLeagueData(league)?.table.find((r) => r.team === team);

// 영문 팀명 → URL slug (Málaga → malaga, Brighton & Hove Albion → brighton-hove-albion)
export const teamSlug = (name: string) => name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export type TeamEx = Team & { league: string; leagueName: string; slug: string };
export const allTeams = cache((): TeamEx[] => {
  const r = getRosters();
  if (!r) return [];
  return LEAGUES.flatMap((l) => (r.leagues[l.slug] || []).map((t) => ({ ...t, league: l.slug, leagueName: l.name, slug: teamSlug(t.name) })));
});
export const teamByName = (name: string) => allTeams().find((t) => t.name === name);

// 팀의 최근 결과 (보관 경기 포함, 최신순)
export function formOf(team: string, limit = 5): { m: MatchEx; r: 'W' | 'D' | 'L'; gf: number; ga: number }[] {
  return allMatches()
    .filter((m) => m.status === 'post' && (m.home === team || m.away === team))
    .map((m) => {
      const home = m.home === team;
      const gf = Number(home ? m.hs : m.as), ga = Number(home ? m.as : m.hs);
      return { m, r: (gf > ga ? 'W' : gf < ga ? 'L' : 'D') as 'W' | 'D' | 'L', gf, ga };
    })
    .sort((a, b) => b.m.date.localeCompare(a.m.date))
    .slice(0, limit);
}

// 경기 전 소개문 (사실만: 순위·전적·득실. 승부 예측/도박성 표현 없음)
export function previewText(m: MatchEx): string {
  const h = tableRow(m.league, m.home), a = tableRow(m.league, m.away);
  const H = thTeam(m.home), A = thTeam(m.away);
  const one = (n: string, r: Row) => `${n} อยู่อันดับ ${r.rank} ของตาราง มี ${r.pts} คะแนน จาก ${r.p} นัด (ชนะ ${r.w} เสมอ ${r.d} แพ้ ${r.l}) ยิงได้ ${r.gf} ประตู เสีย ${r.ga} ประตู`;
  if (h && a) {
    const gap = Math.abs(h.pts - a.pts);
    const tail = gap === 0 ? `ทั้งสองทีมมีคะแนนเท่ากัน` : `${h.pts > a.pts ? H : A} นำอยู่ ${gap} คะแนน`;
    return `ก่อนเตะ ${one(H, h)} ส่วน ${one(A, a)} ${tail}`;
  }
  return `${H} พบ ${A} ในศึก${m.leagueName} ${m.venue ? `ที่ ${m.venue}` : ''}`.trim();
}

// 끝난 경기 소개문 (사실만). 표는 '지금' 순위라 "ก่อนเตะ" 라고 쓰지 않음
export function resultText(m: MatchEx): string {
  const H = thTeam(m.home), A = thTeam(m.away);
  const hs = Number(m.hs), as = Number(m.as);
  const res = hs === as ? `เสมอกัน ${m.hs}-${m.as}` : `${hs > as ? H : A} ชนะ ${Math.max(hs, as)}-${Math.min(hs, as)}`;
  const at = m.venue ? ` ที่ ${m.venue}${m.city ? ` (${m.city})` : ''}` : '';
  const goals = (m.events || []).filter((e) => e.type !== 'red' && e.player);
  const who = goals.length ? ` ผู้ทำประตู: ${goals.map((e) => `${e.player} ${e.min}${e.type === 'pen' ? ' จุดโทษ' : e.type === 'og' ? ' ทำเข้าประตูตัวเอง' : ''}`).join(', ')}` : '';
  const h = tableRow(m.league, m.home), a = tableRow(m.league, m.away);
  const now = h && a ? ` ตอนนี้ ${H} อยู่อันดับ ${h.rank} (${h.pts} คะแนน) ส่วน ${A} อยู่อันดับ ${a.rank} (${a.pts} คะแนน)` : '';
  return `${H} พบ ${A} ศึก${m.leagueName}${at} จบลงด้วย ${res}${who}${now}`;
}
