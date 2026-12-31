import type { Metadata } from 'next';
import { SITE } from '@/lib/site';
import { og } from '@/lib/og';
import { getDraws, PRIZE_LABEL } from '@/lib/live';
import JsonLd from '@/components/JsonLd';

export const dynamic = 'force-static';

const URL_PATH = '/lottery/foreigners/';
const TITLE = 'Can Foreigners Buy Thai Lottery Tickets? Draw Days, Claiming & Stamp Duty';
const DESC = 'Foreigners can buy Thai Government Lottery tickets in Thailand. Draw days, prize amounts, the two-year claim deadline, stamp duty and documents.';
const EN: Record<string, string> = {
  first: '1st prize (6 digits)', near1: 'Numbers next to 1st prize', second: '2nd prize', third: '3rd prize', fourth: '4th prize', fifth: '5th prize',
  last3f: 'First 3 digits', last3b: 'Last 3 digits', last2: 'Last 2 digits',
};

const FAQ: [string, string][] = [
  ['Can a foreigner buy a Thai lottery ticket?', 'Yes. Thai law does not ban foreigners from buying Government Lottery tickets. Buyers must be 20 or older.'],
  ['How long do I have to claim a prize?', 'Two years from the draw date. Keep the original ticket and bring your passport.'],
  ['When are the draws?', 'Normally on the 1st and 16th of each month, with some dates moved by announcement.'],
  ['Is there tax on winnings?', 'A 0.5% stamp duty is deducted from Government Lottery prizes, and the prize is exempt from Thai income tax. Your home country may treat it differently.'],
];

export const metadata: Metadata = { title: TITLE, description: DESC, alternates: { canonical: URL_PATH }, openGraph: og(URL_PATH, TITLE, { description: DESC, locale: 'en_US' }) };

export default function Page() {
  const draw = getDraws()[0];
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
        { '@type': 'WebPage', name: TITLE, url: `${SITE.url}${URL_PATH}`, inLanguage: 'en', dateModified: '2026-12-09', isPartOf: { '@id': `${SITE.url}/#web` } },
        { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      ] }} />
      <div className="doc" lang="en">
        <nav className="crumbs" aria-label="breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/lottery/">Thai lottery results</a></li><li>For foreigners</li></ol></nav>
        <h1>Can foreigners play the Thai lottery?</h1>
        <p className="disc">Last updated: 9 December 2026</p>
        <p className="lede">Yes. Thai law does not ban foreigners from buying Government Lottery tickets, and a foreign winner claims with a passport. Under-20s may not buy or claim.</p>
        <h2>How it works</h2>
        <p>You buy a printed six-digit number. The official price is 80 baht. Draws are normally held on the 1st and 16th of each month, with some dates moved by announcement (<a href="/lottery/schedule-2570/">next draw dates, in Thai</a>).</p>
        {draw && (
          <>
            <h2>Prize amounts</h2>
            <table>
              <thead><tr><th>Prize</th><th>Winning numbers per draw</th><th>Amount (baht)</th></tr></thead>
              <tbody>
                {Object.keys(PRIZE_LABEL).filter((k) => draw.prizes[k]).map((k) => (
                  <tr key={k}><td>{EN[k]}</td><td>{draw.prizes[k].numbers.length}</td><td>{draw.prizes[k].price.toLocaleString('en-US')}</td></tr>
                ))}
              </tbody>
            </table>
            <p>Taken from the {draw.date} draw data. <a href="/lottery/">Check the latest winning numbers</a>.</p>
          </>
        )}
        <h2>How to claim</h2>
        <ul>
          <li>Claim within <b>two years</b> of the draw date.</li>
          <li>Keep the original ticket and bring your passport.</li>
          <li>Prizes can be claimed at the Government Lottery Office, 359 Nonthaburi Road, Nonthaburi. Some banks (Krungthai, Government Savings Bank, BAAC) also pay out, each with its own conditions. Ask before you go.</li>
          <li>A 0.5% stamp duty is deducted from Government Lottery prizes. The prize is exempt from Thai income tax. Your home country may treat it differently.</li>
        </ul>
        <h2>FAQ</h2>
        {FAQ.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
        <p>This page is general information, not an official notice. Rules can change, so confirm with the <a href="https://www.glo.or.th" rel="noopener" target="_blank">Government Lottery Office</a> before claiming. ThaiBuzz does not sell tickets.</p>
        <p>Sources: <a href="https://www.glo.or.th" rel="noopener" target="_blank">GLO</a> · <a href="https://www.bangkokbiznews.com/lifestyle/927578" rel="noopener" target="_blank">Bangkok Biz News (foreigners, age, deadline, banks, tax)</a> · <a href="https://www.thairath.co.th/news/business/1007102" rel="noopener" target="_blank">Thairath, 2017 (stamp duty)</a> · <a href="https://thethaiger.com/thai-lottery/02-01-2025" rel="noopener" target="_blank">The Thaiger (passport)</a>. Checked 9 December 2026.</p>
      </div>
    </>
  );
}
