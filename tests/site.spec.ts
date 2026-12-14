import { test, expect, Page } from "@playwright/test";
test.setTimeout(160000);
const home = "http://127.0.0.1:3107";
async function click(p: Page, s: string) {
  await p.getByText(s, { exact: true }).first().click({ timeout: 6000 });
}
async function enter(p: Page, name: string) {
  p.on("pageerror", (e) => console.error(e.message));
  const response = await p.goto(home);
  expect(response?.status()).toBe(200);
  await p.waitForTimeout(700);
  await p.screenshot({ path: "/tmp/" + name + ".png" });
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBeTruthy();
  await p.locator(".enter").click();
  await p.getByText("Зимние развлечения для компании").click();
  await p.getByPlaceholder("Ваше имя").fill(name, { timeout: 15000 });
  await click(p, "Войти в домик");
  await p.locator(".menu").waitFor();
}
async function open(p: Page, n: number) {
  await p.getByTitle("Приключения", { exact: true }).click();
  await p.locator(".menu button").nth(n).click();
}
test("Компания", async ({ browser }) => {
  const a = await browser.newPage({ viewport: { width: 1440, height: 900 } }),
    b = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
  await enter(a, "Анна");
  await enter(b, "Иван");
  await open(a, 8);
  const message = "Счастья! " + Date.now();
  await a.locator("textarea").fill(message);
  await click(a, "Опубликовать");
  await open(b, 8);
  const card = b.locator("article").filter({ hasText: message });
  await card.waitFor({ timeout: 13000 });
  await card.locator("button").first().click();
  await expect(card).toContainText("1");
  await open(a, 9);
  await a.getByPlaceholder("Бюджет подарка").fill("500 сом");
  await a.locator("[type=date]").fill("2026-12-31");
  await click(a, "Создать комнату");
  const code = await a.locator("code").innerText();
  await open(b, 9);
  await b.getByPlaceholder("Код приглашения").fill(code);
  await click(b, "Присоединиться");
  await b.locator("code").waitFor();
  await click(a, "Провести жеребьёвку");
  await expect(a.locator("section")).toContainText("Иван");
  await expect(b.locator("section")).toContainText("Вы дарите подарок", {
    timeout: 12000,
  });
  await open(a, 10);
  await a.locator("textarea").fill("секрет");
  await a.locator(".gold").click();
  await expect(a.locator("main")).toContainText("запечатано");
  await open(a, 4);
  await a.locator("textarea").fill("Чудес");
  await click(a, "Повесить украшение");
  await open(b, 4);
  await expect(b.locator("main")).toContainText("Чудес", { timeout: 12000 });
  await open(b, 6);
  await b.locator("main button").nth(1).click();
  await b.locator("hr").first().waitFor();
  await open(b, 5);
  await click(b, "Правда");
  await click(b, "Действие");
  await open(a, 7);
  await click(a, "Крутить колесо");
  await expect(a.locator("main")).toContainText("Ваше предсказание");
  await open(a, 12);
  await open(a, 11);
  await a.getByTitle("Гостиная").click();
  await click(a, "Запустить салют");
  await click(a, "Закрыть");
});
test("Игры", async ({ browser }) => {
  const pages = await Promise.all(
    [0, 1, 2, 3].map(async (g) => {
      const p = await browser.newPage({ reducedMotion: "reduce" });
      await enter(p, "Игрок" + g);
      await open(p, g);
      await click(p, "Начать игру");
      return p;
    }),
  );
  await Promise.all(
    pages.map(async (p, g) => {
      if (g === 0) {
        await p.locator(".arena").waitFor();
        for (let i = 0; i < 5; i++) {
          await p
            .locator(".arena span:not(.hit)")
            .first()
            .click({ force: true });
          await p.waitForTimeout(200);
        }
      }
      if (g === 1) {
        await p.keyboard.down("ArrowRight");
        await p.waitForTimeout(450);
        await p.keyboard.up("ArrowRight");
      }
      if (g === 2)
        for (let i = 0; i < 10; i++) {
          await p.locator("main button").nth(1).click();
          await p.waitForTimeout(400);
        }
      if (g === 3) {
        const seen: Record<string, string> = {};
        const cards = p.locator(".pairs button");
        for (let i = 0; i < 12; i++) {
          await cards.nth(i).click();
          await p.waitForTimeout(130);
          seen[i] = (await cards.nth(i).isVisible())
            ? await cards.nth(i).innerText()
            : "";
          if (i % 2) await p.waitForTimeout(700);
        }
        for (let i = 0; i < 12 && (await cards.count()); i++)
          if (await cards.nth(i).isEnabled()) {
            await cards.nth(i).click();
            await p.waitForTimeout(150);
            await cards
              .nth(
                Object.values(seen).findIndex(
                  (v, j) => j !== i && v === seen[i],
                ),
              )
              .click();
            await p.waitForTimeout(150);
          }
      }
      await expect(p.locator("main")).toContainText("Результат сохранён", {
        timeout: 70000,
      });
    }),
  );
});
test("Секреты, настройки и проверка доступа", async ({ browser }) => {
  const a = await browser.newPage({
    viewport: { width: 375, height: 810 },
    reducedMotion: "reduce",
  });
  await enter(a, "Звезда");
  await a.getByTitle("Музыка").click();
  await a.getByTitle("Далее").click();
  await a.getByTitle("Назад").click();
  await a.getByTitle("Звук").click();
  await a.getByTitle("Настройки").click();
  await click(a, "Низкое");
  await a.getByTitle("Настройки").click();
  for (const p of [-1, -1, -1, -1, 7, 8, 4, 5, 9, 10]) {
    if (p === 13) await a.getByTitle("Приключения", { exact: true }).click();
    else if (p >= 0) await open(a, p);
    const count = await a.locator(".flake").count();
    await a.locator(".flake").first().click({ timeout: 5000 });
    await expect(a.locator(".flake")).toHaveCount(count - 1);
  }
  await a.getByTitle("Приключения", { exact: true }).click();
  await click(a, "Тайная комната");
  await click(a, "В гостиную");
  await click(a, "Зимние развлечения для компании");
  await a.getByTitle("Приключения", { exact: true }).click();
  await click(a, "✦ Финальное поздравление");
  await expect(a.locator(".ending h1")).toContainText("Ещё один год");
  const api = async (data: object) => a.request.post(home + "/api", { data });
  const secret = await (
    await api({ action: "letter", body: "приватное письмо" })
  ).json();
  expect(secret.letter.body).toBeNull();
  expect(secret.rooms).toHaveLength(0);
  expect((await api({ action: "finish", score: 999999 })).ok()).toBeFalsy();
  expect((await api({ action: "flake", n: 10 })).ok()).toBeFalsy();
});
test("Приватность и серверные правила", async ({ playwright }) => {
  const clients = await Promise.all(
    ["Ёлка", "Снег", "Вьюга"].map(async (body) => {
      const c = await playwright.request.newContext();
      const post = async (action: string, params = {}) =>
        (await c.post(home + "/api", { data: { action, ...params } })).json();
      const { u } = await post("name", { body, n: 0 });
      return { post, u };
    }),
  );
  const [a, b, c] = clients;
  const { rooms } = await a.post("create", { body: "100", x: "2027-01-02" });
  const code = rooms[0].code;
  await b.post("join", { code });
  expect((await c.post("sync")).rooms).toHaveLength(0);
  await c.post("join", { code });
  expect((await b.post("draw", { code })).error).toBeTruthy();
  await a.post("draw", { code });
  const recipients = new Set();
  for (const client of clients) {
    const state = await client.post("sync");
    expect(state.rooms).toHaveLength(1);
    expect(state.rooms[0].recipient).not.toBe(client.u);
    recipients.add(state.rooms[0].recipient);
  }
  expect(recipients.size).toBe(3);
  const wall = await a.post("wish", { body: "Тест прав", n: 0 });
  const id = wall.wishes.find((w: { owner: string }) => w.owner === a.u).id;
  expect(
    (await b.post("delete", { id })).wishes.some(
      (w: { id: string }) => w.id === id,
    ),
  ).toBeTruthy();
  expect(
    (await a.post("delete", { id })).wishes.some(
      (w: { id: string }) => w.id === id,
    ),
  ).toBeFalsy();
  const r = await a.post("start", { n: 1 });
  expect(
    (await a.post("finish", { id: r.id, score: 100000, log: [] })).error,
  ).toBeTruthy();
  expect((await a.post("letter", { body: "письмо" })).letter.body).toBeNull();
  expect((await b.post("sync")).letter).toBeUndefined();
});
for (const width of [390, 1440]) {
  test("Открытка " + width, async ({ browser }) => {
    const p = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      reducedMotion: "reduce",
    });
    await p.goto(home);
    await p.waitForTimeout(750);
    await p.screenshot({ path: "/tmp/front" + width + ".png" });
    await p.locator(".enter").click();
    await expect(p.locator(".greeting")).toBeVisible();
    await expect(p.locator("input")).toHaveCount(0);
    await p.waitForTimeout(750);
    await p.screenshot({ path: "/tmp/inside" + width + ".png" });
    await p.locator(".down").click();
    await expect(p.locator("#past")).toBeInViewport();
    for (const ball of await p.locator(".bauble").all()) {
      await ball.click();
      await expect(p.locator(".more h3")).toBeVisible();
    }
    await p
      .locator(".blessing")
      .screenshot({ path: "/tmp/balls" + width + ".png" });
    for (const gift of await p.locator(".parcel").all()) {
      await gift.click();
      await expect(p.locator(".surpriseText h3")).toBeVisible();
    }
    await p
      .locator(".surprises")
      .screenshot({ path: "/tmp/boxes" + width + ".png" });
    await click(p, "Открыть другой подарок");
    await p.locator("button.envelope").click();
    await expect(p.locator(".paper")).toContainText(
      "С наступающим Новым годом!",
    );
    expect(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  });
}
for (const width of [390, 1280]) {
  test("Раскрытие конверта " + width, async ({ browser }) => {
    const p = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 720 },
    });
    await p.goto(home);
    await p.locator(".enter").click();
    const envelope = p.locator("button.envelope");
    await envelope.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await p.waitForTimeout(1050);
    const before = await p.evaluate(() => scrollY);
    await envelope.click();
    await p.waitForTimeout(1090);
    await p.screenshot({ path: "/tmp/mid" + width + ".png" });
    await p.waitForTimeout(1050);
    const paper = p.locator(".paper");
    await expect(paper).toBeInViewport({ ratio: 0.99 });
    await p.screenshot({ path: "/tmp/open" + width + ".png" });
    await paper.locator("em").scrollIntoViewIfNeeded();
    await expect(paper.locator("em")).toBeInViewport();
    await p.getByLabel("Сложить письмо").click();
    await expect(p.locator("dialog")).not.toBeVisible();
    expect(Math.abs((await p.evaluate(() => scrollY)) - before)).toBeLessThan(
      2,
    );
    await p.locator(".readLetter").click();
    await p.keyboard.press("Escape");
    await expect(p.locator("dialog")).not.toBeVisible();
  });
}
