// 새 URL 을 IndexNow 에 알림 (Bing·Yandex·Naver·Seznam 공용, 무료). 키 파일은 postbuild 가 out/<key>.txt 로 생성
import fs from 'node:fs';

const key = process.env.INDEXNOW_KEY;
const site = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
const file = '.cache/new-urls.txt';
// --static: 코드 push 배포 때 고정 안내 페이지(글이 아니라 new-urls 에 안 잡힘)를 알림
const STATIC = ['/holidays/2570/', '/lottery/', '/lottery/foreigners/', '/lottery/schedule-2570/', '/pm25-guide/', '/llms.txt'];
const isStatic = process.argv.includes('--static');
if (!key || !site || (!isStatic && !fs.existsSync(file))) process.exit(0);

const paths = isStatic ? STATIC : fs.readFileSync(file, 'utf8').split('\n').filter(Boolean);
if (!paths.length) process.exit(0);
const urlList = [...paths, '/'].map((p) => site + p);

// 네트워크 오류로 워크플로가 실패 처리되지 않게 (알림은 보조 기능)
try {
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList }),
    signal: AbortSignal.timeout(15000),
  });
  console.log(`indexnow: ${r.status} (${urlList.length} urls)`);
} catch (e) { console.warn('indexnow: 실패 (무시)', e.message); }
