/** The same picture language as the neighborhood: lights on means ready. */
export function HouseArt({ status }: { status: "ready" | "needs_review" | "rejected" }) {
  const lit = status === "ready" ? "#ffd98a" : "#16203a";
  if (status === "rejected") return <svg className="art" viewBox="0 0 120 100" aria-hidden="true"><path d="M20 78l40 16 40-16-40-16z" fill="#6d7890" /></svg>;
  return <svg className="art" viewBox="0 0 120 100" aria-hidden="true">
    {status === "ready" && <ellipse cx="50" cy="88" rx="46" ry="11" fill="#ffcd78" opacity=".28" />}
    <path d="M18 44v32l40 16V56z" fill="#d8cbb5" /><path d="M58 56v36l42-18V42z" fill="#b3a68f" />
    <path d="M12 46l24-30 46-2-24 44z" fill="#8a4a3c" /><path d="M82 14l24 28-48 18z" fill="#6e392e" />
    <path d="M25 54v11l10 4V58zM42 60v11l9 4V64zM68 62v12l10-4V58zM84 55v12l9-4V52z" fill={lit} />
    {status === "needs_review" && <path d="M58-2l8 9-8 11-8-11z" transform="translate(0 3)" fill="#f0b93a" />}
  </svg>;
}

/** Ten windows. Each lit one is a tenth of the rows that arrived with nothing to check. */
export function SourceBuilding({ rate }: { rate: number }) {
  const lit = Math.round(rate * 10);
  return <svg className="building" viewBox="0 0 86 104" aria-hidden="true"><path d="M8 14h70v90H8z" fill="#3c5078" /><path d="M4 8h78v8H4z" fill="#263657" />
    {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i % 2 ? 49 : 21} y={86 - Math.floor(i / 2) * 15} width="16" height="10" fill={i < lit ? "#ffd98a" : "#16203a"} />)}</svg>;
}
