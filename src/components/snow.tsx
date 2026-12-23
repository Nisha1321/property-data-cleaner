"use client";
import { useEffect, useRef } from "react";

/** Light snow behind the houses. It stops when it is off screen, and for people who ask for less motion. */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, x = c.getContext("2d");
    if (!x || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let w = 0, h = 0, raf = 0, last = 0;
    const flakes = Array.from({ length: innerWidth < 700 ? 40 : 90 }, () => ({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2, s: Math.random() * 6 }));
    const draw = (t: number) => {
      const dt = Math.min(50, t - last) / 1000;
      last = t;
      x.clearRect(0, 0, w, h);
      x.fillStyle = "#fff";
      for (const f of flakes) {
        f.y += (dt * (14 + f.r * 12)) / h;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        x.globalAlpha = 0.25 + f.r * 0.17;
        x.beginPath(); x.arc(f.x * w + Math.sin(t / 1600 + f.s) * 12, f.y * h, f.r, 0, 7); x.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    const size = new ResizeObserver(() => { w = c.width = c.clientWidth; h = c.height = c.clientHeight; });
    const seen = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(draw); });
    size.observe(c); seen.observe(c);
    return () => { cancelAnimationFrame(raf); size.disconnect(); seen.disconnect(); };
  }, []);
  return <canvas ref={ref} className="snow" aria-hidden="true" />;
}
