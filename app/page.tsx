"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Snowflake,
  Music2,
  Settings2,
  Sparkles,
  SkipBack,
  SkipForward,
  X,
  Menu,
  House,
  Volume2,
  VolumeX,
} from "lucide-react";
import { motion, MotionConfig } from "framer-motion";
import Hall, { Profile, State } from "./hall";
import Story from "./story";
import Effects from "./effects";
import { music, chime, volume, inside, tracks } from "./sound";
import { wishes } from "./data";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const cloud = url
  ? createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
  : null;
const final = [
  "Ещё один год становится воспоминанием…",
  "Сколько всего мы пережили, сколько всего ещё впереди…",
  "Пусть каждый из нас найдёт своё счастье",
  "Пусть мечты перестанут быть просто мечтами",
  "Пусть рядом остаются те, с кем хочется разделить лучшие моменты",
  "И пусть 2027 год подарит нам ещё больше причин собраться вместе",
  "С Новым годом, друзья!",
];
const deadline = Date.parse("2027-01-01T00:00:00+06:00");
export default function Page() {
  const [phase, stage] = useState(0),
    [p, page] = useState(14),
    [data, load] = useState<State>(),
    [error, warn] = useState(""),
    [panel, show] = useState(0),
    [low, quality] = useState(false),
    [v, vol] = useState(0.45),
    [song, change] = useState(0),
    [mute, silence] = useState(false),
    [clock, tick] = useState(0),
    [fire, party] = useState(false),
    [line, next] = useState(0),
    [toast, note] = useState("");
  const social = p !== 14;
  const init = useRef<Promise<void> | null>(null);
  const send = useCallback(async (action: string, payload = {}) => {
    try {
      if (cloud)
        await (init.current ??= (async () => {
          if (!(await cloud.auth.getSession()).data.session) {
            const { error } = await cloud.auth.signInAnonymously();
            if (error) throw error;
          }
        })());
      const res = await fetch("/api", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:
            "Bearer " +
            (await cloud?.auth.getSession())?.data.session?.access_token,
        },
        body: JSON.stringify({ action, ...payload }),
      });
      const r = await res.json();
      if (r.error) {
        warn(r.error);
        return;
      }
      if (action !== "start") load(r);
      if (action !== "sync") warn("");
      return r;
    } catch {
      init.current = null;
      warn("Нет связи с сервером. Проверьте подключение и настройки Supabase.");
    }
  }, []);
  useEffect(() => {
    let now = Date.now();
    queueMicrotask(() => {
      vol(Number(localStorage.volume ?? 0.45));
      quality(localStorage.low === "1");
      tick(now);
    });
    const id = setInterval(() => {
      const t = Date.now();
      if (now < deadline && t >= deadline) {
        party(true);
        chime(true);
      }
      now = t;
      tick(now);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (phase !== 2 || !social) return;
    const sync = () => void send("sync");
    sync();
    const id = setInterval(sync, 8000);
    const channel = cloud
      ?.channel("winter-wall")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "wishes" },
        sync,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "hearts" },
        sync,
      )
      .subscribe();
    return () => {
      clearInterval(id);
      if (channel) cloud?.removeChannel(channel);
    };
  }, [phase, send, social]);
  useEffect(() => {
    if (p !== 15) return;
    const timers = final.map((_, i) =>
      setTimeout(
        () => {
          next(i);
          if (i === 1) chime(true);
        },
        2400 + 4200 * i,
      ),
    );
    return () => timers.forEach(clearTimeout);
  }, [p]);
  function go(i: number) {
    page(i);
    warn("");
    note("");
    show(0);
    next(-1);
    window.scrollTo(0, 0);
  }
  function play(i: number) {
    const a = (i + tracks.length) % tracks.length;
    change(a);
    music(mute ? 0 : v, a);
  }
  const me = data?.players?.find((a) => a.id === data.u);
  const seconds = Math.max(0, Math.ceil((deadline - clock) / 1000));
  const outdoor = phase < 2 || p >= 15;
  function flake(n: number, left: string, top: string) {
    return (
      me &&
      !me.flakes.includes(n) && (
        <button
          className="flake"
          style={{ left, top }}
          aria-label="Золотая снежинка"
          onClick={async () => {
            if (await send("flake", { n })) {
              chime();
              note("+25 · " + wishes[30 + n]);
              setTimeout(() => note(""), 5000);
            }
          }}
        >
          <Snowflake size={23} />
        </button>
      )
    );
  }
  return (
    <MotionConfig reducedMotion="user">
      <div
        className={
          (phase === 2 && !social ? "reading " : "") +
          "world phase" +
          phase +
          (outdoor ? " out" : "") +
          (p === 15 ? " finale" : "") +
          (low ? " low" : "") +
          ([8, 9, 10].includes(p) ? " desk" : p < 4 || p === 13 ? " field" : "")
        }
      >
        <div className="scene">
          <div className="cabin">
            <div className="lights">
              {[
                [14.6, 42],
                [85.5, 46],
                [44, 73],
                [56.3, 73],
                [11, 84],
                [90, 84],
                [33, 60],
                [66, 60],
                [38, 58],
                [62, 58],
                [38, 73],
                [62, 73],
              ].map(([x, y], i) => (
                <i
                  key={i}
                  style={{
                    left: x + "%",
                    top: y + "%",
                    animationDelay: -i * 0.51 + "s",
                  }}
                />
              ))}
            </div>
            <div className="door">
              <i />
            </div>
            <div className="smoke">〰</div>
          </div>
        </div>
        <header>
          <div className="brand">
            <Snowflake />
            Together <em>2027</em>
          </div>
          <nav>
            {phase === 2 && social && me && (
              <>
                <button title="Гостиная" onClick={() => go(14)}>
                  <House />
                </button>
                <button title="Приключения" onClick={() => go(13)}>
                  <Menu />
                </button>
              </>
            )}
            <button title="Музыка" onClick={() => show(panel === 1 ? 0 : 1)}>
              {mute ? <VolumeX /> : <Music2 />}
            </button>
            <button title="Настройки" onClick={() => show(panel === 2 ? 0 : 2)}>
              <Settings2 />
            </button>
          </nav>
        </header>
        {panel > 0 && (
          <aside>
            {panel === 1 ? (
              <>
                <p>{tracks[song]}</p>
                <button title="Назад" onClick={() => play(song - 1)}>
                  <SkipBack />
                </button>
                <button
                  title="Звук"
                  onClick={() => {
                    music(mute ? v : 0, song);
                    silence(!mute);
                  }}
                >
                  {mute ? <VolumeX /> : <Volume2 />}
                </button>
                <button title="Далее" onClick={() => play(song + 1)}>
                  <SkipForward />
                </button>
                <input
                  aria-label="Громкость"
                  type="range"
                  step=".01"
                  min="0"
                  max="1"
                  value={v}
                  onChange={(e) => {
                    vol(+e.target.value);
                    localStorage.volume = e.target.value;
                    volume(+e.target.value);
                    silence(false);
                  }}
                />
              </>
            ) : (
              <>
                <p>Качество графики</p>
                {["Высокое", "Низкое"].map((a, i) => (
                  <button
                    className={+low === i ? "active" : ""}
                    key={a}
                    onClick={() => {
                      quality(!!i);
                      localStorage.low = i;
                    }}
                  >
                    {a}
                  </button>
                ))}
              </>
            )}
          </aside>
        )}
        {phase < 2 ? (
          <main className="intro">
            <div className="orn">
              ✧ <b>✦</b> ✧
            </div>
            <h1>
              Прежде чем начнётся новый год,
              <br />
              <em>хочется пожелать вам кое-что важное…</em>
            </h1>
            <button
              className="gold enter"
              disabled={phase === 1}
              onClick={() => {
                stage(1);
                show(0);
                play(song);
                chime();
                setTimeout(
                  () => {
                    inside();
                    stage(2);
                  },
                  matchMedia("(prefers-reduced-motion: reduce)").matches
                    ? 80
                    : 4000,
                );
              }}
            >
              <Sparkles /> Открыть новогоднюю сказку
            </button>
          </main>
        ) : p === 14 ? (
          <Story visit={() => go(13)}>
            {seconds ? (
              <div className="counter">
                {[
                  Math.floor(seconds / 86400),
                  Math.floor(seconds / 3600) % 24,
                  Math.floor(seconds / 60) % 60,
                  seconds % 60,
                ].map((a, i) => (
                  <div key={i}>
                    {String(a).padStart(2, "0")}
                    <small>{["дней", "часов", "минут", "секунд"][i]}</small>
                  </div>
                ))}
              </div>
            ) : (
              <h2>С Новым 2027 годом!</h2>
            )}
            <button
              onClick={() => {
                party(true);
                chime(true);
              }}
            >
              Запустить салют
            </button>
          </Story>
        ) : !me ? (
          <main className="box">
            <button className="back" onClick={() => go(14)}>
              ← К поздравлению
            </button>
            {data?.signup ? (
              <Profile send={send} />
            ) : (
              <h2 className="pulse">❄ Открываем домик…</h2>
            )}
          </main>
        ) : p >= 15 ? (
          <main className="ending">
            <h1 key={line}>
              {p === 16 ? "Легенда зимы · 10 из 10" : final[line]}
            </h1>
            <button onClick={() => go(14)}>В гостиную</button>
          </main>
        ) : (
          <motion.main
            className="box"
            key={p}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <button className="back" onClick={() => go(p === 13 ? 14 : 13)}>
              ← {p === 13 ? "К поздравлению" : "Приключения"}
            </button>
            {p === 13 && (
              <>
                {flake(0, "3%", "13%")}
                {flake(1, "4%", "92%")}
                {flake(2, "91%", "91%")}
              </>
            )}
            <Hall p={p} data={data!} me={me} send={send} go={go} />
            {[13, 7, 8, 4, 5, 9, 10].map(
              (id, i) =>
                p === id && (
                  <span key={i}>
                    {flake(i + 3, i % 2 ? "4%" : "89%", 18 + i * 9 + "%")}
                  </span>
                ),
            )}
          </motion.main>
        )}
        {fire && (
          <div className="overlay">
            <h1>С Новым 2027 годом!</h1>
            <button onClick={() => party(false)}>
              <X /> Закрыть
            </button>
          </div>
        )}
        <Effects
          entering={phase === 1}
          low={low}
          fire={fire || p === 16 || (p === 15 && line >= 1)}
        />
        {(error || toast) && (
          <button
            className="toast"
            onClick={() => {
              warn("");
              note("");
              send("sync");
            }}
          >
            {error || toast}
          </button>
        )}
      </div>
    </MotionConfig>
  );
}
