"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import HeaderStatus from "@/components/HeaderStatus";
import CustomerBar from "@/components/CustomerBar";
import CoinTray from "@/components/CoinTray";
import Keypad from "@/components/Keypad";
import ResultModal from "@/components/ResultModal";
import Spend30kBoard from "@/components/Spend30kBoard";
import {
  generateCustomer,
  getCustomerTier,
  type CustomerData,
  type Difficulty,
  type GameMode,
  type MoneyValue,
} from "@/lib/gameLogic";
import {
  createEmptyCounts,
  createInitialSpend30kState,
  executePayment,
  type Spend30kState,
} from "@/lib/spend30kLogic";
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
  bills: [],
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
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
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
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);

  // 「3万円を払いきれ！」モード用ステート
  const [spend30kState, setSpend30kState] = useState<Spend30kState | null>(
    null,
  );
  const [spendFeedback, setSpendFeedback] = useState<{
    type: "exact" | "clean" | "normal" | "error";
    text: string;
  } | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const latest = useRef({
    screen,
    gameMode,
    difficulty,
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
    difficulty,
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
    if (
      screen !== "playing" ||
      gameMode === "spend30k" ||
      !customer.hideAfter
    ) {
      setTrayHidden(false);
      return;
    }
    setTrayHidden(false);
    const hideTimer = window.setTimeout(() => {
      setTrayHidden(true);
    }, customer.hideAfter * 1000);
    return () => window.clearTimeout(hideTimer);
  }, [screen, gameMode, customer]);

  const nextCustomer = useCallback(
    (number: number, mode: GameMode, diff: Difficulty) => {
      const next = generateCustomer(number, mode, diff);
      setCustomerNo(number);
      setCustomer(next);
      setRemaining(next.seconds);
      setTrayHidden(false);
      setInput("");
      playCoin();
    },
    [],
  );

  // プレイ中のタイマー（店員モード3種 + 3万円モード経過秒数計測）
  useEffect(() => {
    if (screen !== "playing") return;
    const timer = window.setInterval(() => {
      const state = latest.current;
      if (state.screen !== "playing") return;

      if (state.gameMode === "spend30k") {
        setSpend30kState((prev) =>
          prev
            ? {
                ...prev,
                elapsedSeconds: Number((prev.elapsedSeconds + 0.1).toFixed(1)),
              }
            : prev,
        );
        return;
      }

      setTotalElapsed((t) => t + 0.1);

      // Easyモードは制限時間なし（時間切れにならない）
      if (state.difficulty === "easy") return;

      if (state.remaining <= 0.1) {
        const newQueue = Math.min(10, state.queue + 2);
        setQueue(newQueue);
        setCombo(0);
        setRemaining(0);
        if (newQueue >= 10) {
          setScreen("gameover");
          return;
        }
        nextCustomer(state.customerNo + 1, state.gameMode, state.difficulty);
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
      if (gameMode !== "spend30k") {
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
    }
  }, [screen, gameMode, score, combo, bestScore, bestCombo]);

  const showSpendFeedback = useCallback(
    (type: "exact" | "clean" | "normal" | "error", text: string) => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      setSpendFeedback({ type, text });
      feedbackTimerRef.current = window.setTimeout(() => {
        setSpendFeedback(null);
      }, 2200);
    },
    [],
  );

  const startGame = async () => {
    await unlockAudio();
    setMuted(false);
    setMutedState(false);
    startBgm();

    if (gameMode === "spend30k") {
      const initial30k = createInitialSpend30kState();
      setSpend30kState(initial30k);
      setSpendFeedback(null);
      setScreen("playing");
      playCoin();
      return;
    }

    const first = generateCustomer(1, gameMode, difficulty);
    setSpend30kState(null);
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

  const backToTop = useCallback(() => {
    stopBgm();
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    setSpend30kState(null);
    setSpendFeedback(null);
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

  // 3万円モード：財布からトレイへ追加
  const handleAddMoney = useCallback((denom: MoneyValue) => {
    setSpend30kState((prev) => {
      if (!prev) return prev;
      const owned = prev.wallet[denom] || 0;
      const used = prev.selected[denom] || 0;
      if (used >= owned) return prev;
      playCoin();
      return {
        ...prev,
        selected: {
          ...prev.selected,
          [denom]: used + 1,
        },
      };
    });
  }, []);

  // 3万円モード：トレイから財布へ戻す
  const handleRemoveMoney = useCallback((denom: MoneyValue) => {
    setSpend30kState((prev) => {
      if (!prev) return prev;
      const used = prev.selected[denom] || 0;
      if (used <= 0) return prev;
      playKey();
      return {
        ...prev,
        selected: {
          ...prev.selected,
          [denom]: used - 1,
        },
      };
    });
  }, []);

  // 3万円モード：トレイ全戻し
  const handleClearSelected = useCallback(() => {
    setSpend30kState((prev) => {
      if (!prev) return prev;
      playKey();
      return {
        ...prev,
        selected: createEmptyCounts(),
      };
    });
  }, []);

  // 3万円モード：支払い確定
  const handleConfirmPay = useCallback(() => {
    if (!spend30kState) return;
    const result = executePayment(spend30kState);

    if (!result.ok) {
      playWrong();
      showSpendFeedback("error", result.error || "支払いできません");
      return;
    }

    setSpend30kState(result.nextState);

    if (result.isFinished) {
      playCorrect();
      setScreen("clear");
      return;
    }

    if (result.isExact) {
      playCorrect();
      showSpendFeedback("exact", "✨ お釣りゼロ！ピッタリ会計！");
    } else if (result.isCleanChange) {
      playCoin();
      showSpendFeedback(
        "clean",
        `👍 スッキリ会計！（お釣り ${result.changeAmount.toLocaleString()}円）`,
      );
    } else {
      playCoin();
      showSpendFeedback(
        "normal",
        `お支払い完了（お釣り ${result.changeAmount.toLocaleString()}円）`,
      );
    }
  }, [spend30kState, showSpendFeedback]);

  const onKey = async (key: string) => {
    await unlockAudio();
    if (screen !== "playing" || gameMode === "spend30k") return;
    if (key === "C") {
      setInput("");
      playKey();
      return;
    }
    const maxDigits = difficulty === "hard" ? 5 : 4;
    if (key !== "確定") {
      setInput((value) => {
        if (value.length >= maxDigits) return value;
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
    if (Number(input) === customer.answer) {
      playCorrect();
      const newCombo = combo + 1;
      const newCleared = clearedCount + 1;
      const clearBonus = newCleared >= TARGET_CUSTOMERS ? (10 - queue) * 50 : 0;
      const diffMultiplier = difficulty === "hard" ? 1.5 : 1;
      const timeBonus =
        difficulty === "easy" ? 20 : Math.max(0, Math.round(remaining * 10));
      const newScore =
        score + Math.round((100 + timeBonus + clearBonus) * diffMultiplier);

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
      nextCustomer(customerNo + 1, gameMode, difficulty);
    } else {
      playWrong();
      setInput("");
      setCombo(0);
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
      if (gameMode === "spend30k") {
        if (event.key === "Enter" && screen === "playing") {
          handleConfirmPay();
        }
        return;
      }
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

  const isSpend30k = gameMode === "spend30k";
  const tier = getCustomerTier(customerNo);
  const remainingTarget = Math.max(0, TARGET_CUSTOMERS - clearedCount);
  const avgSeconds = clearedCount > 0 ? totalElapsed / clearedCount : 0;
  const hasBills = (customer.bills?.length ?? 0) > 0;

  return (
    <main className="safe-screen relative mx-auto flex h-[100dvh] max-h-[100dvh] w-full max-w-[480px] select-none flex-col gap-1.5 overflow-hidden bg-[radial-gradient(ellipse_at_50%_0%,#1b3229_0%,#0b1713_52%,#07110e_100%)] px-2.5 pb-1.5 text-white">
      {/* 最上部ヘッダー：スマホ幅でも絶対に折り返さない */}
      <div className="flex shrink-0 items-center justify-between gap-1.5 px-0.5 pt-1">
        <div className="flex min-w-0 items-center gap-1.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#e6a53a] text-base font-black shadow-md">
            ¥
          </div>
          <span className="truncate text-xs font-black tracking-[.1em] text-[#f5e9c9]">
            レジさばき
          </span>
          {screen === "playing" && (
            <span
              className={`shrink-0 whitespace-nowrap rounded px-1.5 py-0.5 text-[9px] font-black uppercase ${
                isSpend30k
                  ? "bg-emerald-400 text-[#092118]"
                  : difficulty === "hard"
                    ? "bg-rose-500/80 text-white"
                    : difficulty === "easy"
                      ? "bg-sky-400/80 text-[#0c222b]"
                      : "bg-[#ffd276]/25 text-[#ffd276]"
              }`}
            >
              {isSpend30k ? "3万円" : difficulty}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {isSpend30k ? (
            <span className="whitespace-nowrap rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-black tabular-nums text-emerald-300">
              {spend30kState
                ? `${spend30kState.elapsedSeconds.toFixed(1)}秒`
                : "全5店舗"}
            </span>
          ) : (
            <span className="whitespace-nowrap rounded-full border border-[#ffd276]/30 bg-[#ffd276]/10 px-2 py-0.5 text-[10px] font-black text-[#ffd276]">
              {screen === "playing"
                ? `あと${remainingTarget}人`
                : `ノルマ${TARGET_CUSTOMERS}人`}
            </span>
          )}

          {screen === "playing" ? (
            <>
              {isSpend30k && (
                <button
                  type="button"
                  onClick={() => void toggleMute()}
                  aria-label={muted ? "サウンドをオン" : "サウンドをオフ"}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[11px] font-bold text-white active:scale-95"
                >
                  {muted ? "🔇" : "♫"}
                </button>
              )}
              <button
                type="button"
                onClick={backToTop}
                className="shrink-0 whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-[#f5e9c9] transition hover:bg-white/15 active:scale-95"
              >
                トップへ
              </button>
            </>
          ) : (
            <span className="whitespace-nowrap text-[9px] font-bold tracking-[.12em] text-white/35">
              BRAIN LAB
            </span>
          )}
        </div>
      </div>

      {isSpend30k && spend30kState ? (
        <Spend30kBoard
          state={spend30kState}
          feedback={spendFeedback}
          onAddMoney={handleAddMoney}
          onRemoveMoney={handleRemoveMoney}
          onClearSelected={handleClearSelected}
          onConfirmPay={handleConfirmPay}
        />
      ) : (
        <>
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
              noTimeLimit={difficulty === "easy"}
              hasBills={hasBills}
            />
          </div>

          <section className="min-h-0 flex-1 py-0.5">
            <CoinTray
              coins={customer.coins}
              bills={customer.bills}
              hidden={trayHidden}
            />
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
        </>
      )}

      {screen !== "playing" && (
        <ResultModal
          mode={screen}
          gameMode={gameMode}
          onSelectGameMode={(m) => setGameMode(m)}
          difficulty={difficulty}
          onSelectDifficulty={(d) => setDifficulty(d)}
          score={score}
          customers={clearedCount}
          targetCustomers={TARGET_CUSTOMERS}
          avgSeconds={avgSeconds}
          bestScore={Math.max(score, bestScore)}
          bestCombo={Math.max(combo, bestCombo)}
          spend30kState={spend30kState}
          onStart={() => void startGame()}
          onBackToTop={backToTop}
        />
      )}
    </main>
  );
}