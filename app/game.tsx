import { useEffect, useRef, useState } from "react";
import { deck, objects, replay, Log } from "./play";
import { chime } from "./sound";
import { titles } from "./data";
export type Send = (
  action: string,
  p?: Record<string, unknown>,
) => Promise<any>;
const icons = "🎅 🦌 🎁 ⭐️ 🎄 🍭 🔔 🧦 🕯️ 🍪 🛷 ⛄".split(" ");
export default function Game({
  game,
  send,
  rank,
}: {
  game: number;
  send: Send;
  rank: () => void;
}) {
  const [level, setLevel] = useState(0),
    [round, setRound] = useState<{ seed: number; id: string; start: number }>(),
    [t, time] = useState(0),
    [log, set] = useState<Log>([]),
    [saved, save] = useState(""),
    [busy, wait] = useState(false);
  const aim = useRef(50),
    key = useRef(0);
  const g = game === 3 ? 3 + level : game,
    s = round?.seed || 1,
    ms = log.at(-1)?.[0] ?? -1000;
  const { score, chain, done, used, open, lock, basket } = replay(g, s, log, t);
  const cards = g >= 2 ? deck(g, s) : [];
  async function finish() {
    save("Сохраняем…");
    if (await send("finish", { id: round?.id, log })) {
      save("Результат сохранён");
      chime(true);
    } else save("Повторить");
  }
  useEffect(() => {
    if (!round || done) return;
    const down = (e: KeyboardEvent) => {
      if (g === 1 && ["ArrowLeft", "ArrowRight"].includes(e.key))
        key.current = e.key === "ArrowLeft" ? -1 : 1;
    };
    const up = () => {
      if (g !== 1) return;
      key.current = 0;
      set((prev) => {
        aim.current = prev.at(-1)?.[1] ?? 50;
        return prev;
      });
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    const timer = setInterval(() => {
      const now = Math.floor(performance.now() - round.start);
      time(now);
      if (g === 1)
        set((prev) => {
          const next = [...prev];
          while (next.length * 100 <= Math.min(now, 60000)) {
            const pos = next.at(-1)?.[1] ?? 50;
            next.push([
              next.length * 100,
              Math.max(
                0,
                Math.min(
                  100,
                  pos +
                    (key.current * 7 ||
                      Math.max(-10, Math.min(10, aim.current - pos))),
                ),
              ),
            ]);
          }
          return next.length === prev.length ? prev : next;
        });
      if (g === 2)
        set((prev) => {
          const last = prev.at(-1)?.[0] ?? 0;
          return now >= last + 15000 && prev.length < 10
            ? [...prev, [last + 15000, 0]]
            : prev;
        });
    }, 40);
    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [round, g, done]);
  useEffect(() => {
    if (done && !saved) queueMicrotask(finish);
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  async function start() {
    wait(true);
    const res = await send("start", { n: g });
    wait(false);
    if (res?.id) {
      aim.current = 50;
      save("");
      time(0);
      set([]);
      setRound({ ...res, start: performance.now() });
    }
  }
  return (
    <>
      <h2>{titles[game]}</h2>
      {!round || done ? (
        <>
          {done ? (
            <>
              <h2>🏅 {score} очков</h2>
              {saved === "Повторить" ? (
                <button onClick={finish}>Повторить сохранение</button>
              ) : (
                <p>{saved}</p>
              )}
            </>
          ) : (
            <p>
              {
                [
                  "45 секунд. Нажимайте на снеговиков и мишени. Серия попаданий умножает очки до ×5.",
                  "60 секунд. Ведите корзину пальцем, мышью или стрелками. 🎁 +10 · 🏆 +30 · ❄️ −15",
                  "10 вопросов по 15 секунд. Каждый верный ответ в серии приносит ещё 5 очков.",
                  "Открывайте одинаковые пары. Чем меньше ходов и секунд, тем больше очков.",
                ][game]
              }
            </p>
          )}
          {game === 3 && (
            <div>
              {["Лёгкий", "Средний", "Сложный"].map((l, i) => (
                <button
                  key={l}
                  className={level === i ? "active" : ""}
                  onClick={() => {
                    setLevel(i);
                    setRound(undefined);
                    set([]);
                    time(0);
                  }}
                >
                  {l}
                </button>
              ))}
            </div>
          )}
          <button
            disabled={busy || saved === "Сохраняем…"}
            className="gold"
            onClick={start}
          >
            {done ? "Ещё раз" : "Начать игру"}
          </button>
          <button onClick={rank}>Рекорды</button>
        </>
      ) : (
        <>
          <p>
            ⏱{" "}
            {g >= 3
              ? Math.floor(t / 1000)
              : Math.max(
                  0,
                  Math.ceil(
                    ((g === 0
                      ? 45000
                      : g === 1
                        ? 60000
                        : 15000 + Math.max(0, ms)) -
                      t) /
                      1000,
                  ),
                )}{" "}
            с ·{" "}
            {g >= 3 ? Math.ceil(log.length / 2) + " ходов" : score + " очков"}{" "}
            {chain > 0 && " · Серия " + chain}
          </p>
          {g < 2 ? (
            <div
              className="arena"
              onPointerMove={(e) => {
                if (g)
                  aim.current = Math.round(
                    (e.nativeEvent.offsetX / e.currentTarget.clientWidth) * 100,
                  );
              }}
              onPointerDown={(e) => {
                const a = Math.round(
                    (e.nativeEvent.offsetX / e.currentTarget.clientWidth) * 100,
                  ),
                  b = Math.round(
                    (e.nativeEvent.offsetY / e.currentTarget.clientHeight) *
                      100,
                  );
                if (g) aim.current = a;
                else if (t - ms >= 145) set([...log, [t, a, b]]);
              }}
            >
              {objects(g, s, t).map((o) =>
                used.has(o.id) ||
                (!g &&
                  log.some((l) => l[3] === o.id && t - l[0] < 650)) ? null : (
                  <span key={o.id} style={{ left: o.x + "%", top: o.y + "%" }}>
                    {o.icon}
                  </span>
                ),
              )}
              {g ? (
                <span style={{ left: basket + "%", top: "88%" }}>🧺</span>
              ) : (
                log
                  .slice(-3)
                  .filter(([m]) => t - m < 470)
                  .map(([m, a, b, h]) => (
                    <span
                      key={m}
                      className="hit"
                      style={{ left: a + "%", top: b + "%" }}
                    >
                      {h >= 0 ? "💥" : "⚪"}
                    </span>
                  ))
              )}
            </div>
          ) : g === 2 ? (
            <>
              <small>Вопрос {log.length + 1} из 10</small>
              <h3>{cards[log.length][0]}</h3>
              {cards[log.length].slice(1).map((a, i) => (
                <button
                  key={a}
                  disabled={t - ms < 300}
                  onClick={() => set([...log, [t, i + 1]])}
                >
                  {a}
                </button>
              ))}
            </>
          ) : (
            <div className="pairs">
              {cards.map(([a], i) => {
                const show =
                  used.has(i) ||
                  i === open ||
                  (t < lock && log.slice(-2).some((l) => l[1] === i));
                return (
                  <button
                    key={i}
                    className={show ? "active" : ""}
                    disabled={show || t < lock || t - ms < 90}
                    onClick={() => set([...log, [t, i]])}
                  >
                    {show ? icons[+a] : "✧"}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </>
  );
}
