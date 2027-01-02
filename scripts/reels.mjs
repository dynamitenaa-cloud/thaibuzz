// 새 글 → 세로 숏폼 영상 생성 → Facebook Reels 게시 (Graph API, 무료)
// 대상: .cache/new-urls.txt (run-pipeline 이 기록). 영상은 .cache/reels 에 만들고 올린 뒤 삭제 (저장소에 안 쌓음)
// `--dry` : 영상만 만들고 게시 안 함.  REELS=false 면 건너뜀
import fs from 'node:fs';
import path from 'node:path';
import { makeReel, narrationSegments, REEL_DIR } from './lib/video.mjs';
import { narrate } from './lib/tts.mjs';
import { trackUsage, overLimit } from './lib/meta-usage.mjs';
import { telegramReady, sendTelegramVideo, sendTelegramText, xIntent, youtubeReady, uploadShort, YT_DAILY_MAX } from './lib/delivery.mjs';
import { loadLedger, saveLedger, pendingSlugs, markFail, newSlugs, underDailyMax, postedToday, byTraffic, DAILY_MAX } from './lib/posted.mjs';
import { caption, questionOf } from './lib/social.mjs';

const PAGE_ID = process.env.FB_PAGE_ID;
const TOKEN = process.env.FB_PAGE_TOKEN;
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
const DRY = process.argv.includes('--dry');
const API = 'https://graph.facebook.com/v25.0';

if (process.env.REELS === 'false') { console.log('reels: REELS=false → 건너뜀'); process.exit(0); }
if (!DRY && (!PAGE_ID || !TOKEN)) { console.log('reels: FB_PAGE_ID/FB_PAGE_TOKEN 없음 → 건너뜀'); process.exit(0); }

// lib/site.ts 의 CATEGORIES 색과 동일
const CAT_COLOR = { 'บันเทิง': '#e11d48', 'ซีรีส์/หนัง': '#7c3aed', 'โซเชียล/ไวรัล': '#0ea5e9', 'ข่าวทั่วไป': '#475569', 'กีฬา': '#16a34a', 'ไลฟ์สไตล์': '#f59e0b', 'K-บันเทิง': '#0047a0' };
const hashtag = (t) => '#' + t.replace(/[^\p{L}\p{M}\p{N}]/gu, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function graph(pathname, params) {
  const r = await fetch(`${API}/${pathname}`, { method: 'POST', body: new URLSearchParams({ ...params, access_token: TOKEN }) });
  trackUsage(r);
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(JSON.stringify(j.error ?? j).slice(0, 300));
  return j;
}

async function publishReel(file, description) {
  // 1) 업로드 세션 시작
  const { video_id, upload_url } = await graph(`${PAGE_ID}/video_reels`, { upload_phase: 'start' });
  // 2) 영상 바이너리 전송
  const buf = fs.readFileSync(file);
  const up = await fetch(upload_url, { method: 'POST', headers: { Authorization: `OAuth ${TOKEN}`, offset: '0', file_size: String(buf.length) }, body: buf });
  const uj = await up.json().catch(() => ({}));
  if (!up.ok || !uj.success) throw new Error('upload: ' + JSON.stringify(uj).slice(0, 300));
  // 3) 게시
  await graph(`${PAGE_ID}/video_reels`, { upload_phase: 'finish', video_id, video_state: 'PUBLISHED', description });
  // 4) 처리 상태 확인 (최대 약 2분). 처리 중이어도 페이스북이 이어서 게시하므로 실패로 보지 않음
  for (let i = 0; i < 8; i++) {
    await sleep(15000);
    const sr = await fetch(`${API}/${video_id}?fields=status&access_token=${TOKEN}`); trackUsage(sr);
    const s = await sr.json().catch(() => ({}));
    const st = s.status?.video_status;
    if (st === 'ready' || st === 'published') return { video_id, status: st };
    if (st === 'error') throw new Error('processing error: ' + JSON.stringify(s.status).slice(0, 300));
  }
  return { video_id, status: 'processing' };
}

const fresh = newSlugs();
// 지난 실행에서 남은 영상/프레임이 캐시에 쌓이지 않게 (미리보기 mp4 는 이 실행에서 새로 만들어짐)
fs.rmSync(REEL_DIR, { recursive: true, force: true });

// ── 인스타그램 Reels (같은 영상 재사용) ──
// 페이지에 연결된 인스타 프로페셔널 계정을 자동으로 찾음. 연결이 없거나 권한이 없으면 조용히 건너뜀
async function findIgUser() {
  if (process.env.IG_REELS === 'false' || DRY) return null;
  try {
    const j = await (await fetch(`${API}/${PAGE_ID}?fields=instagram_business_account&access_token=${TOKEN}`)).json();
    return j.instagram_business_account?.id ?? null;
  } catch { return null; }
}

// 업로드형(resumable) 게시: 영상 공개 URL 없이 바이너리를 직접 전송
async function publishIgReel(igId, file, caption) {
  const c = await graph(`${igId}/media`, { media_type: 'REELS', upload_type: 'resumable', caption, share_to_feed: 'true' });
  const buf = fs.readFileSync(file);
  const uploadUrl = c.uri || `https://rupload.facebook.com/ig-api-upload/v25.0/${c.id}`;
  const up = await fetch(uploadUrl, { method: 'POST', headers: { Authorization: `OAuth ${TOKEN}`, offset: '0', file_size: String(buf.length) }, body: buf });
  const uj = await up.json().catch(() => ({}));
  if (!up.ok || uj.success === false) throw new Error('ig upload: ' + JSON.stringify(uj).slice(0, 300));
  // 인스타 쪽 처리 완료(FINISHED)까지 대기 후 게시 (최대 약 4분)
  for (let i = 0; i < 16; i++) {
    await sleep(15000);
    const sr = await fetch(`${API}/${c.id}?fields=status_code,status&access_token=${TOKEN}`); trackUsage(sr);
    const s = await sr.json().catch(() => ({}));
    if (s.status_code === 'FINISHED') {
      const pub = await graph(`${igId}/media_publish`, { creation_id: c.id });
      return pub.id;
    }
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new Error('ig processing: ' + JSON.stringify(s).slice(0, 300));
  }
  throw new Error('ig processing timeout');
}

let failed = 0;
const ledger = loadLedger(fresh);
const FORCE = process.env.FB_FORCE === 'true';
const igId = await findIgUser();
if (!DRY) console.log(igId ? `reels: 인스타그램 연결됨 (${igId})` : 'reels: 인스타그램 미연결 → 페이스북만');
// 재시도 대상은 "켜져 있는 채널" 기준으로만 (꺼진 채널 때문에 매시간 영상을 다시 만들지 않게)
const kinds = ['reel', ...(igId ? ['ig'] : []), ...(telegramReady() ? ['tg'] : []), ...(youtubeReady() ? ['yt'] : [])];
// 실험 12/26: 7일 FB 릴 상위가 복권·돈(지폐·복권달력·라오복권 252~432) → 이 주제 글을 릴 대기열 맨 앞에. 되돌리기: REELS_BOOST=''
// 실험 1/2: 1/1 21시 'เลขเด็ดงวดแรก' 릴 조회 12,722(나머지 9~632)인데 제목에 'หวย'가 없어 BOOST 밖이었음 → 복권 낱말 추가. 되돌리기: 아래 줄 끝 '|เลขเด็ด...' 삭제
const BOOST = process.env.REELS_BOOST ?? 'หวย|ธนบัตร|เงิน|ราคา|ทองคำ|ค่าไฟ|ค่าแรง|เงินเดือน|เลขเด็ด|สลาก|ลอตเตอรี่|ถูกรางวัล|รางวัลที่';
const boosted = (s) => { if (!BOOST) return 0; try { return new RegExp(BOOST).test(JSON.parse(fs.readFileSync(path.join('content', 'posts', `${s}.json`), 'utf8')).title) ? 1 : 0; } catch { return 0; } };
const slugs = DRY ? fresh : byTraffic(pendingSlugs(ledger, kinds, fresh, 'reel')).sort((a, b) => boosted(b) - boosted(a));
if (!slugs.length) { console.log('reels: 게시할 글 없음'); process.exit(0); }
for (const slug of slugs) {
  if (overLimit('reels')) break;
  // 채널별 하루 상한 (영상은 글보다 더 적게: 새 계정이 Reels 를 하루 20개씩 올리면 자동화로 보임)
  // 실험 12/25: 방콕 08시 FB 릴 평균 조회 11(다른 시간 115~259) → 이 시간엔 FB 릴만 미루고 다음 시간에 게시. 되돌리기: 기본값 '8' → ''
  // 실험 12/29: 14일 시간대표 10시 7개 평균 180 (05~09시 216~262) → 10시도 미룸. 되돌리기: '8,10' → '8'
  const fbSkip = String(process.env.REELS_FB_SKIP_HOURS ?? '8,10').split(',').map((x) => x.trim()).filter(Boolean).map(Number);
  const bkkHour = (new Date().getUTCHours() + 7) % 24;
  // 실험 12/31: 하루 상한 5개가 오전에 다 차서 저녁(18시 351·19시 248, 퇴근 뒤 시청 시간)엔 릴이 거의 없음
  // → FB 릴은 방콕 05~07시 + 18~22시에만 (오전 3·저녁 2). 되돌리기: REELS_FB_HOURS=''
  const fbHours = String(process.env.REELS_FB_HOURS ?? '5,6,7,18,19,20,21,22').split(',').map((x) => x.trim()).filter(Boolean).map(Number);
  const fbHourOk = !fbSkip.includes(bkkHour) && (!fbHours.length || fbHours.includes(bkkHour));
  const needFb = DRY || FORCE || (!ledger.reel[slug] && underDailyMax(ledger, 'reel') && fbHourOk);
  const needIg = !!igId && (FORCE || (!ledger.ig[slug] && underDailyMax(ledger, 'ig')));
  const needTg = !DRY && telegramReady() && (FORCE || !ledger.tg[slug]);
  // YouTube 무료 한도: 최근 24시간 "실제 업로드" 수(ytLog)가 YT_DAILY_MAX 미만일 때만
  // (게시 기록 ledger.yt 는 처음 만들 때 기존 글로 채워지므로 횟수 계산에 쓰면 안 됨)
  ledger.ytLog = (ledger.ytLog || []).filter((t) => Date.now() - t < 864e5);
  const ytToday = ledger.ytLog.length;
  const needYt = !DRY && youtubeReady() && (FORCE || !ledger.yt[slug]) && ytToday < YT_DAILY_MAX;
  if (!needFb && !needIg && !needTg && !needYt) { console.log(`reels: already posted → skip ${slug}`); continue; }
  const p = JSON.parse(fs.readFileSync(path.join('content', 'posts', `${slug}.json`), 'utf8'));
  if (!p.summary?.length) continue;
  let reel;
  try {
    // 태국어 음성 낭독 (실패하면 null → 무음 영상으로 그대로 게시)
    const voice = await narrate(narrationSegments(p), path.join(REEL_DIR, `${slug}-voice`));
    reel = await makeReel(p, CAT_COLOR[p.category], voice);
    fs.rmSync(path.join(REEL_DIR, `${slug}-voice`), { recursive: true, force: true });
    console.log(`reels: rendered ${slug} (${(reel.size / 1e6).toFixed(1)}MB, ${reel.duration.toFixed(1)}s, ${reel.voiced ? '음성' : '무음'})`);
  } catch (e) {
    failed++;
    if (!DRY) markFail(ledger, 'reel', slug);
    console.error(`reels: render FAILED ${slug}:`, e.message);
    continue;
  }
  if (DRY) continue;
  if (needFb) {
    try {
      const r = await publishReel(reel.file, caption(p, 'reel', `${SITE}/post/${slug}/`));
      console.log(`reels: facebook posted ${r.video_id} [${r.status}] ← ${slug}`);
      ledger.reel[slug] = Date.now(); saveLedger(ledger);
      // 실험(12/28): 페이지가 자기 릴에 질문을 첫 댓글로 단다 (댓글 0 → 대화 시작점이 보이면 답이 오는지). 실패해도 게시는 성공 처리. 되돌리기: REELS_FIRST_COMMENT=false
      if (process.env.REELS_FIRST_COMMENT !== 'false') {
        // 12/29: 토큰 권한에 pages_manage_engagement 없음(stats debug_token 확인) → 권한 받기 전까지 실패가 정상. 새 토큰 받으면 자동으로 작동
        // 12/29: video_id 로 달면 (#200) Permissions error → 릴의 게시물 ID(post_id, 없으면 PAGE_ID_video_id)로 다시 시도
        try { await graph(`${r.video_id}/comments`, { message: questionOf(p) }); console.log(`reels: first comment ok ${r.video_id}`); }
        catch (e) {
          console.error(`reels: first comment FAILED ${r.video_id}:`, e.message);
          try {
            await sleep(5000);
            const v = await (await fetch(`${API}/${r.video_id}?fields=post_id&access_token=${TOKEN}`)).json().catch(() => ({}));
            const postId = v.post_id ? (String(v.post_id).includes('_') ? v.post_id : `${PAGE_ID}_${v.post_id}`) : `${PAGE_ID}_${r.video_id}`;
            await graph(`${postId}/comments`, { message: questionOf(p) });
            console.log(`reels: first comment ok (post ${postId})`);
          } catch (e2) { console.error(`reels: first comment FAILED (post route):`, e2.message); }
        }
      }
    } catch (e) { failed++; markFail(ledger, 'reel', slug); console.error(`reels: facebook FAILED ${slug}:`, e.message); }
  }
  if (needIg) {
    try {
      // 인스타 캡션의 링크는 클릭이 안 됨 → 프로필 링크 안내 + 주소 텍스트
      const id = await publishIgReel(igId, reel.file, caption(p, 'instagram', `${SITE}/post/${slug}/`));
      console.log(`reels: instagram posted ${id} ← ${slug}`);
      ledger.ig[slug] = Date.now(); saveLedger(ledger);
    } catch (e) { failed++; markFail(ledger, 'reel', slug); console.error(`reels: instagram FAILED ${slug}:`, e.message); }
  }
  if (needTg) {
    try {
      // 기본: 글 알림만 (제목·링크·🆔). 영상은 하루 한 번 조회수 상위만 tiktok-picks.mjs 가 보냄 (TELEGRAM_ALL_REELS=true 면 예전처럼 전부 전송)
      // 🆔 줄: 이 메시지에 답장하면 editor-notes.mjs 가 해당 글에 편집자 노트로 붙임
      const note = `🆔 ${slug}
💬 이 메시지에 답장하면 글에 '🇰🇷 한국인 편집자의 시선'으로 붙습니다 (한국어 OK, 사실만)`;
      if (process.env.TELEGRAM_ALL_REELS === 'true') await sendTelegramVideo(reel.file, `📱 TikTok용 영상

${caption(p, 'tiktok')}

${note}`);
      else await sendTelegramText(`📰 ${p.title}\n${SITE}/post/${slug}/\n\n${note}`, [{ text: '𝕏 X에 바로 올리기', url: xIntent(caption(p, 'x', `${SITE}/post/${slug}/`)) }]);
      console.log(`reels: telegram sent ← ${slug}`);
      ledger.tg[slug] = Date.now(); saveLedger(ledger);
    } catch (e) { failed++; markFail(ledger, 'reel', slug); console.error(`reels: telegram FAILED ${slug}:`, e.message); }
  }
  if (needYt) {
    try {
      const id = await uploadShort(reel.file, {
        title: p.title,
        description: caption(p, 'youtube', `${SITE}/post/${slug}/`),
        tags: p.tags,
      });
      console.log(`reels: youtube uploaded ${id} ← ${slug}`);
      ledger.yt[slug] = Date.now(); ledger.ytLog.push(Date.now()); saveLedger(ledger);
    } catch (e) { failed++; markFail(ledger, 'reel', slug); console.error(`reels: youtube FAILED ${slug}:`, e.message); }
  }
  fs.rmSync(reel.file, { force: true });
}
if (failed) process.exitCode = 1;

// 사용률 기록 (Actions 로그에서 추이 확인용)
console.log(`reels: Meta API 사용률 최고 ${(await import('./lib/meta-usage.mjs')).usagePeak()}%`);
