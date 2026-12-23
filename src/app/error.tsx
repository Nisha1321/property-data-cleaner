"use client";
export default function ErrorPage({ reset }: { reset: () => void }) { return <section className="stack dusk"><h1>The data could not be loaded</h1><p>Your data is safe. The database may be waking up.</p><div><button className="btn main" onClick={reset}>Try again</button></div></section>; }
