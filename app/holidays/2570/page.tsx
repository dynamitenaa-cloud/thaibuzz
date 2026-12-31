import type { Metadata } from 'next';
import { SITE } from '@/lib/site';
import { og } from '@/lib/og';
import JsonLd from '@/components/JsonLd';

export const dynamic = 'force-static';

const URL_PATH = '/holidays/2570/';
const TITLE = 'วันหยุดธนาคาร 2570 ครบ 18 วัน พร้อมวันหยุดชดเชย (Thailand Bank Holidays 2027)';
const DESC = 'ปฏิทินวันหยุดธนาคาร ปี 2570 ครบ 18 วันตามประกาศธนาคารแห่งประเทศไทย พร้อมวันหยุดชดเชย และตาราง Thailand bank holidays 2027';

// ประกาศ ธปท. ที่ 37/2569 (ลงราชกิจจานุเบกษา 25 ส.ค. 2569)
const FAQ: [string, string][] = [
  ['How many bank holidays does Thailand have in 2027?', 'Thai banks have 18 traditional holidays in 2027 (B.E. 2570) under Bank of Thailand Notification 37/2569, including substitute days.'],
  ['When is the longest bank holiday break in 2027?', 'Saturday 1 May to Tuesday 4 May (4 days). Songkran closes banks Tuesday 13 to Thursday 15 April.'],
  ['Are banks open on 31 December 2027?', 'No. Friday 31 December 2027 is a bank holiday (New Year’s Eve).'],
];

const DAYS: [string, string, string][] = [
  ['ศุกร์ 1 ม.ค.', 'วันขึ้นปีใหม่', 'Fri 1 Jan — New Year’s Day'],
  ['จันทร์ 22 ก.พ.', 'ชดเชยวันมาฆบูชา', 'Mon 22 Feb — Substitute for Makha Bucha Day'],
  ['อังคาร 6 เม.ย.', 'วันจักรี', 'Tue 6 Apr — Chakri Memorial Day'],
  ['อังคาร 13 เม.ย.', 'วันสงกรานต์', 'Tue 13 Apr — Songkran Festival'],
  ['พุธ 14 เม.ย.', 'วันสงกรานต์', 'Wed 14 Apr — Songkran Festival'],
  ['พฤหัสบดี 15 เม.ย.', 'วันสงกรานต์', 'Thu 15 Apr — Songkran Festival'],
  ['จันทร์ 3 พ.ค.', 'ชดเชยวันแรงงานแห่งชาติ', 'Mon 3 May — Substitute for Labour Day'],
  ['อังคาร 4 พ.ค.', 'วันฉัตรมงคล', 'Tue 4 May — Coronation Day'],
  ['พฤหัสบดี 20 พ.ค.', 'วันวิสาขบูชา', 'Thu 20 May — Visakha Bucha Day'],
  ['พฤหัสบดี 3 มิ.ย.', 'วันเฉลิมพระชนมพรรษาสมเด็จพระบรมราชินี', 'Thu 3 Jun — H.M. Queen Suthida’s Birthday'],
  ['จันทร์ 19 ก.ค.', 'ชดเชยวันอาสาฬหบูชา', 'Mon 19 Jul — Substitute for Asarnha Bucha Day'],
  ['พุธ 28 ก.ค.', 'วันเฉลิมพระชนมพรรษาพระบาทสมเด็จพระเจ้าอยู่หัว', 'Wed 28 Jul — H.M. the King’s Birthday'],
  ['พฤหัสบดี 12 ส.ค.', 'วันแม่แห่งชาติ', 'Thu 12 Aug — Mother’s Day'],
  ['พุธ 13 ต.ค.', 'วันนวมินทรมหาราช', 'Wed 13 Oct — King Rama IX Memorial Day'],
  ['จันทร์ 25 ต.ค.', 'ชดเชยวันปิยมหาราช', 'Mon 25 Oct — Substitute for Chulalongkorn Day'],
  ['จันทร์ 6 ธ.ค.', 'ชดเชยวันพ่อแห่งชาติและวันชาติ', 'Mon 6 Dec — Substitute for Father’s Day / National Day'],
  ['ศุกร์ 10 ธ.ค.', 'วันรัฐธรรมนูญ', 'Fri 10 Dec — Constitution Day'],
  ['ศุกร์ 31 ธ.ค.', 'วันสิ้นปี', 'Fri 31 Dec — New Year’s Eve'],
];

export const metadata: Metadata = { title: TITLE, description: DESC, alternates: { canonical: URL_PATH }, openGraph: og(URL_PATH, TITLE, { description: DESC }) };

export default function Page() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
        { '@type': 'WebPage', name: TITLE, url: `${SITE.url}${URL_PATH}`, dateModified: '2026-12-10', isPartOf: { '@id': `${SITE.url}/#web` } },
        { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
        { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'หน้าแรก', item: SITE.url }, { '@type': 'ListItem', position: 2, name: 'วันหยุดธนาคาร 2570', item: `${SITE.url}${URL_PATH}` }] },
      ] }} />
      <div className="doc">
        <nav className="crumbs" aria-label="breadcrumb"><ol><li><a href="/">หน้าแรก</a></li><li>วันหยุดธนาคาร 2570</li></ol></nav>
        <h1>วันหยุดธนาคาร 2570 มีวันไหนบ้าง</h1>
        <p className="disc">อัปเดตล่าสุด 10 ธันวาคม 2569</p>
        <p className="lede">ปี 2570 สถาบันการเงินมีวันหยุดตามประเพณี 18 วัน ตามประกาศธนาคารแห่งประเทศไทย ที่ 37/2569 ช่วงหยุดยาวที่สุดคือ 1–4 พฤษภาคม (เสาร์–อังคาร รวม 4 วัน) ส่วนสงกรานต์หยุด 13–15 เมษายน (อังคาร–พฤหัสบดี)</p>
        <table>
          <thead><tr><th>วันที่ (2570)</th><th>วันหยุด</th></tr></thead>
          <tbody>{DAYS.map(([d, th]) => <tr key={d}><td>{d}</td><td>{th}</td></tr>)}</tbody>
        </table>
        <h2>ก่อนถึงปี 2570: หยุดพิเศษ 16 ธันวาคม 2569</h2>
        <p>ธนาคารแห่งประเทศไทยกำหนดให้วันพุธที่ 16 ธันวาคม 2569 เป็นวันหยุดทำการของสถาบันการเงินเป็นกรณีพิเศษ</p>
        <h2>ข้อยกเว้นเพิ่มเติม</h2>
        <ul>
          <li>ธนาคารอิสลามแห่งประเทศไทย หยุดวันอีฎิ้ลฟิตริและวันอีฎิ้ลอัดฮาเพิ่มด้วย</li>
          <li>สาขาในจังหวัดนราธิวาส ปัตตานี ยะลา สตูล และสงขลา หยุดวันอีฎิ้ลฟิตริ วันอีฎิ้ลอัดฮา และวันตรุษจีนเพิ่มด้วย</li>
          <li>รายการนี้เป็นวันหยุดของสถาบันการเงิน วันหยุดราชการหรือบริษัทเอกชนอาจต่างกัน</li>
        </ul>
        <h2 lang="en">Thailand bank holidays 2027</h2>
        <p lang="en">Thai banks close on 18 traditional holidays in 2027 (Bank of Thailand Notification 37/2569). The longest break is 1–4 May; Songkran is 13–15 April.</p>
        <ol lang="en">{DAYS.map(([d, , en]) => <li key={d}>{en}</li>)}</ol>
        <p lang="en">Banks also close on Wednesday 16 December 2026 as a special holiday.</p>
        <div lang="en"><h2>FAQ</h2>{FAQ.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}</div>
        <p>ที่มา: <a href="https://www.bot.or.th/th/financial-institutions-holiday.html" rel="noopener" target="_blank">ธนาคารแห่งประเทศไทย</a> · <a href="https://www.thairath.co.th/news/society/2955441" rel="noopener" target="_blank">ไทยรัฐ</a> · <a href="https://www.posttoday.com/business/747675" rel="noopener" target="_blank">โพสต์ทูเดย์</a> (ตรวจสอบเมื่อ 8 ธ.ค. 2569)</p>
      </div>
    </>
  );
}
