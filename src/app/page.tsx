"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import HeaderStatus from "@/components/HeaderStatus";
import CustomerBar from "@/components/CustomerBar";
import CoinTray from "@/components/CoinTray";
import Keypad from "@/components/Keypad";
import ResultModal from "@/components/ResultModal";
import {
  generateCustomer,
  getCustomerTier,
  type CustomerData,
  type GameMode,
} from "@/lib/gameLogic";
import {
  playCoin,
  playCorrect,
  playFanfare,
  playKey,
  playWrong,
  setMuted,
  startBgm,
  stopBgm,
  unlockAudio,
} from "@/lib/soundEngine";

const INITIAL_CUSTOMER: CustomerData = {
  coins: [],
  total: 0,
  answer: 0,
  seconds: 8,
};
const TARGET_CUSTOMERS = 15; // 1シフトの目標人数

export default function Home() {
  const [screen, setScreen] = useState<
    "title" | "playing" | "clear" | "gameover"
  >("title");
  const [gameMode, setGameMode] = useState<GameMode>("count");
  const [muted, setMutedState] = useState(true);
  const [queue, setQueue] = useState(2);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [customerNo, setCustomerNo] = useState(1);
  const [clearedCount, setClearedCount] = useState(0);
  const [customer, setCustomer] = useState<CustomerData>(INITIAL_CUSTOMER);
  const [trayHidden, setTrayHidden] = useState(false);
  const [input, setInput] = useState("");
  const [remaining, setRemaining] = useState(8);
  const [totalElapsed, setTotalElapsed] = useState(0); // 脳年齢算出用の累計経過秒数
  const [bestScore, setBestScore] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);

  const latest = useRef({
    screen,
    gameMode,
    queue,
    remaining,
    customerNo,
    combo,
    customer,
    input,
  });
  latest.current = {
    screen,
    gameMode,
    queue,
    remaining,
    customerNo,
    combo,
    customer,
    input,
  };

  useEffect(() => {
    try {
      setBestScore(Number(localStorage.getItem("resaji-best-score") || 0));
      setBestCombo(Number(localStorage.getItem("resaji-best-combo") || 0));
    } catch {
      /* storage may be disabled */
    }
  }, []);

  // フラッシュ記憶モード用：一定時間後にトレーにフタをする
  useEffect(() => {
    if (screen !== "playing" || !customer.hideAfter) {
      setTrayHidden(false);
      return;
    }
    setTrayHidden(false);
    const hideTimer = window.setTimeout(() => {
      setTrayHidden(true);
    }, customer.hideAfter * 1000);
    return () => window.clearTimeout(hideTimer);
  }, [screen, customer]);

  const nextCustomer = useCallback((number: number, mode: GameMode) => {
    const next = generateCustomer(number, mode);
    setCustomerNo(number);
    setCustomer(next);
    setRemaining(next.seconds);
    setTrayHidden(false);
    setInput("");
    playCoin();
  }, []);

  useEffect(() => {
    if (screen !== "playing") return;
    const timer = window.setInterval(() => {
      const state = latest.current;
      if (state.screen !== "playing") return;
      setTotalElapsed((t) => t + 0.1);
      if (state.remaining <= 0.1) {
        const newQueue = Math.min(10, state.queue + 2);
        setQueue(newQueue);
        setCombo(0);
        setRemaining(0);
        if (newQueue >= 10) {
          setScreen("gameover");
          return;
        }
        nextCustomer(state.customerNo + 1, state.gameMode);
      } else {
        setRemaining((value) => Math.max(0, value - 0.1));
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [screen, nextCustomer]);

  useEffect(() => {
    if (screen === "clear" || screen === "gameover") {
      stopBgm();
      if (screen === "clear") playFanfare();
      try {
        localStorage.setItem(
          "resaji-best-score",
          String(Math.max(score, bestScore)),
        );
        localStorage.setItem(
          "resaji-best-combo",
          String(Math.max(combo, bestCombo)),
        );
      } catch {
        /* storage may be disabled */
      }
    }
  }, [screen, score, combo, bestScore, bestCombo]);

  const startGame = async () => {
    await unlockAudio();
    setMuted(false);
    setMutedState(false);
    startBgm();
    const first = generateCustomer(1, gameMode);
    setCustomerNo(1);
    setClearedCount(0);
    setTotalElapsed(0);
    setCustomer(first);
    setRemaining(first.seconds);
    setTrayHidden(false);
    setQueue(2);
    setCombo(0);
    setScore(0);
    setInput("");
    setScreen("playing");
    playCoin();
  };

  // ゲームを中断または終了後にトップ画面（メニュー選択）へ戻る
  const backToTop = useCallback(() => {
    stopBgm();
    setCustomerNo(1);
    setClearedCount(0);
    setTotalElapsed(0);
    setCustomer(INITIAL_CUSTOMER);
    setRemaining(INITIAL_CUSTOMER.seconds);
    setTrayHidden(false);
    setQueue(2);
    setCombo(0);
    setScore(0);
    setInput("");
    setScreen("title");
  }, []);

  const onKey = async (key: string) => {
    await unlockAudio();
    if (screen !== "playing") return;
    if (key === "C") {
      setInput("");
      playKey();
      return;
    }
    if (key !== "確定") {
      setInput((value) => {
        if (value.length >= 4) return value;
        if (value === "0") return key;
        return `${value}${key}`;
      });
      playKey();
      return;
    }
    if (!input) {
      playKey();
      return;
    }
    // モードごとの正解（合計金額 or お釣り金額）と照合
    if (Number(input) === customer.answer) {
      playCorrect();
      const newCombo = combo + 1;
      const newCleared = clearedCount + 1;
      const clearBonus = newCleared >= TARGET_CUSTOMERS ? (10 - queue) * 50 : 0;
      const newScore =
        score + 100 + Math.max(0, Math.round(remaining * 10)) + clearBonus;

      setScore(newScore);
      setCombo(newCombo);
      setClearedCount(newCleared);
      setBestCombo((best) => Math.max(best, newCombo));

      if (newCleared >= TARGET_CUSTOMERS) {
        setScreen("clear");
        return;
      }

      const newQueue = newCombo % 5 === 0 ? Math.max(0, queue - 1) : queue;
      setQueue(newQueue);
      nextCustomer(customerNo + 1, gameMode);
    } else {
      playWrong();
      setInput("");
      setCombo(0);
      // フラッシュ記憶モードでミスした時は再確認できるよう一瞬トレーを再表示
      if (gameMode === "flash") {
        setTrayHidden(false);
        window.setTimeout(() => {
          if (latest.current.screen === "playing") setTrayHidden(true);
        }, 1600);
      }
      setQueue((value) => Math.min(10, value + 1));
      if (queue + 1 >= 10) setScreen("gameover");
    }
  };

  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (/^[0-9]$/.test(event.key)) void onKey(event.key);
      else if (event.key === "Backspace" || event.key.toLowerCase() === "c")
        void onKey("C");
      else if (event.key === "Enter") void onKey("確定");
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  });

  const toggleMute = async () => {
    await unlockAudio();
    const next = !muted;
    setMutedState(next);
    setMuted(next);
    if (next) stopBgm();
    else startBgm();
  };

  const tier = getCustomerTier(customerNo);
  const remainingTarget = Math.max(0, TARGET_CUSTOMERS - clearedCount);
  const avgSeconds = clearedCount > 0 ? totalElapsed / clearedCount : 0;

  return (
    <main className="safe-screen relative mx-auto flex h-[100dvh] max-h-[100dvh] w-full max-w-[480px] select-none flex-col gap-2 overflow-hidden bg-[radial-gradient(ellipse_at_50%_0%,#1b3229_0%,#0b1713_52%,#07110e_100%)] px-3 text-white">
      <div className="flex items-center justify-between px-1 pt-1">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e6a53a] text-lg shadow-lg">
            ¥
          </div>
          <span className="text-xs font-black tracking-[.16em] text-[#f5e9c9]">
            レジさばき
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[#ffd276]/30 bg-[#ffd276]/10 px-2.5 py-0.5 text-[10px] font-black tracking-wider text-[#ffd276]">
            {screen === "playing"
              ? `あと ${remainingTarget} 人`
              : `ノルマ ${TARGET_CUSTOMERS} 人`}
          </span>
          {screen === "playing" ? (
            <button
              type="button"
              onClick={backToTop}
              className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#f5e9c9] transition hover:bg-white/15 active:scale-95"
            >
              トップへ
            </button>
          ) : (
            <span className="text-[9px] font-bold tracking-[.15em] text-white/35">
              BRAIN LAB
            </span>
          )}
        </div>
      </div>

      <HeaderStatus
        queue={queue}
        combo={combo}
        muted={muted}
        onToggleMute={() => void toggleMute()}
      />

      <div className="min-h-[67px]">
        <CustomerBar
          number={customerNo}
          label={tier.label}
          mood={tier.mood}
          remaining={remaining}
          duration={customer.seconds}
          billAmount={customer.billAmount}
        />
      </div>

      <section className="min-h-0 flex-1 py-0.5">
        <CoinTray coins={customer.coins} hidden={trayHidden} />
      </section>

      <div className="mb-0.5 flex items-center justify-between px-2 text-[9px] font-bold tracking-widest text-[#91a89b]">
        <span>
          {gameMode === "change" ? "お釣りを暗算して入力" : "合計金額を入力"}
        </span>
        <span>
          {gameMode === "count"
            ? "空間認識トレ"
            : gameMode === "change"
              ? "ワーキングメモリトレ"
              : "瞬間記憶トレ"}
        </span>
      </div>

      <Keypad
        value={input}
        onKey={(key) => void onKey(key)}
        label={gameMode === "change" ? "お釣り金額" : "お預かり金額"}
      />

      <div className="pb-0.5 text-center text-[8px] font-bold tracking-[.22em] text-white/20">
        FOCUS • MEMORY • SPEED
      </div>

      {screen !== "playing" && (
        <ResultModal
          mode={screen}
          gameMode={gameMode}
          onSelectGameMode={(m) => setGameMode(m)}
          score={score}
          customers={clearedCount}
          targetCustomers={TARGET_CUSTOMERS}
          avgSeconds={avgSeconds}
          bestScore={Math.max(score, bestScore)}
          bestCombo={Math.max(combo, bestCombo)}
          onStart={() => void startGame()}
          onBackToTop={backToTop}
        />
      )}
    </main>
  );
}
