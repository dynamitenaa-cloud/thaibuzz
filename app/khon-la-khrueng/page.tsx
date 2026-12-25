import type { Metadata } from 'next';
import { SITE } from '@/lib/site';
import { og } from '@/lib/og';
import JsonLd from '@/components/JsonLd';

export const dynamic = 'force-static';

const URL_PATH = '/khon-la-khrueng/';
const TITLE = 'คนละครึ่งยังมีไหม? ไทยช่วยไทยพลัส เฟส 2 สิ้นสุด 30 พ.ย. 2569';
const DESC = 'คนละครึ่งยังมีไหม? ไทยช่วยไทยพลัส (60/40) เฟส 2 ใช้สิทธิได้ 1 ตุลาคม - 30 พฤศจิกายน 2569 และสถานะเฟส 3 ตามข้อมูลที่ตรวจสอบเมื่อ 10 ธันวาคม 2569';
const PBS = 'https://www.thaipbs.or.th/news/content/558326';
const NO_EXTEND = 'https://thethaiger.com/th/news/1633718/';
const PHASE3 = 'https://www.sanook.com/money/961915/';

export const metadata: Metadata = { title: TITLE, description: DESC, alternates: { canonical: URL_PATH }, openGraph: og(URL_PATH, TITLE, { description: DESC }) };

export default function Page() {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
        { '@type': 'WebPage', name: TITLE, url: `${SITE.url}${URL_PATH}`, inLanguage: 'th', dateModified: '2026-12-10', isPartOf: { '@id': `${SITE.url}/#web` } },
      ] }} />
      <div className="doc">
        <nav className="crumbs" aria-label="breadcrumb"><ol><li><a href="/">หน้าแรก</a></li><li>คนละครึ่ง หมดเดือนไหน</li></ol></nav>
        <h1>คนละครึ่ง หมดเดือนไหน?</h1>
        <p className="disc">อัปเดตล่าสุด 10 ธันวาคม 2569</p>
        <p className="lede">รอบล่าสุดคือ “ไทยช่วยไทยพลัส” (60/40) เฟส 2 ใช้สิทธิได้ถึง <b>30 พฤศจิกายน 2569</b> ตอนนี้สิ้นสุดแล้ว และจากข้อมูลที่ตรวจสอบ ยังไม่พบการประกาศอนุมัติเฟส 3 อย่างเป็นทางการ</p>
        <h2>สรุปเงื่อนไขเฟส 2</h2>
        <table>
          <tbody>
            <tr><th>มติคณะรัฐมนตรี</th><td>22 กันยายน 2569</td></tr>
            <tr><th>ช่วงใช้สิทธิ</th><td>1 ตุลาคม - 30 พฤศจิกายน 2569</td></tr>
            <tr><th>วงเงิน</th><td>ไม่เกิน 1,000 บาทต่อคน</td></tr>
            <tr><th>ใช้ได้ต่อวัน</th><td>รัฐช่วยไม่เกิน 200 บาทต่อคนต่อวัน</td></tr>
            <tr><th>สัดส่วน</th><td>รัฐจ่าย 60% ประชาชนจ่าย 40%</td></tr>
          </tbody>
        </table>
        <h2>จะมีเฟส 3 ไหม?</h2>
        <p>ข้อมูลเมื่อ 26 พฤศจิกายน 2569 ระบุว่ารัฐบาลยังไม่ได้ประกาศอนุมัติเฟส 3 ยังไม่มีวงเงิน วันลงทะเบียน หรือกำหนดใช้สิทธิ นายกรัฐมนตรีกล่าวว่าต้องประเมินสถานการณ์เป็นระยะ</p>
        <h2>ระวังข่าวปลอม</h2>
        <p>ข้อความที่แชร์ว่าจะแจก 1,000 บาทต่อเนื่องอีก 3 เดือนจนถึงปีใหม่ สำนักงานเศรษฐกิจการคลังระบุว่าไม่เป็นความจริง อย่ากดลิงก์ลงทะเบียนที่ส่งต่อกัน และรอประกาศจากกระทรวงการคลัง</p>
        <p>แหล่งข้อมูล: <a href={PBS} rel="noopener" target="_blank">Thai PBS (มติ ครม. เฟส 2)</a> · <a href={NO_EXTEND} rel="noopener" target="_blank">Thaiger (คลังปฏิเสธข่าวต่ออายุ)</a> · <a href={PHASE3} rel="noopener" target="_blank">Sanook (สถานะเฟส 3)</a> ตรวจสอบเมื่อ 10 ธันวาคม 2569</p>
      </div>
    </>
  );
}
