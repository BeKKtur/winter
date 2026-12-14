import { useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ChevronDown, MailOpen, Snowflake, X } from "lucide-react";
import { chime } from "./sound";

const ornaments = [
  [
    "Здоровья",
    "чтобы хватало сил на всё задуманное",
    "Пусть по утрам хочется потянуться и улыбнуться, а вечером ещё останутся силы на прогулку с любимыми людьми.",
  ],
  [
    "Счастья",
    "чтобы каждый день приносил радость",
    "Пусть даже в обычный вторник найдётся минута, когда захочется остановиться и подумать, как же сейчас хорошо.",
  ],
  [
    "Любви",
    "искренней, настоящей и взаимной",
    "Пусть вас встречают долгими объятиями, берегут ваши маленькие секреты и знают, когда достаточно просто быть рядом.",
  ],
  [
    "Удачи",
    "даже в самых неожиданных моментах",
    "Пусть случайное знакомство однажды станет дружбой, а поездка без плана подарит лучшие воспоминания года.",
  ],
  [
    "Достатка",
    "чтобы возможности не ограничивали мечты",
    "Пусть хватает и на большие планы, и на маленькие радости, и на возможность без повода порадовать дорогого человека.",
  ],
  [
    "Спокойствия",
    "чтобы на душе всегда было тепло",
    "Пусть за порогом дома остаётся суета, а внутри ждут тёплый свет, любимая музыка и время для себя.",
  ],
  [
    "Дружбы",
    "чтобы рядом оставались настоящие люди",
    "Пусть даже после долгой разлуки разговор начинается с той же шутки, на которой вы остановились в прошлый раз.",
  ],
  [
    "Вдохновения",
    "чтобы хотелось создавать и мечтать",
    "Пусть у каждой идеи найдётся свободный вечер, у каждой мечты — первый шаг, а рядом — тот, кто в вас верит.",
  ],
];
const personal =
  `Пусть в 2027 году у тебя получится даже то, что раньше казалось невозможным.
Пусть однажды ты проснёшься и поймёшь, что живёшь жизнью, о которой когда-то мечтал.
Пусть у тебя всегда будет причина улыбаться.
Пусть новый год приятно удивит тебя.
Пусть рядом будут люди, с которыми можно быть собой.
Желаю тебе увидеть рассвет в городе, который ты давно хочешь посетить.
Пусть этот год подарит тебе смелость сказать заветное «да».
Пусть у тебя будет столько времени для близких, сколько хочется.
Желаю тебе снова почувствовать то самое детское ожидание чуда.
Пусть в твоём доме часто звучит смех друзей.
Пусть любимое дело приносит тебе и радость, и достаток.
Желаю тебе весной получить очень хорошую новость.
Пусть каждый твой день начинается без спешки.
Пусть одна старая мечта найдёт дорогу в твой календарь.
Желаю тебе лета, которое захочется вспоминать всю зиму.
Пусть долгожданное письмо придёт в самый нужный миг.
Желаю тебе больше разговоров до рассвета с теми, кто понимает.
Пусть в этом году ты найдёшь место, куда захочется возвращаться.
Пусть твоя забота о других возвращается к тебе сторицей.
Желаю тебе ни разу не усомниться в том, что тебя любят.
Пусть у тебя появится маленькая традиция, которая переживёт десятилетия.
Пусть одна случайная встреча откроет тебе целый мир.
Желаю тебе научиться тому, что давно казалось слишком сложным.
Пусть твой труд заметят и оценят по достоинству.
Желаю тебе чаще говорить себе добрые слова.
Пусть у тебя хватит решимости начать с чистого листа.
Пусть в твоём доме будет уютно даже в самые пасмурные дни.
Пусть твой телефон чаще звонит с хорошими новостями.
Желаю тебе встреч, после которых хочется петь по дороге домой.
Пусть в путешествиях тебе всегда достаётся место у окна.
Пусть рядом с тобой будет человек, которому можно позвонить в любой час.
Желаю тебе целый год спать спокойно и просыпаться с лёгким сердцем.
Пусть самые дорогие тебе люди будут здоровы.
Пусть у тебя получится простить себе старые ошибки.
Желаю тебе получить в подарок то, о чём ты только подумал.
Пусть у тебя будет повод собрать всех за одним большим столом.
Пусть в новом году у тебя появится любимое занятие для души.
Желаю тебе смотреть на свой путь с тихой гордостью.
Пусть однажды твоя смелая идея станет чьей-то любимой историей.
Пусть следующий декабрь встретит тебя в объятиях самых родных людей.`.split(
    "\n",
  );
function Reveal({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.85, delay }}
    >
      {children}
    </motion.div>
  );
}
function Dust() {
  return (
    <span className="dust" aria-hidden>
      {Array.from({ length: 24 }, (_, i) => (
        <i
          key={i}
          style={{
            transform: "rotate(" + i * 15 + "deg)",
            animationDelay: (i % 5) * 0.065 + "s",
          }}
        />
      ))}
    </span>
  );
}
export default function Story({
  visit,
  children,
}: {
  visit: () => void;
  children: ReactNode;
}) {
  const [selected, select] = useState(-1),
    [gift, open] = useState(-1),
    [wish, setWish] = useState(-1);
  const envelope = useRef<HTMLButtonElement>(null);
  const reader = useRef<HTMLDialogElement>(null);
  function openLetter() {
    const dialog = reader.current!,
      bounds = envelope.current!.getBoundingClientRect();
    dialog.style.setProperty(
      "--start",
      bounds.top + bounds.height / 2 - innerHeight / 2 + "px",
    );
    dialog.showModal();
    const paper = dialog.querySelector("article")!;
    paper.scrollTop = 0;
    dialog.style.setProperty(
      "--fit",
      String((bounds.width * 0.93) / paper.offsetWidth),
    );
    dialog.style.setProperty(
      "--fold",
      Math.max(
        0,
        50 -
          (44 * bounds.height * paper.offsetWidth) /
            (bounds.width * 0.93 * paper.offsetHeight),
      ) + "%",
    );
    chime();
  }
  const folds = (
    <>
      <span className="pocket" />
      <i />
      <b>
        <Snowflake />
      </b>
    </>
  );

  return (
    <main className="story">
      <div className="chapter greeting">
        <div className="greetingText">
          <small>ВПЕРЕДИ НОВАЯ ГЛАВА</small>
          <h1>
            С наступающим
            <br />
            <em>Новым годом!</em>
          </h1>
          <div className="year">2027</div>
          <p>
            Пусть наступающий год принесёт каждому из вас счастье, душевное
            спокойствие, крепкое здоровье и множество прекрасных моментов. Пусть
            всё плохое останется в прошлом, а впереди ждут только добрые
            перемены, новые возможности и исполнение самых заветных желаний.
          </p>
        </div>
        <button
          className="down"
          aria-label="Листать дальше"
          onClick={() =>
            document.getElementById("past")?.scrollIntoView({
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
            })
          }
        >
          <ChevronDown />
        </button>
      </div>
      <div id="past" className="chapter past">
        <Reveal>
          <Snowflake />
          <h2>
            Спасибо, <em>2026</em>
          </h2>
        </Reveal>
        {[
          "Этот год был разным.",
          "В нём были радость и грусть, победы и ошибки, встречи и расставания.",
          "Но каждый прожитый день сделал нас немного сильнее, мудрее и опытнее.",
          "Пусть всё хорошее останется в нашей памяти, а всё плохое останется позади.",
          "Ведь впереди нас ждёт совершенно новая история.",
        ].map((line, i) => (
          <Reveal key={line} delay={i * 0.19}>
            <p>{line}</p>
          </Reveal>
        ))}
      </div>
      <div className="chapter blessing">
        <Reveal>
          <h2>Пусть в новом году…</h2>
          <p>Коснитесь ёлочного шара</p>
        </Reveal>
        <div className="garland">
          {ornaments.map(([title], i) => (
            <button
              key={title}
              className={"bauble b" + (i % 4)}
              aria-expanded={i === selected}
              onClick={() => {
                select(i === selected ? -1 : i);
                if (selected !== i && innerWidth <= 800)
                  requestAnimationFrame(() =>
                    document.querySelector(".more")?.scrollIntoView({
                      behavior: matchMedia("(prefers-reduced-motion: reduce)")
                        .matches
                        ? "instant"
                        : "smooth",
                      block: "nearest",
                    }),
                  );
                chime();
              }}
            >
              <span>✧</span>
              {title}
              <span>❄</span>
              {i === selected && <Dust />}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="more">
          {selected >= 0 ? (
            <div key={selected}>
              <h3>
                {ornaments[selected][0]} — {ornaments[selected][1]}.
              </h3>
              <p>{ornaments[selected][2]}</p>
            </div>
          ) : (
            <div className="orn">✦</div>
          )}
        </div>
      </div>
      <div className="chapter surprises">
        <Reveal>
          <h2>Каждому — маленькое чудо</h2>
          <p>Выберите свой подарок под ёлкой</p>
        </Reveal>
        <div className="boxes">
          {Array.from({ length: 6 }, (_, i) => (
            <button
              key={i}
              aria-label={"Подарок " + (i + 1)}
              aria-pressed={gift === i}
              className={"parcel parcel" + i}
              onClick={() => {
                if (i === gift) return;
                open(i);
                setWish(
                  (old) =>
                    (old +
                      1 +
                      Math.floor(
                        Math.random() * (personal.length - (old < 0 ? 0 : 1)),
                      )) %
                    personal.length,
                );
                chime(true);
              }}
            >
              <i />
              <b />
              <span />
              {i === gift && <Dust />}
            </button>
          ))}
        </div>
        <div className="surpriseText" aria-live="polite">
          {gift >= 0 && (
            <div key={gift}>
              <h3>{personal[wish]}</h3>
              <button onClick={() => open(-1)}>Открыть другой подарок</button>
            </div>
          )}
        </div>
      </div>
      <div className="chapter correspondence">
        <Reveal>
          <h2>
            Несколько слов
            <br />
            <em>от всего сердца</em>
          </h2>
        </Reveal>
        <button
          ref={envelope}
          className="envelope"
          aria-label="Открыть письмо"
          aria-haspopup="dialog"
          onClick={openLetter}
        >
          {folds}
        </button>
        <button className="readLetter" onClick={openLetter}>
          <MailOpen /> Открыть письмо
        </button>
        <dialog
          ref={reader}
          className="reader"
          aria-label="Письмо от всего сердца"
          onClick={(e) => {
            if (e.target === e.currentTarget) e.currentTarget.close();
          }}
        >
          <div className="envelope" aria-hidden="true">
            {folds}
          </div>
          <button
            className="foldLetter"
            aria-label="Сложить письмо"
            onClick={() => reader.current?.close()}
          >
            <X />
          </button>
          <article className="paper">
            <div className="orn">✦</div>
            <p>
              Хочется пожелать вам в наступающем году не только успехов и
              достижений, но и простого человеческого счастья.
            </p>
            <p>
              Чтобы дома всегда было тепло. Чтобы близкие были здоровы. Чтобы
              было кому рассказать о своём дне и с кем разделить радость.
            </p>
            <p>
              Не бойтесь мечтать, пробовать новое и начинать сначала. Цените
              тех, кто рядом, радуйтесь мелочам и не забывайте жить настоящим.
            </p>
            <p>
              Пусть 2027 год станет для каждого из вас особенным. Пусть он будет
              наполнен добрыми людьми, искренними эмоциями и незабываемыми
              моментами.
            </p>
            <em>С наступающим Новым годом!</em>
          </article>
        </dialog>
      </div>
      <footer>
        {children}
        <div>
          <button onClick={visit}>Зимние развлечения для компании</button>
        </div>
      </footer>
    </main>
  );
}
