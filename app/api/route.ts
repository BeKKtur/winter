import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomInt, randomUUID, randomBytes, createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import postgres from "postgres";
import { replay } from "../play";
import { faces, fortunes, who } from "../data";
type Query = (
  sql: string,
  ...args: unknown[]
) => Promise<Record<string, any>[]>;
const url = process.env.DATABASE_URL;
const remote = url ? postgres(url, { prepare: false, max: 3 }) : null;
async function local() {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite(
    process.env.WINTER_E2E === "1" ? "memory://" : ".winter-data",
  );
  if (
    !(await db.query("select 1 from pg_tables where tablename='players'")).rows
      .length
  )
    await db.exec(readFileSync("supabase/migrations/001.sql", "utf8"));
  return db;
}
const cache = globalThis as typeof globalThis & {
  winter?: ReturnType<typeof local>;
};
function check(
  ok: unknown,
  msg = "Проверьте данные и повторите попытку.",
): asserts ok {
  if (!ok) throw new RangeError(msg);
}
function str(x: unknown, n = 40) {
  check(typeof x === "string" && x.trim() && x.length <= n);
  return x.trim();
}
function num(x: number, n: number) {
  check(Number.isInteger(x) && x >= 0 && x < n);
  return x;
}
export async function POST(req: NextRequest) {
  try {
    check(req.headers.get("content-type") === "application/json");
    const raw = await req.text();
    check(raw.length < 50000);
    const { action: a, n, body, x, y, code, id, log } = JSON.parse(raw);
    let u: string;
    const token = req.cookies.get("winter")?.value || randomUUID();
    if (remote) {
      const auth = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      );
      const { data } = await auth.auth.getUser(
        req.headers.get("authorization")?.slice(7) || "",
      );
      check(data.user, "Войдите снова. Проверьте анонимный вход Supabase.");
      u = data.user.id;
    } else {
      check(
        !process.env.VERCEL && !process.env.NEXT_PUBLIC_SUPABASE_URL,
        "Подключите базу Supabase.",
      );
      u = createHash("sha256")
        .update(token)
        .digest("hex")
        .slice(0, 32)
        .replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
    }
    async function run(q: Query) {
      const one = async (sql: string, ...p: unknown[]) =>
        (await q(sql, ...p))[0];
      const minute = Math.floor(Date.now() / 60000);
      check(
        (
          await one(
            "insert into limits values($1,$2,1) on conflict(owner) do update set hits=case when limits.minute=$2 then limits.hits+1 else 1 end,minute=$2 returning hits",
            u,
            minute,
          )
        ).hits <= 90,
        "Слишком часто. Подождите минуту.",
      );
      const badge = (b: number) =>
        q("insert into badges values($1,$2) on conflict do nothing", u, b);
      if (a === "name")
        await q(
          "insert into players(id,name,face) values($1,$2,$3) on conflict(id) do update set name=$2,face=$3",
          u,
          str(body, 24),
          faces[num(n, 8)],
        );
      const me = await one(
        "update players set seen=now() where id=$1 returning *",
        u,
      );
      if (!me) return { signup: true };
      let result;
      if (a === "spin") {
        result = randomInt(fortunes.length);
        await q(
          "update players set fortune=coalesce(fortune,$2) where id=$1",
          u,
          result,
        );
        await badge(3);
      }
      if (a === "start") {
        await q("delete from rounds where owner=$1 and score is null", u);
        return one(
          "insert into rounds(id,owner,game,seed) values($1,$2,$3,$4) returning id,seed",
          randomUUID(),
          u,
          num(n, 6),
          randomInt(1, 2147483600),
        );
      }
      if (a === "finish") {
        const r = await one(
          "select *,extract(epoch from now()-started)*1000 elapsed from rounds where id=$1 and owner=$2 and score is null for update",
          id,
          u,
        );
        check(
          r &&
            Array.isArray(log) &&
            log.length <= 1200 &&
            log.every((l) => Array.isArray(l) && l.length <= 4),
        );
        const g = r.game,
          res = replay(g, r.seed, log, Number(r.elapsed));
        check(
          res.done && (g !== 1 || log.length === 601) && r.elapsed < 3600000,
        );
        const won = res.score >= [400, 150, 140, 1, 1, 1][g];
        await q(
          "update rounds set score=$2,won=$3 where id=$1",
          id,
          res.score,
          won,
        );
        if (won && g < 3) await badge(g);
      }
      if (a === "wish") {
        await q(
          "insert into wishes(id,owner,body,style) values($1,$2,$3,$4)",
          randomUUID(),
          u,
          str(body, 350),
          num(n, 3),
        );
        await badge(4);
      }
      if (a === "delete")
        await q("delete from wishes where id=$1 and owner=$2", id, u);
      if (
        a === "heart" &&
        !(
          await q(
            "delete from hearts where wish=$1 and owner=$2 returning owner",
            id,
            u,
          )
        ).length
      )
        await q("insert into hearts values($1,$2)", u, id);
      if (a === "tree") {
        check(Math.abs(x - 50) <= y * 0.44 + 5 && y >= 15 && y <= 90);
        await q(
          "insert into ornaments values($1,$2,$3,$4,$5) on conflict(owner) do update set body=$2,style=$3,x=$4,y=$5",
          u,
          str(body, 90),
          num(n, 5),
          num(x, 101),
          num(y, 101),
        );
      }
      if (a === "vote")
        await q(
          "insert into votes select $1,$2,id from players where id=$3 on conflict do nothing",
          u,
          num(n, who.length),
          id,
        );
      if (a === "letter")
        await q(
          "insert into letters values($1,$2) on conflict do nothing",
          u,
          str(body, 4000),
        );
      if (a === "flake") {
        await q(
          "insert into flakes values($1,$2) on conflict do nothing",
          u,
          num(n, 10),
        );
        const total = Number(
          (await one("select count(*) c from flakes where owner=$1", u)).c,
        );
        if (total >= 5) await badge(5);
        if (total === 10) await badge(6);
      }
      if (a === "create" || a === "join") {
        const c =
          a === "create"
            ? randomBytes(6).toString("hex")
            : str(code).toLowerCase();
        if (a === "create")
          await q(
            "insert into rooms(code,host,budget,exchange) values($1,$2,$3,$4)",
            c,
            u,
            str(body),
            str(x),
          );
        check(
          await one(
            "select code from rooms where code=$1 and not done for update",
            c,
          ),
          "Комната не найдена или жеребьёвка уже прошла.",
        );
        await q(
          "insert into guests(code,owner) values($1,$2) on conflict do nothing",
          c,
          u,
        );
      }
      if (a === "draw") {
        check(
          await one(
            "select code from rooms where host=$1 and code=$2 and not done for update",
            u,
            code,
          ),
        );
        const list = await q(
          "select owner from guests where code=$1 order by random()",
          code,
        );
        check(list.length >= 2, "Пригласите ещё хотя бы одного участника.");
        for (const [i, p] of list.entries())
          await q(
            "update guests set recipient=$3 where code=$1 and owner=$2",
            code,
            p.owner,
            list[(i + 1) % list.length].owner,
          );
        await q("update rooms set done=true where code=$1", code);
      }
      const players = await q(
        `select id,name,face,seen>now()-interval '35 seconds' online,case when id=$1 then fortune end fortune,
array(select badge from badges where owner=p.id) badges,
array(select n from flakes where owner=p.id) flakes,
(select count(*)::int from rounds where owner=p.id and won) wins,
coalesce((select json_agg(r) from (select game,max(score) score,count(*) filter(where won)::int wins from rounds where owner=p.id and score is not null group by game) r),'[]') scores from players p order by id`,
        u,
      );
      return {
        u,
        result,
        players,
        wishes: await q(
          "select *,array(select owner from hearts where wish=w.id) hearts from wishes w order by posted desc",
        ),
        tree: await q("select * from ornaments"),
        votes: await q(
          "select q,target,count(*)::int total from votes where q in(select q from votes where owner=$1) group by q,target",
          u,
        ),
        rooms: await q(
          `select code,host,budget,exchange::text,done,recipient,array(select owner from guests where code=r.code) members from rooms r join guests using(code) where owner=$1`,
          u,
        ),
        letter: await one(
          "select case when now() >= timestamptz '2027-12-31 00:00:00+06' then body end body from letters where owner=$1",
          u,
        ),
      };
    }
    const out = remote
      ? await remote.begin((tx) =>
          run(async (sql, ...args) =>
            Array.from(await tx.unsafe(sql, args as string[])),
          ),
        )
      : await (
          await (cache.winter ??= local())
        ).transaction((tx) =>
          run(
            async (sql, ...args) =>
              (await tx.query<Record<string, any>>(sql, args)).rows,
          ),
        );
    const response = NextResponse.json(out);
    if (!remote)
      response.cookies.set("winter", token, {
        httpOnly: true,
        sameSite: "strict",
        maxAge: 63072000,
      });
    return response;
  } catch (e) {
    if (!(e instanceof RangeError))
      console.error(e instanceof Error ? e.message : "Ошибка");
    return NextResponse.json(
      {
        error:
          e instanceof RangeError
            ? e.message
            : "Не удалось выполнить запрос. Проверьте подключение и данные.",
      },
      { status: 400 },
    );
  }
}
