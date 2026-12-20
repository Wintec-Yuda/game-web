"use client";

import { useEffect, useRef, useState } from "react";
import Art from "./Art";
import Monster, { type Mood } from "./Monster";
import SoundButton from "./SoundButton";
import Stage, { type Result } from "./Stages";
import { makeOrders, starsFor, type Chapter, type Order } from "@/lib/chapters";
import { play } from "@/lib/sound";
import { hush, speak } from "@/lib/speech";
import { addWords, saveStar } from "@/lib/store";
import { WORDS } from "@/lib/words";

interface Props {
  chapter: Chapter;
  number: number;
  onBack: () => void;
  onNext?: () => void;
}

export default function Play({ chapter, number, onBack, onNext }: Props) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [round, setRound] = useState(0);
  const [mood, setMood] = useState<Mood>("idle");
  const [talking, setTalking] = useState(false);
  const [said, setSaid] = useState("");
  const [locked, setLocked] = useState(false);
  const [hint, setHint] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState(false);
  const [feed, setFeed] = useState<Result["feed"]>();
  const [wear, setWear] = useState<Record<string, string>>({});
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  useEffect(() => () => { timers.current.forEach(clearTimeout); hush(); }, []);

  const order = orders?.[round];
  const rest: Mood = chapter.kind === "action" && !done ? "sick" : "idle";

  const say = (text: string, slow = false) => {
    setSaid(text);
    setTalking(true);
    speak(text, { slow, onEnd: () => setTalking(false) });
    later(() => setTalking(false), 4000);
  };

  useEffect(() => {
    if (!order || done) return;
    setMood("idle");
    setHint(false);
    setFeed(undefined);
    later(() => say(order.say), 500);
  }, [order, done]); // eslint-disable-line react-hooks/exhaustive-deps

  const answer = (result: Result) => {
    if (locked || !order) return;
    setLocked(true);
    if (!result.ok) {
      play("salah");
      setMistakes((m) => m + 1);
      setHint(true);
      setMood("no");
      say(result.reply);
      later(() => { setMood("idle"); setLocked(false); say(order.say); }, 2200);
      return;
    }
    addWords(order.words);
    play("benar");
    const finishReaction = () => {
      setFeed(undefined);
      setMood(result.mood ?? "yum");
      say(result.reply);
    };
    if (result.feed) {
      setFeed(result.feed);
      setMood("eat");
      later(finishReaction, 800);
    } else finishReaction();
    later(() => {
      setLocked(false);
      if (round + 1 < orders!.length) setRound(round + 1);
      else {
        saveStar(number - 1, starsFor(mistakes));
        play("menang");
        setDone(true);
        setMood("yum");
      }
    }, 3200);
  };

  const start = () => {
    speak(chapter.hello);
    setOrders(makeOrders(chapter));
    setRound(0);
    setMistakes(0);
    setDone(false);
  };

  const words = [...new Set(orders?.flatMap((o) => o.words) ?? [])];
  const shown = talking && mood === "idle" ? "talk" : mood === "idle" ? rest : mood;

  return (
    <main className="screen" style={{ background: chapter.bg }}>
      <div className="bar">
        <button className="btn" onClick={onBack}>← Peta</button>
        <strong>{chapter.icon} {number}. {chapter.title}</strong>
        <span className="row">
          {orders && <span className="progress" data-round={round + 1}>{round + 1}/{orders.length}</span>}
          <SoundButton />
        </span>
      </div>

      {!order ? (
        <div className="column intro">
          <div className="enter"><Monster look={chapter.monster} mood={rest === "sick" ? "sick" : "idle"} size={240} /></div>
          <p className="bubble">{chapter.hello}</p>
          <p className="story">{chapter.story}</p>
          <p className="muted">{chapter.how}</p>
          <button className="btn primary go" onClick={start}>▶ Mulai</button>
        </div>
      ) : (
        <>
          <div className="counter">
            <div className="who enter" key={number}>
              <Monster look={chapter.monster} mood={shown} size={170} wear={wear} />
              {feed && <span className="fly"><Art word={feed.word} color={feed.color} size={60} /></span>}
              {shown === "yum" && <span className="coins" aria-hidden="true">🪙✨🪙</span>}
            </div>
            <div className="speech">
              <p className="bubble" aria-live="polite">{said || "…"}</p>
              <div className="row">
                <button className="btn" onClick={() => say(order.say)}>🔊 Ulangi</button>
                <button className="btn" onClick={() => say(order.say, true)}>🐢 Pelan</button>
                <button className="btn" onClick={() => setHint(!hint)}>💡 Arti</button>
              </div>
              <p className="hint">{hint ? order.idn : " "}</p>
            </div>
          </div>
          {!done && <div className="stage"><Stage key={round} kind={order.kind ?? chapter.kind} order={order} locked={locked} answer={answer} wear={wear} setWear={setWear} /></div>}
        </>
      )}

      {done && (
        <div className="overlay">
          <div className="modal column">
            <h2>Chapter selesai!</h2>
            <div className="stars big" data-stars={starsFor(mistakes)}>{"★".repeat(starsFor(mistakes))}{"☆".repeat(3 - starsFor(mistakes))}</div>
            <Monster look={chapter.monster} mood="yum" size={110} wear={wear} />
            <p><strong>{chapter.friend}</strong> sekarang jadi teman warungmu, dan warung dapat hiasan {chapter.decor}</p>
            <div className="row">
              {words.map((w) => <button key={w} className="chip word-chip" onClick={() => speak(WORDS[w].en)}>{WORDS[w].pic} {WORDS[w].en}</button>)}
            </div>
            <div className="row">
              <button className="btn" onClick={onBack}>🗺️ Peta</button>
              <button className="btn" onClick={start}>🔁 Lagi</button>
              {onNext && <button className="btn primary" onClick={onNext}>Lanjut ▶</button>}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
