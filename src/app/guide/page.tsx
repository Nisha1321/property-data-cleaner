import Link from "next/link";
import { isHoliday } from "@/lib/view";
import { CRITICAL_FIELDS, FIELD_LABELS } from "@/lib/rules/types";

const Terms = ({ items }: { items: [string, string][] }) => <dl className="guide">{items.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>;
export default function Guide() {
  const must = CRITICAL_FIELDS.map((f) => (f === "zip" ? "ZIP" : FIELD_LABELS[f].toLowerCase()));
  return <>
    <section className="stack dusk"><h1>How to read this app</h1>
      <p className="lead">The same house often arrives from several sources with different details. This app works out which details are safe to use, and asks a person about the rest.</p></section>
    <section className="sheet stack"><h2>From messy file to clean file</h2><ol className="steps">
      <li><b>Import</b> a CSV on the <Link href="/">Overview</Link>. You see a report before anything is added.</li>
      <li><b>Review</b> the questions the rules cannot settle. Your name is saved beside each answer.</li>
      <li><b>Check</b> any house to see what each source sent, what was changed, and who decided.</li>
      <li><b>Export</b> the houses with their lights on. The others stay out until they are finished.</li></ol></section>
    <section className="sheet stack"><h2>What the lights mean</h2><Terms items={[
      ["Lights on, ready to use", `The ${must.slice(0, -1).join(", ")} and ${must.at(-1)} are known, and no question that matters is open. Beds or baths may still be blank.`],
      ["Dark with a marker, needs a person", "At least one important question is open. It is left out of the export."],
      ["Empty lot, rejected", "A person decided this house should not be used, and said why."],
      ...(isHoliday() ? [["The Christmas tree", "It has 20 bulbs, and each one is a twentieth of all houses. More bulbs light up as more houses are ready. The star lights when every house is."] as [string, string]] : [])]} /></section>
    <section className="sheet stack"><h2>The questions you may see</h2><Terms items={[
      ["Might be one house", "Two addresses are almost the same. Say whether they are one house or two."],
      ["Impossible value", "The number cannot belong to a normal house for sale, such as a price of $12."],
      ["Not valid", "The value is written wrong, such as a ZIP with four digits. The real one may still be easy to find."],
      ["Sources disagree", "Two sources give different values, and both are possible. The app does not pick a winner."],
      ["Unusual price", "The price is possible, but far from what the house should be worth after repairs."],
      ["Blank", "Nobody sent this value, or only some sources did. The app may suggest one, but never fills it in by itself."],
      ["Can wait", "Small gaps, such as a missing bed count. They do not stop a house from being used."]]} /></section>
    <section className="sheet stack"><h2>The words on the Overview</h2><Terms items={[
      ["Found", "How many times this problem appeared."], ["Fixed by rules", "Safe changes, such as DALLAS to Dallas. The original is kept."],
      ["Decided by a person", "Someone answered it on the Review page."], ["Set aside", "Not used, because a better value or record exists."], ["Still open", "Waiting for an answer."]]} /></section>
  </>;
}
