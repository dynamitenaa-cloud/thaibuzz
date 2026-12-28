import type { Metadata } from 'next';
import { og } from '@/lib/og';
import { SITE } from '@/lib/site';
import { EDITOR, editorUrl } from '@/lib/editor';

export const metadata: Metadata = {
  title: 'ติดต่อเรา',
  description: `ช่องทางติดต่อ ${SITE.name} สำหรับแจ้งแก้ไขข้อมูล ขอลบเนื้อหา คำถามเรื่องข้อมูลส่วนบุคคล และติดต่อโฆษณาหรือความร่วมมือ`,
  alternates: { canonical: '/contact/' },
  openGraph: og('/contact/', 'ติดต่อเรา'),
};

const SOCIAL_LABELS: Record<string, string> = { facebook: 'Facebook', youtube: 'YouTube', instagram: 'Instagram', threads: 'Threads', tiktok: 'TikTok' };

export default function Page() {
  const mail = (subject: string) => `mailto:${SITE.email}?subject=${encodeURIComponent(`[${SITE.name}] ${subject}`)}`;
  const social = Object.entries(SITE.social).filter(([, u]) => u);
  return (
    <div className="doc">
      <h1>ติดต่อเรา</h1>
      <p>เรายินดีรับฟังทุกความคิดเห็นจากผู้อ่าน ช่องทางหลักในการติดต่อ {SITE.name} คืออีเมล <a href={`mailto:${SITE.email}`} style={{ textDecoration: 'underline' }}>{SITE.email}</a> ซึ่งดูแลโดยบรรณาธิการ <a href={editorUrl()} style={{ textDecoration: 'underline' }}>{EDITOR.name}</a> ({EDITOR.nameEn})</p>

      <h2>แจ้งแก้ไขข้อมูล / ขอลบเนื้อหา</h2>
      <p>หากพบข้อมูลไม่ถูกต้อง หรือเป็นบุคคลที่เกี่ยวข้องและต้องการให้แก้ไขหรือลบเนื้อหา โปรดระบุลิงก์บทความและรายละเอียดที่ต้องการแก้ไข เราจะตรวจสอบภายใน 24–48 ชั่วโมง</p>
      <ul>
        <li>ลิงก์ (URL) ของบทความหรือหน้าที่เกี่ยวข้อง</li>
        <li>ข้อความหรือข้อมูลที่ต้องการให้แก้ไข และข้อมูลที่ถูกต้อง (ถ้ามี แนบแหล่งอ้างอิงได้)</li>
        <li>ช่องทางที่เราติดต่อกลับได้</li>
      </ul>
      <p>หลักเกณฑ์การแก้ไขของเราอยู่ใน <a href="/editorial-policy/#corrections" style={{ textDecoration: 'underline' }}>นโยบายกองบรรณาธิการ</a></p>
      <p><a className="btn" href={mail('แจ้งแก้ไข/ขอลบเนื้อหา')}>✉️ แจ้งแก้ไขข้อมูล</a></p>

      <h2>ข้อมูลส่วนบุคคล</h2>
      <p>คำถามหรือคำขอเกี่ยวกับข้อมูลส่วนบุคคลตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล (PDPA) ส่งมาที่อีเมลเดียวกัน รายละเอียดว่าเราเก็บข้อมูลอะไรบ้างอยู่ใน <a href="/privacy/" style={{ textDecoration: 'underline' }}>นโยบายความเป็นส่วนตัว</a> และเงื่อนไขการใช้งานอยู่ใน <a href="/terms/" style={{ textDecoration: 'underline' }}>ข้อกำหนดการใช้งาน</a></p>

      <h2>ติดต่อโฆษณาและความร่วมมือ</h2>
      <p>สำหรับการติดต่อโฆษณา ความร่วมมือ หรือส่งข่าวประชาสัมพันธ์ โปรดส่งอีเมลพร้อมรายละเอียดเบื้องต้น</p>
      <p>อีเมล: <a href={`mailto:${SITE.email}`} style={{ textDecoration: 'underline' }}>{SITE.email}</a></p>
      <p><a className="btn" href={mail('ติดต่อ')}>✉️ ส่งอีเมลถึงเรา</a></p>

      {social.length > 0 && (
        <>
          <h2>ช่องทางโซเชียลมีเดีย</h2>
          <ul>
            {social.map(([k, u]) => (
              <li key={k}><a href={u} target="_blank" rel="noopener" style={{ textDecoration: 'underline' }}>{SOCIAL_LABELS[k] || k}</a></li>
            ))}
          </ul>
        </>
      )}

      <p>ดูข้อมูลเกี่ยวกับเว็บไซต์และบรรณาธิการได้ที่ <a href="/about/" style={{ textDecoration: 'underline' }}>เกี่ยวกับ {SITE.name}</a></p>
    </div>
  );
}
