type Status = "ready" | "needs_review" | "rejected";
const WALLS = [["#e6dcc4", "#b9ab90"], ["#c9d7e4", "#98abc0"], ["#e2cfb2", "#b59f80"], ["#c4d6c8", "#93ab99"]];
const ROOFS = [["#a0523e", "#77392a"], ["#4a6592", "#33486c"], ["#7d6350", "#5b4638"], ["#4a7d76", "#335a55"]];
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

/** The same picture language as the neighborhood: lights on means ready. The key only picks the paint. */
export function HouseArt({ status, name = "", snow = false }: { status: Status; name?: string; snow?: boolean }) {
  const n = hash(name), wall = WALLS[n % 4], roof = ROOFS[(n >>> 4) % 4];
  if (status === "rejected") return <svg className="art" viewBox="0 0 120 100" aria-hidden="true"><path d="M20 78l40 16 40-16-40-16z" fill="#8e9bb2" /></svg>;
  return <svg className={`art ${status}`} viewBox="0 0 120 100" aria-hidden="true">
    <ellipse className="art-glow" cx="56" cy="87" rx="54" ry="12" fill="#ffcd78" />
    <path d="M18 44v32l40 16V56z" fill={wall[0]} /><path d="M58 56v36l42-18V42z" fill={wall[1]} />
    <path d="M12 46l24-30 46-2-24 46z" fill={roof[0]} /><path d="M82 14l24 28-48 18z" fill={roof[1]} />
    {snow && <><path d="M23 32.5l13-16.5 46-2-13 25.3z" fill="#f6f9ff" /><path d="M82 14l13 15.2-26 10.1z" fill="#dbe4f3" /></>}
    <path className="art-glass" d="M25 54v11l10 4V58zM42 60v11l9 4V64zM68 62v12l10-4V58zM84 55v12l9-4V52z" />
    {status === "needs_review" && <path className="art-flag" d="M58-6l7 9-7 10-7-10z" fill="#f0b93a" />}
  </svg>;
}

/** Ten windows. Each lit one is a tenth of the rows that arrived with nothing to check. Taller means more rows. */
export function SourceBuilding({ rate, tall = 1 }: { rate: number; tall?: number }) {
  const lit = Math.round(rate * 10), top = 170 - 90 - tall * 70, gap = (170 - top - 22) / 5;
  return <svg className="building" viewBox="0 0 86 170" aria-hidden="true"><path d={`M8 ${top + 6}h70V170H8z`} fill="#4a6090" /><path d={`M58 ${top + 6}h20V170H58z`} fill="#3b4f7b" /><path d={`M4 ${top}h78v8H4z`} fill="#dfe7f5" />
    {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i % 2 ? 49 : 21} y={170 - 14 - gap * (Math.floor(i / 2) + 0.7)} width="16" height={gap * 0.6} fill={i < lit ? "#ffd98a" : "#16203a"} />)}</svg>;
}

export const Mark = () => <svg className="mark" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 15L16 4l13 11v3H3z" fill="#e8eefb" /><path d="M6 17h20v11H6z" fill="#5a6fa3" /><path d="M13 19h6v9h-6z" fill="#ffd98a" /><circle cx="22.5" cy="20.5" r="2" fill="#ffd98a" /></svg>;
