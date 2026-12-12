"use client";

import { calcBrainAge, type Difficulty, type GameMode } from "@/lib/gameLogic";
import {
  evaluateSpend30kResult,
  type Spend30kState,
} from "@/lib/spend30kLogic";

type ModalMode = "title" | "clear" | "gameover";

const MODES: { id: GameMode; title: string; tag: string; desc: string }[] = [
  {
    id: "count",
    title: "小銭カウント",
    tag: "空間認識",
    desc: "トレーの合計金額を素早く入力",
  },
  {
    id: "change",
    title: "お釣り暗算",
    tag: "作業記憶",
    desc: "お会計額からお釣りを逆算して入力",
  },
  {
    id: "flash",
    title: "フラッシュ記憶",
    tag: "瞬間記憶",
    desc: "数秒で隠れる現金を記憶して入力",
  },
  {
    id: "spend30k",
    title: "3万円を払いきれ！",
    tag: "財布パズル",
    desc: "お客さん側！全5店舗で3万円をピタリ使い切れ",
  },
];

const DIFFICULTIES: {
  id: Difficulty;
  label: string;
  sub: string;
}[] = [
  { id: "easy", label: "Easy", sub: "時間なし" },
  { id: "normal", label: "Normal", sub: "硬貨のみ" },
  { id: "hard", label: "Hard", sub: "お札あり" },
];

export default function ResultModal({
  mode,
  gameMode,
  onSelectGameMode,
  difficulty,
  onSelectDifficulty,
  score,
  customers,
  targetCustomers,
  avgSeconds,
  bestScore,
  bestCombo,
  spend30kState,
  onStart,
  onBackToTop,
}: {
  mode: ModalMode;
  gameMode: GameMode;
  onSelectGameMode: (m: GameMode) => void;
  difficulty: Difficulty;
  onSelectDifficulty: (d: Difficulty) => void;
  score: number;
  customers: number;
  targetCustomers: number;
  avgSeconds: number;
  bestScore: number;
  bestCombo: number;
  spend30kState?: Spend30kState | null;
  onStart: () => void;
  onBackToTop: () => void;
}) {
  const isSpend30k = gameMode === "spend30k";
  const brainResult =
    mode === "clear" && !isSpend30k
      ? calcBrainAge(avgSeconds, bestCombo, targetCustomers)
      : null;
  const spend30kResult =
    mode === "clear" && isSpend30k && spend30kState
      ? evaluateSpend30kResult(spend30kState)
      : null;

  const currentModeInfo = MODES.find((m) => m.id === gameMode) ?? MODES[0];

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#06110e]/85 p-3.5 backdrop-blur-sm">
      <div className="max-h-[96dvh] w-full max-w-sm overflow-y-auto rounded-[28px] border border-[#f4c56435] bg-gradient-to-b from-[#203c32] to-[#10231d] px-4 py-4 text-center shadow-2xl">
        <div className="mb-1 text-[10px] font-black tracking-[.34em] text-[#e6b850]">
          {mode === "title"
            ? "BRAIN TRAINING CASHIER"
            : mode === "clear"
              ? isSpend30k
                ? "30,000 YEN CLEARED!"
                : "SHIFT COMPLETED!"
              : "CROWD OVERFLOW..."}
        </div>

        {mode === "title" ? (
          <h1 className="text-[30px] font-black leading-none tracking-[.08em] text-[#fff5dc]">
            レジ<span className="text-[#f2b842]">さばき</span>
            <span className="ml-1.5 rounded-md bg-[#f2b842]/20 px-1.5 py-0.5 align-middle text-[11px] font-black tracking-normal text-[#ffd276]">
              脳トレ
            </span>
          </h1>
        ) : mode === "clear" ? (
          <h2 className="text-[24px] font-black leading-none tracking-[.06em] text-[#ffd276]">
            {isSpend30k ? "3万円ピタリ完済！" : "本日のトレーニング完了！"}
          </h2>
        ) : (
          <h2 className="text-[24px] font-black leading-none tracking-[.06em] text-[#ff8a7a]">
            行列パンクで閉店…
          </h2>
        )}

        {mode === "title" ? (
          <>
            <p className="mt-1.5 text-[11px] font-medium text-[#bed0c4]">
              {isSpend30k ? (
                <>
                  手持ちの{" "}
                  <span className="font-bold text-[#ffd276]">30,000円</span>{" "}
                  を全5店舗で使い切れ！
                </>
              ) : (
                <>
                  メニューと難易度を選択（全{" "}
                  <span className="font-bold text-[#ffd276]">
                    {targetCustomers}人
                  </span>{" "}
                  さばき）
                </>
              )}
            </p>

            {/* 難易度セレクター（店員モード3種のみ表示） */}
            {!isSpend30k ? (
              <div className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-black/25 p-1">
                {DIFFICULTIES.map((d) => {
                  const selected = d.id === difficulty;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onSelectDifficulty(d.id)}
                      className={`rounded-xl py-1 transition-all ${
                        selected
                          ? d.id === "hard"
                            ? "bg-rose-500 text-white shadow"
                            : d.id === "easy"
                              ? "bg-sky-400 text-[#0c222b] shadow"
                              : "bg-[#ffd276] text-[#1b2015] shadow"
                          : "text-[#9cb4a6] hover:text-white"
                      }`}
                    >
                      <div className="text-xs font-black leading-tight">
                        {d.label}
                      </div>
                      <div
                        className={`text-[9px] font-bold ${
                          selected ? "opacity-90" : "opacity-65"
                        }`}
                      >
                        {d.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-2.5 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-[10px] font-bold text-emerald-200">
                👛 1万円×2・5千円×1・千円×4・硬貨1,000円分でスタート！
              </div>
            )}

            {/* 4つのモード選択ボタン */}
            <div className="mt-2 flex flex-col gap-1.5 text-left">
              {MODES.map((m) => {
                const selected = m.id === gameMode;
                const isNew = m.id === "spend30k";
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectGameMode(m.id)}
                    className={`rounded-2xl border px-3 py-2 transition-all ${
                      selected
                        ? isNew
                          ? "border-emerald-400 bg-emerald-500/15 shadow-md"
                          : "border-[#ffd276] bg-[#ffd276]/15 shadow-md"
                        : "border-white/10 bg-black/20 opacity-85 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-black text-white">
                        {m.title}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-black ${
                          selected
                            ? isNew
                              ? "bg-emerald-400 text-[#092118]"
                              : "bg-[#ffd276] text-[#1b2015]"
                            : "bg-white/10 text-[#bed0c4]"
                        }`}
                      >
                        {m.tag}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[10px] text-[#a9beb0]">
                      {m.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        ) : spend30kResult && spend30kState ? (
          <>
            {/* 3万円モード クリア診断カード */}
            <div className="mt-3.5 rounded-2xl border border-emerald-400/40 bg-black/25 px-4 py-3">
              <div className="flex items-center justify-center gap-2">
                <span className="rounded bg-emerald-400 px-2 py-0.5 text-xs font-black text-[#092118]">
                  {spend30kResult.grade}ランク
                </span>
                <span className="text-sm font-black text-[#ffd276]">
                  {spend30kResult.title}
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-center gap-1">
                <span className="text-4xl font-black tabular-nums text-white">
                  {spend30kResult.score.toLocaleString()}
                </span>
                <span className="text-xs font-bold text-[#9cb4a6]">pts</span>
              </div>
              <p className="mt-1.5 text-[11px] font-bold text-[#d9e0d2]">
                {spend30kResult.comment}
              </p>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-black/20 p-2">
                <div className="text-[9px] text-[#9cb4a6]">ピッタリ払い</div>
                <div className="mt-0.5 text-base font-black tabular-nums text-emerald-300">
                  {spend30kState.exactPayCount}
                  <span className="text-[10px]"> / 5回</span>
                </div>
              </div>
              <div className="rounded-xl bg-black/20 p-2">
                <div className="text-[9px] text-[#9cb4a6]">スッキリ会計</div>
                <div className="mt-0.5 text-base font-black tabular-nums text-sky-300">
                  {spend30kState.cleanChangeCount}
                  <span className="text-[10px]">回</span>
                </div>
              </div>
              <div className="rounded-xl bg-black/20 p-2">
                <div className="text-[9px] text-[#9cb4a6]">クリアタイム</div>
                <div className="mt-0.5 text-base font-black tabular-nums text-white">
                  {spend30kState.elapsedSeconds.toFixed(1)}
                  <span className="text-[10px]">秒</span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {brainResult ? (
              <div className="mt-3.5 rounded-2xl border border-[#ffd276]/40 bg-black/25 px-4 py-3">
                <div className="flex items-center justify-center gap-2">
                  <span className="rounded bg-[#ffd276] px-2 py-0.5 text-xs font-black text-[#1b2015]">
                    {brainResult.grade}ランク
                  </span>
                  <span className="text-xs font-bold text-[#bed0c4]">
                    あなたのレジ脳年齢
                  </span>
                </div>
                <div className="mt-1 flex items-baseline justify-center gap-1">
                  <span className="text-5xl font-black tabular-nums text-[#ffd276]">
                    {brainResult.age}
                  </span>
                  <span className="text-base font-black text-[#f5e9c9]">
                    歳
                  </span>
                  <span className="ml-2 text-xs font-bold text-[#9cb4a6]">
                    （平均 {avgSeconds.toFixed(1)}秒/人）
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] font-bold text-[#d9e0d2]">
                  {brainResult.comment}
                </p>
              </div>
            ) : (
              <div className="mt-3.5 rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                <div className="text-xs font-bold text-[#a9beb0]">
                  [{currentModeInfo.title} / {difficulty.toUpperCase()}]{" "}
                  {customers} / {targetCustomers} 人さばいた！
                </div>
                <div className="mt-1 text-xs text-[#ff9f91]">
                  あと {targetCustomers - customers} 人で脳年齢測定！
                </div>
              </div>
            )}

            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-black/20 p-2">
                <div className="text-[9px] text-[#9cb4a6]">スコア</div>
                <div className="mt-0.5 text-base font-black tabular-nums text-white">
                  {score.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl bg-black/20 p-2">
                <div className="text-[9px] text-[#9cb4a6]">ハイスコア</div>
                <div className="mt-0.5 text-base font-black tabular-nums text-white">
                  {bestScore.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl bg-black/20 p-2">
                <div className="text-[9px] text-[#9cb4a6]">最大コンボ</div>
                <div className="mt-0.5 text-base font-black tabular-nums text-white">
                  {bestCombo}
                  <span className="text-[10px]">連</span>
                </div>
              </div>
            </div>
          </>
        )}

        {mode === "title" ? (
          <button
            type="button"
            onClick={onStart}
            className={`mt-3.5 h-12 w-full rounded-2xl py-3 text-sm font-black tracking-widest ${
              isSpend30k
                ? "bg-gradient-to-r from-emerald-400 to-teal-300 text-[#092118] shadow-lg"
                : "key-main"
            }`}
          >
            {isSpend30k
              ? "3万円を払いきれ！を開始"
              : `${currentModeInfo.title}（${difficulty.toUpperCase()}）を開始`}
          </button>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onBackToTop}
              className="key rounded-2xl py-3 text-sm font-black tracking-wider text-[#e5efe8]"
            >
              トップに戻る
            </button>
            <button
              type="button"
              onClick={onStart}
              className="key-main rounded-2xl py-3 text-sm font-black tracking-wider"
            >
              再挑戦
            </button>
          </div>
        )}

        <div className="mt-2 text-[9px] font-medium tracking-widest text-white/30">
          {isSpend30k
            ? "CUSTOMER WALLET PUZZLE • EXACT 30,000 YEN"
            : difficulty === "hard"
              ? "BILLS & COINS • VETERAN CASHIER TRAINING"
              : "NO BANKNOTES • JAPANESE COINS BRAIN TRAINING"}
        </div>
      </div>
    </div>
  );
}