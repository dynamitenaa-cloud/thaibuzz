import type { Metadata } from 'next';
import { INDEX_ALL, catOf, getTags, HUB_LABEL, hubKind, hubPosts, MIN_HUB_INDEX, HUB_SEARCH_MIN, MIN_TAG_POSTS, postUrl, tagSlug, tagUrl, thaiDate, type Post } from '@/lib/posts';
import { SITE } from '@/lib/site';
import { Listing } from '@/components/Listing';
import JsonLd from '@/components/JsonLd';
import { og } from '@/lib/og';
import fs from 'node:fs';
import path from 'node:path';

// scripts/hub-intros.mjs 가 만든 허브 소개문 (없으면 기존 화면 그대로)
type Intro = { tag: string; seoTitle: string; intro: string[]; facts: string[]; postCount: number; updatedAt: string };
const introOf = (slug: string): Intro | null => {
  try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'hubs', `${slug}.json`), 'utf8')); } catch { return null; }
};

// 인물·작품 허브 페이지 (/tag/<slug>/)
// 내용은 전부 "우리 기사에서" 만든다 (소개·타임라인·FAQ) → 실존 인물 정보를 지어내지 않음
type P = { params: Promise<{ tag: string }> };

// 설명을 155자 근처에서 자르되 단어/절 중간에서 끊지 않는다 (공백=절 끝 우선, 없으면 태국어 단어 경계)
const cutDesc = (t: string, max = 155) => {
  const a = [...t];
  if (a.length <= max) return t;
  const head = a.slice(0, max).join('');
  const sp = head.lastIndexOf(' ');
  if (sp >= 60) return head.slice(0, sp).trim();
  let out = '';
  for (const w of new Intl.Segmenter('th', { granularity: 'word' }).segment(t)) {
    if ([...(out + w.segment)].length > max) break;
    out += w.segment;
  }
  return out.trim() + '…';
};
const linkable = () => [...getTags()].filter(([, t]) => t.count >= MIN_TAG_POSTS);
const day = (iso: string) => new Date(iso).toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: '2-digit' });

export const dynamicParams = false;
export const generateStaticParams = () => {
  const keys = linkable().map(([s]) => s);
  return keys.length ? keys.map((tag) => ({ tag })) : [{ tag: '_' }];
};

function hubData(slug: string) {
  const t = getTags().get(slug);
  if (!t || t.count < MIN_TAG_POSTS) return null;
  const posts = hubPosts(slug);
  const kind = hubKind(t.tag);
  const first = posts[posts.length - 1]?.createdAt, last = posts[0]?.createdAt;
  const cats = [...new Set(posts.map((p) => catOf(p).name))];
  // 함께 자주 등장한 다른 대상 (내부 링크 → 크롤링/체류 개선)
  const co = new Map<string, number>();
  for (const p of posts) for (const x of p.tags) if (tagSlug(x) !== slug) co.set(x, (co.get(x) ?? 0) + 1);
  const related = [...co].filter(([x]) => (getTags().get(tagSlug(x))?.count ?? 0) >= MIN_TAG_POSTS).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([x]) => x);
  // 우리 기사들의 FAQ 중 이 대상에 관한 것 (중복 질문 제거)
  const name = t.tag.toLowerCase();
  const seen = new Set<string>();
  const faq = posts.flatMap((p) => p.faq.map((f) => ({ ...f, p })))
    .filter((f) => (f.q + f.a).toLowerCase().includes(name) && !seen.has(f.q) && seen.add(f.q))
    .slice(0, 6);
  return { t, posts, kind, first, last, cats, related, faq };
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { tag } = await params;
  const d = hubData(tag);
  if (!d) return { robots: { index: false } };
  const path = `/tag/${tag}/`;
  const ix = introOf(tag);
  const title = ix?.seoTitle || `${d.t.tag} ข่าวล่าสุด: รวมไทม์ไลน์และประเด็นที่ควรรู้`;
  const description = ix?.intro?.[0] ? cutDesc(ix.intro[0]) : `รวมข่าว ${d.t.tag} ล่าสุด ${d.posts.length} เรื่อง ${d.last ? `อัปเดต ${day(d.last)}` : ''} สรุปไทม์ไลน์และคำถามที่หลายคนสงสัย พร้อมแหล่งอ้างอิง`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: og(path, title, { description, ...(d.posts[0]?.thumb ? { images: [{ url: d.posts[0].thumb, width: 1200, height: 630 }] } : {}) }),
    // 글이 MIN_HUB_INDEX 개 미만이면 아직 빈약 → 색인 제외 (링크는 따라가게)
    // 소개문(content/hubs) 있는 허브만 색인 — 글 목록뿐인 허브는 얇은 페이지로 보임
    robots: d.posts.length >= HUB_SEARCH_MIN && (INDEX_ALL || ix) ? { index: true, follow: true, 'max-image-preview': 'large' as const, 'max-snippet': -1 } : { index: false, follow: true },
  };
}

export default async function Page({ params }: P) {
  const { tag } = await params;
  const d = hubData(tag);
  if (!d) return <div className="empty"><p>ไม่พบหน้านี้</p></div>;
  const latest: Post = d.posts[0];
  const url = `${SITE.url}/tag/${tag}/`;
  const ix = introOf(tag);
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage', '@id': url, url, name: `${d.t.tag} ข่าวล่าสุด`, inLanguage: 'th',
              about: { '@type': d.kind === 'person' ? 'Person' : d.kind === 'work' ? 'CreativeWork' : d.kind === 'group' ? 'Organization' : 'Thing', name: d.t.tag },
              mainEntity: { '@type': 'ItemList', itemListElement: d.posts.slice(0, 20).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.url}${postUrl(p)}`, name: p.title })) },
            },
            { '@type': 'BreadcrumbList', itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'หน้าแรก', item: SITE.url },
              { '@type': 'ListItem', position: 2, name: 'รวมคนดังและซีรีส์', item: `${SITE.url}/hub/` },
              { '@type': 'ListItem', position: 3, name: d.t.tag, item: url },
            ] },
          ],
        }}
      />
      <div className="ph">
        <nav className="crumbs" aria-label="breadcrumb"><ol><li><a href="/">หน้าแรก</a></li><li><a href="/hub/">รวมคนดังและซีรีส์</a></li><li>{d.t.tag}</li></ol></nav>
        <span className="cat">{HUB_LABEL[d.kind]}</span>
        <h1>{d.t.tag} ข่าวล่าสุด</h1>
        <p>
          รวมข่าวและประเด็นเกี่ยวกับ <b>{d.t.tag}</b> จาก {SITE.name} ทั้งหมด {d.posts.length} เรื่อง
          {d.first && d.last ? ` ตั้งแต่ ${day(d.first)} ถึง ${day(d.last)}` : ''} ในหมวด {d.cats.join(', ')}
        </p>
      </div>

      {ix && (
        <section className="hub-intro" aria-label={`เกี่ยวกับ ${d.t.tag}`}>
          {ix.intro.map((t, i) => <p key={i}>{t}</p>)}
          {ix.facts.length > 0 && (
            <div className="hub-facts">
              <h2>ข้อมูลสำคัญเกี่ยวกับ {d.t.tag}</h2>
              <ul>{ix.facts.map((f, i) => <li key={i}>{f}</li>)}</ul>
            </div>
          )}
          <small>สรุปจากข่าว {ix.postCount} เรื่องบน {SITE.name} · อัปเดต {day(ix.updatedAt)}</small>
        </section>
      )}

      <div className="hub-top">
        <section className="tldr" aria-label="ล่าสุด">
          <h2>⚡ ล่าสุดเกี่ยวกับ {d.t.tag}</h2>
          <p style={{ margin: '0 0 6px', fontWeight: 600 }}><a href={postUrl(latest)}>{latest.title}</a></p>
          <ul>{latest.summary.map((s, i) => <li key={i}>{s}</li>)}</ul>
        </section>

        <section className="hub-sec" aria-labelledby="tl">
          <h2 id="tl">ไทม์ไลน์ข่าว {d.t.tag}</h2>
          <ol className="timeline">
            {d.posts.slice(0, 12).map((p) => (
              <li key={p.slug}><b>{thaiDate(p.createdAt)}</b><a href={postUrl(p)}>{p.title}</a></li>
            ))}
          </ol>
        </section>

        {d.faq.length > 0 && (
          <section className="hub-sec faq" aria-labelledby="hfaq">
            <h2 id="hfaq">คำถามที่หลายคนสงสัยเกี่ยวกับ {d.t.tag}</h2>
            {d.faq.map((f, i) => (
              <details key={i} open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a} <a href={postUrl(f.p)} style={{ textDecoration: 'underline' }}>อ่านต่อ</a></p>
              </details>
            ))}
          </section>
        )}

        {d.related.length > 0 && (
          <section className="hub-sec" aria-labelledby="rel">
            <h2 id="rel">ที่เกี่ยวข้องกับ {d.t.tag}</h2>
            <div className="tagcloud">{d.related.map((x) => <a key={x} href={tagUrl(x)} className="chip">#{x}</a>)}</div>
          </section>
        )}
      </div>

      <h2 className="hub-list-h">ข่าวทั้งหมดเกี่ยวกับ {d.t.tag}</h2>
      {/* 허브는 /page/n/ 경로가 없으므로 전부 표시 */}
      <Listing posts={d.posts} base={`/tag/${tag}/`} page={1} all />
    </>
  );
}
