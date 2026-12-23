import Link from "next/link";
import { HouseArt } from "@/components/house-art";
import { TryHouse } from "@/components/try-house";
import { isHoliday } from "@/lib/view";

const KINDS: [string, string, string, string][] = [
  ["$12", "Impossible value", "No normal house for sale costs this.", "impossible"],
  ["6414", "Not valid", "It is written wrong. A ZIP has five digits, so the real one may be easy to find.", "invalid"],
  ["$218,000 or $206,000", "Sources disagree", "Both are possible. The app shows who said what and does not pick a winner.", "conflict"],
  ["blank", "Blank", "Nobody sent it, or only some sources did. The app may suggest a value, but never fills it in by itself.", "missing"],
  ["12 Oak St, 12 Oak Ct", "Might be one house", "Two addresses are almost the same. Say whether they are one house or two.", "possible_duplicate"],
  ["$40,000", "Unusual price", "Possible, but far below what the house should be worth after repairs.", "unusual"],
];
export default function Guide() {
  const snow = isHoliday();
  return <>
    <section className="stack dusk"><h1>What turns the lights on?</h1>
      <p className="lead">Try it. Change the values of this pretend house and watch its lights. The real houses follow the same rule.</p>
      <TryHouse snow={snow} /></section>
    <section className="wide"><h2>The three kinds of house</h2><div className="trio">
      <div><HouseArt status="ready" name="porch" snow={snow} /><h3>Lights on</h3><p>Ready to use. It goes into the export.</p></div>
      <div><HouseArt status="needs_review" name="porch" snow={snow} /><h3>Dark with a marker</h3><p>An important question is open, so a person must answer it first.</p></div>
      <div><HouseArt status="rejected" /><h3>Empty lot</h3><p>Rejected. A person decided not to use this house, and said why.</p></div></div></section>
    <section className="wide"><h2>What the questions look like</h2>
      <ul className="kinds">{KINDS.map(([value, name, text, kind]) => <li key={kind}><Link href={`/review?kind=${kind}`}><strong>{value}</strong><b>{name}</b><span>{text}</span></Link></li>)}</ul></section>
    <section className="wide"><h2>From messy file to clean file</h2><ol className="path">
      <li><b>Import</b>Choose a CSV on the <Link href="/">Overview</Link>. You see a report before anything is added.</li>
      <li><b>Review</b>Answer the <Link href="/review">questions</Link> the rules cannot settle. Your name is saved beside each answer.</li>
      <li><b>Check</b>Open any <Link href="/houses">house</Link> to see what each source sent and who decided.</li>
      <li><b>Export</b>Take the houses with their lights on. The others stay out until they are finished.</li></ol></section>
    <section className="wide"><h2>Words on the Overview</h2><dl className="guide">
      {[["Fixed by the rules", "Safe changes, such as DALLAS to Dallas. The original is kept."], ["Decided by a person", "Someone answered it on the Review page."], ["Set aside", "Not used, because a better value or record exists."], ["Still open", "Waiting for an answer. Small gaps, such as a missing bed count, can wait."],
        ...(snow ? [["The Christmas tree", "It has 20 bulbs, and each one is a twentieth of all houses. The star lights when every house is ready."]] : [])].map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></section>
  </>;
}
