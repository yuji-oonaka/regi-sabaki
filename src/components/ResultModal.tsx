"use client";

import { calcBrainAge, type GameMode } from "@/lib/gameLogic";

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
    desc: "2.6秒で隠れる小銭を記憶して入力",
  },
];

export default function ResultModal({
  mode,
  gameMode,
  onSelectGameMode,
  score,
  customers,
  targetCustomers,
  avgSeconds,
  bestScore,
  bestCombo,
  onStart,
  onBackToTop,
}: {
  mode: ModalMode;
  gameMode: GameMode;
  onSelectGameMode: (m: GameMode) => void;
  score: number;
  customers: number;
  targetCustomers: number;
  avgSeconds: number;
  bestScore: number;
  bestCombo: number;
  onStart: () => void;
  onBackToTop: () => void;
}) {
  const brainResult =
    mode === "clear"
      ? calcBrainAge(avgSeconds, bestCombo, targetCustomers)
      : null;
  const currentModeInfo = MODES.find((m) => m.id === gameMode) ?? MODES[0];

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#06110e]/85 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-[28px] border border-[#f4c56435] bg-gradient-to-b from-[#203c32] to-[#10231d] px-5 py-6 text-center shadow-2xl">
        <div className="mb-2 text-[10px] font-black tracking-[.34em] text-[#e6b850]">
          {mode === "title"
            ? "BRAIN TRAINING CASHIER"
            : mode === "clear"
              ? "SHIFT COMPLETED!"
              : "CROWD OVERFLOW..."}
        </div>

        {mode === "title" ? (
          <h1 className="text-[34px] font-black leading-none tracking-[.08em] text-[#fff5dc]">
            レジ<span className="text-[#f2b842]">さばき</span>
            <span className="ml-1.5 rounded-md bg-[#f2b842]/20 px-1.5 py-0.5 align-middle text-[11px] font-black tracking-normal text-[#ffd276]">
              脳トレ
            </span>
          </h1>
        ) : mode === "clear" ? (
          <h2 className="text-[28px] font-black leading-none tracking-[.06em] text-[#ffd276]">
            本日のトレーニング完了！
          </h2>
        ) : (
          <h2 className="text-[28px] font-black leading-none tracking-[.06em] text-[#ff8a7a]">
            行列パンクで閉店…
          </h2>
        )}

        {mode === "title" ? (
          <>
            <p className="mt-2.5 text-xs font-medium text-[#bed0c4]">
              トレーニングメニューを選択（全{" "}
              <span className="font-bold text-[#ffd276]">
                {targetCustomers}人
              </span>{" "}
              さばき）
            </p>

            {/* 3つの脳トレモード選択ボタン */}
            <div className="mt-3.5 flex flex-col gap-2 text-left">
              {MODES.map((m) => {
                const selected = m.id === gameMode;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectGameMode(m.id)}
                    className={`rounded-2xl border px-3.5 py-2.5 transition-all ${
                      selected
                        ? "border-[#ffd276] bg-[#ffd276]/15 shadow-md"
                        : "border-white/10 bg-black/20 opacity-80 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-black text-white">
                        {m.title}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                          selected
                            ? "bg-[#ffd276] text-[#1b2015]"
                            : "bg-white/10 text-[#bed0c4]"
                        }`}
                      >
                        {m.tag}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#a9beb0]">
                      {m.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            {/* クリア時：レジ脳年齢の診断カード */}
            {brainResult ? (
              <div className="mt-4 rounded-2xl border border-[#ffd276]/40 bg-black/25 px-4 py-3">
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
              <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                <div className="text-xs font-bold text-[#a9beb0]">
                  [{currentModeInfo.title}] {customers} / {targetCustomers}{" "}
                  人さばいた！
                </div>
                <div className="mt-1 text-xs text-[#ff9f91]">
                  あと {targetCustomers - customers} 人で脳年齢測定！
                </div>
              </div>
            )}

            <div className="mt-3.5 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-black/20 p-2.5">
                <div className="text-[9px] text-[#9cb4a6]">スコア</div>
                <div className="mt-0.5 text-base font-black tabular-nums text-white">
                  {score.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl bg-black/20 p-2.5">
                <div className="text-[9px] text-[#9cb4a6]">ハイスコア</div>
                <div className="mt-0.5 text-base font-black tabular-nums text-white">
                  {bestScore.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl bg-black/20 p-2.5">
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
            className="key-main mt-5 h-13 w-full rounded-2xl py-3.5 text-base font-black tracking-widest"
          >
            {`${currentModeInfo.title}を開始`}
          </button>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onBackToTop}
              className="key rounded-2xl py-3.5 text-sm font-black tracking-wider text-[#e5efe8]"
            >
              トップに戻る
            </button>
            <button
              type="button"
              onClick={onStart}
              className="key-main rounded-2xl py-3.5 text-sm font-black tracking-wider"
            >
              再挑戦
            </button>
          </div>
        )}

        <div className="mt-3 text-[9px] font-medium tracking-widest text-white/30">
          NO BANKNOTES • JAPANESE COINS BRAIN TRAINING
        </div>
      </div>
    </div>
  );
}
