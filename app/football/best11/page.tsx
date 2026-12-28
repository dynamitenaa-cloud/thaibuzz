import type { Metadata } from 'next';
import { getRosters, PLAYER_LEAGUES } from '@/lib/football-xi';
import { SITE } from '@/lib/site';
import { og } from '@/lib/og';
import { Best11 } from '@/components/Best11';
import JsonLd from '@/components/JsonLd';

export const dynamic = 'force-static';
const title = 'สร้าง BEST 11 ของคุณ เลือกนักเตะในฝัน แล้วแชร์ให้เพื่อน';
export const metadata: Metadata = {
  title,
  description: 'จัดทีม 11 คนในฝันจากนักเตะพรีเมียร์ลีก ลาลีกา เซเรีย อา บุนเดสลีกา เลือกแผน เลือกตัว (ผสมลีกได้) แล้วบันทึกเป็นรูปแชร์ลง Facebook หรือ LINE ฟรี',
  alternates: { canonical: '/football/best11/' },
  openGraph: og('/football/best11/', title),
};

export default function Page() {
  const r = getRosters();
  const leagues = PLAYER_LEAGUES.filter((l) => r?.leagues[l.slug]?.length).map((l) => ({ slug: l.slug, name: l.name }));
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'หน้าแรก', item: SITE.url }, { '@type': 'ListItem', position: 2, name: 'ตารางบอล', item: `${SITE.url}/football/` }, { '@type': 'ListItem', position: 3, name: 'BEST 11', item: `${SITE.url}/football/best11/` }] }} />
      <div className="doc fb">
        <nav className="crumbs" aria-label="breadcrumb"><ol><li><a href="/">หน้าแรก</a></li><li><a href="/football/">ตารางบอล</a></li><li>BEST 11</li></ol></nav>
        <h1>⚽ สร้าง BEST 11 ของคุณ</h1>
        <p className="lede">เลือกแผน กดที่ตำแหน่งในสนามเพื่อเลือกนักเตะ (สลับลีกเพื่อจัดทีมผสมได้) ครบ 11 คนแล้วกด “แชร์ทีมของฉัน” เพื่อได้รูปไปโพสต์ ทีมของคุณจะถูกจำไว้ในเบราว์เซอร์นี้</p>
        {leagues.length ? <Best11 leagues={leagues} /> : <p>รายชื่อนักเตะกำลังเตรียม กลับมาดูใหม่ภายหลังนะครับ</p>}
        <section>
          <h2>วิธีจัดทีม BEST 11</h2>
          <ol>
            <li>เลือกแผนการเล่น มีให้เลือก 5 แผน: 4-3-3, 4-4-2, 4-2-3-1, 3-5-2 และ 3-4-3</li>
            <li>กดที่ตำแหน่งในสนาม (ผู้รักษาประตู กองหลัง กองกลาง กองหน้า) แล้วเลือกนักเตะจากรายชื่อทีมในลีกที่เลือก</li>
            <li>สลับลีกได้ระหว่างเลือก เพื่อจัดทีมผสมจากหลายลีก</li>
            <li>ครบ 11 คนแล้วกด “แชร์ทีมของฉัน” เพื่อบันทึกเป็นรูปไปโพสต์ Facebook หรือ LINE</li>
          </ol>
          {leagues.length > 0 && (
            <>
              <h3>ลีกที่มีรายชื่อนักเตะ</h3>
              <ul>{leagues.map((l) => <li key={l.slug}>{l.name} — {r!.leagues[l.slug].length} ทีม · นักเตะ {r!.leagues[l.slug].reduce((a, t) => a + t.players.length, 0).toLocaleString('th-TH')} คน</li>)}</ul>
              {r?.updatedAt && <p className="disc">รายชื่ออัปเดตล่าสุด {new Date(r.updatedAt).toLocaleDateString('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'long', year: 'numeric' })}</p>}
            </>
          )}
          <p>ทีมที่จัดไว้จะถูกจำไว้ในเบราว์เซอร์ของคุณเท่านั้น เราไม่ได้เก็บข้อมูลทีมไว้บนเซิร์ฟเวอร์</p>
        </section>
        <p className="pm-more">เล่นต่อ: <a href="/football/predict/">🎯 ทายผลก่อนเตะ</a> · <a href="/football/fan-xi/">🏆 โหวต Fan XI ประจำสัปดาห์</a></p>
        <p className="pm-rule">ชื่อนักเตะจากข้อมูลสาธารณะของ ESPN · ThaiBuzz ไม่มีส่วนเกี่ยวข้องกับสโมสรหรือนักเตะ</p>
      </div>
    </>
  );
}
