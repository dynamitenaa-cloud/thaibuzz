import type { Metadata } from 'next';
import { SITE } from '@/lib/site';
import { og } from '@/lib/og';
import JsonLd from '@/components/JsonLd';

export const dynamic = 'force-static';

const URL_PATH = '/lottery/schedule-2570/';
const TITLE = 'หวยงวดนี้ออกวันไหน: เลื่อนเป็น 17 ธ.ค. 2569 และ 2 ม.ค. 2570';
const DESC = 'สำนักงานสลากฯ เลื่อนงวด 16 ธันวาคม 2569 ไปออกวันที่ 17 ธันวาคม และงวดปีใหม่ออกวันเสาร์ที่ 2 มกราคม 2570';

export const metadata: Metadata = { title: TITLE, description: DESC, alternates: { canonical: URL_PATH }, openGraph: og(URL_PATH, TITLE, { description: DESC }) };

export default function Page() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
        { '@type': 'WebPage', name: TITLE, url: `${SITE.url}${URL_PATH}`, dateModified: '2026-12-09', isPartOf: { '@id': `${SITE.url}/#web` } },
        { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'หน้าแรก', item: SITE.url }, { '@type': 'ListItem', position: 2, name: 'ตรวจหวย', item: `${SITE.url}/lottery/` }, { '@type': 'ListItem', position: 3, name: 'วันออกรางวัล', item: `${SITE.url}${URL_PATH}` }] },
      ] }} />
      <div className="doc">
        <nav className="crumbs" aria-label="breadcrumb"><ol><li><a href="/">หน้าแรก</a></li><li><a href="/lottery/">ตรวจหวย</a></li><li>วันออกรางวัล</li></ol></nav>
        <h1>หวยออกวันไหน ช่วงธันวาคม 2569 – มกราคม 2570</h1>
        <p className="disc">อัปเดตล่าสุด 9 ธันวาคม 2569</p>
        <p className="lede">สำนักงานสลากกินแบ่งรัฐบาลประกาศเลื่อนวันออกรางวัล 2 งวด (ประกาศเมื่อ 13 ตุลาคม 2569)</p>
        <table>
          <thead><tr><th>งวด</th><th>ออกรางวัลจริง</th><th>เหตุผล</th></tr></thead>
          <tbody>
            <tr><td>16 ธันวาคม 2569</td><td><b>พฤหัสบดี 17 ธันวาคม 2569</b></td><td>วันที่ 16 มีพระราชพิธีถวายพระเพลิงพระบรมศพ สมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ พระบรมราชชนนีพันปีหลวง</td></tr>
            <tr><td>งวดปีใหม่ (1 มกราคม 2570)</td><td><b>เสาร์ 2 มกราคม 2570</b></td><td>วันที่ 1 มกราคมเป็นวันขึ้นปีใหม่</td></tr>
          </tbody>
        </table>
        <p>ทั้งสองงวดออกรางวัลที่อาคารออกรางวัล สำนักงานสลากกินแบ่งรัฐบาล ถนนนนทบุรี ตามเดิม ถ่ายทอดสดตั้งแต่ประมาณ 14.30 น.</p>
        <h2>งวดอื่นในปี 2570</h2>
        <p>ตามปกติสลากกินแบ่งรัฐบาลออกรางวัลวันที่ 1 และ 16 ของทุกเดือน แต่บางงวดเลื่อนได้ตามประกาศของสำนักงานสลากฯ หน้านี้ใส่เฉพาะการเลื่อนที่ประกาศแล้ว</p>
        <p><a href="/lottery/">ตรวจผลสลากงวดล่าสุด</a> · <a href="/holidays/2570/">วันหยุดธนาคาร 2570</a></p>
        <h2 lang="en">When is the next Thai lottery draw?</h2>
        <p lang="en">The 16 December 2026 draw moves to Thursday 17 December, and the New Year draw is held on Saturday 2 January 2027.</p>
        <p>ที่มา: <a href="https://www.dailynews.co.th/news/6270047/" rel="noopener" target="_blank">เดลินิวส์</a> · <a href="https://www.thairath.co.th/news/local/2966064" rel="noopener" target="_blank">ไทยรัฐ</a> (ตรวจสอบเมื่อ 9 ธ.ค. 2569)</p>
      </div>
    </>
  );
}
