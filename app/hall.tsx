import { useState } from "react";
import { motion } from "framer-motion";
import Game, { Send } from "./game";
import { badges, dare, faces, fortunes, titles, truth, who } from "./data";
import { chime } from "./sound";
export function Avatar({ face }: { face: string }) {
  return face === faces[7] ? (
    <span aria-label="Пряничный человечек" role="img" className="ginger" />
  ) : (
    <>{face}</>
  );
}
type Player = {
  id: string;
  name: string;
  face: string;
  badges: number[];
  flakes: number[];
  fortune: number | null;
  online: boolean;
  wins: number;
  scores: { game: number; score: number; wins: number }[];
};
export type State = {
  u: string;
  signup?: boolean;
  players: Player[];
  wishes: {
    owner: string;
    id: string;
    body: string;
    style: number;
    hearts: string[];
  }[];
  tree: { owner: string; style: number; x: number; y: number; body: string }[];
  votes: { q: number; target: string; total: number }[];
  rooms: {
    code: string;
    host: string;
    members: string[];
    done: boolean;
    budget: string;
    exchange: string;
    recipient: string;
  }[];
  letter?: { body: string };
};
export const art = ["🔴", "✨", "⭐", "🍬", "🎀"];
export function Profile({ send, me }: { send: Send; me?: Player }) {
  const [name, set] = useState(me?.name || ""),
    [n, pick] = useState(me ? faces.indexOf(me.face) : 0);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send("name", { body: name, n });
      }}
    >
      <h2>{me ? "Мой профиль" : "Добро пожаловать!"}</h2>
      <input
        required
        placeholder="Ваше имя"
        maxLength={24}
        value={name}
        onChange={(e) => set(e.target.value)}
      />
      <p>Выберите новогодний образ</p>
      <div className="avatars">
        {faces.map((f, i) => (
          <button
            type="button"
            key={f}
            title={
              [
                "Снеговик",
                "Олень",
                "Пингвин",
                "Санта",
                "Эльф",
                "Медведь",
                "Лисёнок",
                "Пряничный человечек",
              ][i]
            }
            className={n === i ? "active" : ""}
            onClick={() => pick(i)}
          >
            <Avatar face={f} />
          </button>
        ))}
      </div>
      <button className="gold" disabled={!name.trim()}>
        {me ? "Сохранить" : "Войти в домик"}
      </button>
    </form>
  );
}
export default function Hall({
  p,
  data,
  send,
  go,
  me,
}: {
  p: number;
  data: State;
  send: Send;
  go: (i: number) => void;
  me: Player;
}) {
  const [body, write] = useState(""),
    [n, pick] = useState(0),
    [pos, move] = useState([50, 52]),
    [msg, say] = useState(""),
    [code, join] = useState(""),
    [date, when] = useState(""),
    [angle, turn] = useState(0),
    [busy, wait] = useState(false),
    [filter, sort] = useState(-1),
    [edit, toggle] = useState(false);
  const { players, rooms, wishes, votes, tree, u } = data;
  const name = (id: string) => {
    const a = players.find((v) => v.id === id);
    return a ? (
      <>
        <Avatar face={a.face} /> {a.name}
      </>
    ) : null;
  };
  const input = (size: number, h: string) => (
    <textarea
      placeholder={h}
      maxLength={size}
      value={body}
      onChange={(e) => write(e.target.value)}
    />
  );
  function choices(items: string[]) {
    return items.map((v, i) => (
      <button
        key={i}
        className={i === n ? "active" : ""}
        onClick={() => pick(i)}
      >
        {v}
      </button>
    ));
  }
  function submit(label: string, action: string, extra = {}) {
    return (
      <button
        className="gold"
        disabled={busy || !body.trim()}
        onClick={async () => {
          wait(true);
          if (await send(action, { n, body, ...extra })) {
            write("");
            chime();
          }
          wait(false);
        }}
      >
        {label}
      </button>
    );
  }
  if (p < 4) return <Game game={p} send={send} rank={() => go(11)} />;
  if (p === 13)
    return (
      <>
        <h2>{titles[p]}</h2>
        <div className="menu">
          {titles.slice(0, 13).map((l, i) => (
            <button key={l} onClick={() => go(i)}>
              <b>{"⛄ 🎁 🔔 🧩 🎄 🎭 🦌 🔮 💌 🎅 🔐 🏆 🧣".split(" ")[i]}</b>
              {l}
            </button>
          ))}
        </div>
        <button onClick={() => go(15)}>✦ Финальное поздравление</button>
        {me.flakes.length === 10 && (
          <button onClick={() => go(16)}>Тайная комната</button>
        )}
      </>
    );
  const rows = votes.filter((v) => v.q === n);
  return (
    <>
      <h2>{titles[p]}</h2>
      {p === 4 && (
        <>
          <p>
            Выберите украшение и коснитесь ветки. На общей ёлке у каждого своё
            место.
          </p>
          <div
            className="tree"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect(),
                y = Math.min(
                  90,
                  Math.max(
                    15,
                    Math.round(((e.clientY - r.top) / r.height) * 100),
                  ),
                ),
                w = Math.floor(y * 0.44);
              move([
                Math.max(
                  50 - w,
                  Math.min(
                    50 + w,
                    Math.round(((e.clientX - r.left) / r.width) * 100),
                  ),
                ),
                y,
              ]);
            }}
          >
            <div>🎄</div>
            {tree.map((o) => (
              <button
                key={o.owner}
                style={{ left: o.x + "%", top: o.y + "%" }}
                onClick={(e) => {
                  e.stopPropagation();
                  say(
                    players.find((player) => player.id === o.owner)?.name +
                      " · " +
                      o.body,
                  );
                }}
              >
                {art[o.style]}
              </button>
            ))}
            <b style={{ left: pos[0] + "%", top: pos[1] + "%" }}>{art[n]}</b>
          </div>
          {msg && <p>{msg}</p>}
          {choices(art)}
          {input(90, "Короткое пожелание")}
          {submit("Повесить украшение", "tree", { x: pos[0], y: pos[1] })}
          {tree.map((o) => (
            <p key={o.owner}>
              {art[o.style]} {name(o.owner)} · {o.body}
            </p>
          ))}
        </>
      )}
      {p === 5 && (
        <>
          <h3 key={msg}>{msg || "Что выбираете?"}</h3>
          {[truth, dare].map((a, i) => (
            <button
              key={i}
              onClick={() =>
                say(a[Math.floor(Math.random() * a.length)] + (i ? "!" : "?"))
              }
            >
              {i ? "Действие" : "Правда"}
            </button>
          ))}
        </>
      )}
      {p === 6 && (
        <>
          <small>
            Вопрос {n + 1} из {who.length}
          </small>
          <h3>Кто из нас {who[n]}?</h3>
          {rows.length
            ? players.map((v) => {
                const c = rows.find((r) => r.target === v.id)?.total || 0;
                return (
                  <div key={v.id}>
                    {name(v.id)} · {c}
                    <motion.hr
                      initial={{ width: 0 }}
                      animate={{
                        width:
                          (100 * c) / rows.reduce((a, r) => a + r.total, 0) +
                          "%",
                      }}
                    />
                  </div>
                );
              })
            : players.map((v) => (
                <button
                  key={v.id}
                  onClick={() => send("vote", { id: v.id, n })}
                >
                  {name(v.id)}
                </button>
              ))}
          <p>
            <button
              onClick={() =>
                pick(
                  (n + 1 + Math.floor(Math.random() * (who.length - 1))) %
                    who.length,
                )
              }
            >
              Случайный вопрос
            </button>
            <select
              aria-label="Номер вопроса"
              value={n}
              onChange={(e) => pick(+e.target.value)}
            >
              {who.map((_, i) => (
                <option key={i} value={i}>
                  № {i + 1}
                </option>
              ))}
            </select>
          </p>
        </>
      )}
      {p === 7 && (
        <>
          <div
            className="wheel"
            style={{ transform: "rotate(" + angle + "deg)" }}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <b
                key={i}
                style={{
                  transform: "rotate(" + i * 30 + "deg) translateY(-100px)",
                }}
              >
                {"✦❄☽✧"[i % 4]}
              </b>
            ))}
          </div>
          {!busy && <h3>{msg}</h3>}
          <button
            className="gold"
            disabled={busy}
            onClick={async () => {
              wait(true);
              const r = await send("spin");
              if (!r) {
                wait(false);
                return;
              }
              turn(angle + 1440 + (r.result % 12) * 30);
              setTimeout(() => {
                say(fortunes[r.result]);
                wait(false);
                chime();
              }, 2800);
            }}
          >
            Крутить колесо
          </button>
          {me.fortune !== null && !busy && (
            <p>Ваше предсказание на 2027 год · {fortunes[me.fortune]}</p>
          )}
        </>
      )}
      {p === 8 && (
        <>
          {choices(["Еловая", "Клюквенная", "Ванильная"])}
          {input(350, "Напишите поздравление…")}
          {["🎄", "🎁", "❤️", "❄️"].map((a) => (
            <button key={a} onClick={() => write((body + a).slice(0, 350))}>
              {a}
            </button>
          ))}
          <div>{submit("Опубликовать", "wish")}</div>
          <div className="wall">
            {wishes.map((w) => (
              <article className={"card c" + w.style} key={w.id}>
                <small>{name(w.owner)}</small>
                <p>{w.body}</p>
                <button onClick={() => send("heart", { id: w.id })}>
                  {w.hearts.includes(u) ? "❤️" : "♡"} {w.hearts.length}
                </button>
                {w.owner === u && (
                  <button onClick={() => send("delete", { id: w.id })}>
                    Удалить
                  </button>
                )}
              </article>
            ))}
          </div>
        </>
      )}
      {p === 9 && (
        <>
          <p>Вы участвуете как {name(u)}</p>
          <input
            placeholder="Код приглашения"
            value={code}
            onChange={(e) => join(e.target.value)}
          />
          <button disabled={!code} onClick={() => send("join", { code })}>
            Присоединиться
          </button>
          <details open={!rooms.length}>
            <summary>Новая комната</summary>
            <input
              placeholder="Бюджет подарка"
              value={body}
              onChange={(e) => write(e.target.value)}
            />
            <label>
              Дата обмена
              <input
                required
                type="date"
                value={date}
                onChange={(e) => when(e.target.value)}
              />
            </label>
            {date && submit("Создать комнату", "create", { x: date })}
          </details>
          {rooms.map((r) => (
            <section key={r.code}>
              <h3>
                Код · <code>{r.code}</code>
              </h3>
              <p>
                {r.budget} · {r.exchange}
              </p>
              {r.members.map((id) => (
                <span key={id}> {name(id)} </span>
              ))}
              {r.done ? (
                <h3>Вы дарите подарок · {name(r.recipient)}</h3>
              ) : r.host === u ? (
                <div>
                  <button onClick={() => send("draw", { code: r.code })}>
                    Провести жеребьёвку
                  </button>
                </div>
              ) : (
                <p>Ждём жеребьёвку</p>
              )}
            </section>
          ))}
        </>
      )}
      {p === 10 && (
        <>
          <div className="chest">🔒</div>
          <p>Открытие 31 декабря 2027 года · Бишкек</p>
          {data.letter ? (
            <h3>{data.letter.body || "Ваше письмо запечатано"}</h3>
          ) : (
            <>
              {input(
                4000,
                "Чего я хочу достичь? О чём мечтаю? Что изменю? Чего пожелаю себе?",
              )}
              <p>Доступ останется в этом браузере. Сохраните данные сайта.</p>
              {submit("Запечатать письмо", "letter")}
            </>
          )}
        </>
      )}
      {p === 11 && (
        <>
          <select value={filter} onChange={(e) => sort(+e.target.value)}>
            {[
              "Общий рейтинг",
              ...titles.slice(0, 3),
              "Пары · лёгкий",
              "Пары · средний",
              "Пары · сложный",
            ].map((l, i) => (
              <option key={l} value={i - 1}>
                {l}
              </option>
            ))}
          </select>
          <p>Сумма личных рекордов и 25 очков за каждую снежинку</p>
          {players
            .map((v) => ({
              ...v,
              total: v.scores.reduce(
                (a, r) =>
                  a + (filter === -1 || r.game === filter ? r.score : 0),
                filter < 0 ? v.flakes.length * 25 : 0,
              ),
              count:
                filter < 0
                  ? v.wins
                  : v.scores.find((r) => r.game === filter)?.wins || 0,
            }))
            .filter(
              (v) => filter < 0 || v.scores.some((r) => r.game === filter),
            )
            .sort((a, b) => b.total - a.total)
            .map((v, i) => (
              <section key={v.id}>
                {["🥇", "🥈", "🥉"][i] || i + 1} {name(v.id)} · {v.total} очков
                · Побед {v.count}
                <div>{v.badges.map((b) => badges[b]).join(" · ")}</div>
              </section>
            ))}
        </>
      )}
      {p === 12 && (
        <>
          <p>Онлайн · {players.filter((v) => v.online).length}</p>
          {players.map((v) => (
            <section key={v.id}>
              {v.online ? "🟢 " : ""}
              {name(v.id)}
              <div>{v.badges.map((b) => badges[b]).join(" · ")}</div>
            </section>
          ))}
          <button onClick={() => toggle(!edit)}>Изменить профиль</button>
          {edit && <Profile send={send} me={me} />}
        </>
      )}
    </>
  );
}
