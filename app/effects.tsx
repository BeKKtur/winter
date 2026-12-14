import { PerspectiveCamera, Vector3 } from "three";
import { useEffect, useRef } from "react";
export default function Effects({
  low,
  fire,
  entering,
}: {
  low: boolean;
  fire: boolean;
  entering: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      c = canvas.getContext("2d")!;
    let frame = 0,
      last = 0;
    const camera = new PerspectiveCamera(60, 1, 0.01, 30);
    const point = new Vector3(),
      start = performance.now();
    let offset = 0;
    function shift(e: PointerEvent) {
      offset = (e.clientX / innerWidth - 0.5) * 0.23;
    }
    if (!low && !reduceMotion()) window.addEventListener("pointermove", shift);
    function reduceMotion() {
      return matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = Array.from({ length: low ? 70 : 290 }, () => [
      Math.random(),
      Math.random(),
      Math.random(),
      Math.random(),
    ]);
    function draw(t: number) {
      frame = requestAnimationFrame(draw);
      if (t - last < (low ? 48 : 26)) return;
      last = t;
      const w = innerWidth,
        h = innerHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      c.clearRect(0, 0, w, h);
      camera.position.set(
        offset,
        0,
        entering ? -8 * Math.pow(Math.min(1, (t - start) / 4000), 2) : 0,
      );
      camera.updateMatrixWorld();
      for (const [x, y, z, r] of dots) {
        const depth = 1.5 + 8 * (1 - z),
          scale = depth * 1.1547;
        point
          .set(
            (x - 0.5) * scale + 0.15 * Math.sin(t / 2100 + r * 40),
            (0.5 - ((y + (t * 0.00017 * (fire ? 2 : 1)) / depth) % 1)) * scale,
            -depth,
          )
          .project(camera);
        if (point.z > 1 || point.z < -1) continue;
        c.fillStyle = "rgba(255,254,232," + (0.2 + 0.65 * r) + ")";
        c.beginPath();
        c.arc(
          ((point.x + 1) * w) / 2,
          ((1 - point.y) * h) / 2,
          Math.min(8, 4 / (depth + camera.position.z)),
          0,
          7,
        );
        c.fill();
      }
      if (fire)
        for (let i = 0; i < 6; i++) {
          const k = t / 1900 + i * 0.43,
            p = k % 1,
            a = w * (0.5 + 0.38 * Math.sin(Math.floor(k) * 21 + i * 7)),
            b = h * (0.25 + 0.16 * Math.cos(i + Math.floor(k)));
          c.globalAlpha = 1 - p;
          c.strokeStyle = ["#ffda83", "#fff7ce", "#ff7588"][i % 3];
          c.lineWidth = 2;
          for (let j = 0; j < 56; j++) {
            const dx = Math.cos(j * 2.4) * 180 * (1 + (j % 3) * 0.18),
              dy = Math.sin(j * 2.4) * 180;
            c.beginPath();
            for (const m of [p * 0.83, p])
              c.lineTo(
                a + dx * Math.sqrt(m),
                b + dy * Math.sqrt(m) + 120 * m * m,
              );
            c.stroke();
          }
          c.globalAlpha = 1;
          c.fillStyle = "#ffcf70";
          dots
            .slice(0, 25)
            .forEach(([x, y]) =>
              c.fillRect(
                (x * w + i * 113) % w,
                (y * h + t * 0.14 + i * 45) % h,
                4,
                8,
              ),
            );
        }
      if (reduce) cancelAnimationFrame(frame);
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", shift);
    };
  }, [low, fire, entering]);
  return <canvas ref={ref} className="snow" />;
}
