"use client";

type CustomerBarProps = {
  number: number;
  label: string;
  mood: string;
  remaining: number;
  duration: number;
  billAmount?: number;
  noTimeLimit?: boolean;
  hasBills?: boolean;
};

export default function CustomerBar({
  number,
  label,
  mood,
  remaining,
  duration,
  billAmount,
  noTimeLimit = false,
  hasBills = false,
}: CustomerBarProps) {
  const ratio = noTimeLimit ? 1 : Math.max(0, Math.min(1, remaining / duration));
  const urgent = !noTimeLimit && ratio < 0.28;
  const warning = !noTimeLimit && ratio < 0.55;
  const avatar = urgent ? "💢" : warning ? "😰" : "🧑🏻‍💼";
  const isChangeMode = typeof billAmount === "number";

  return (
    <section className="glass rounded-2xl px-4 py-2.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xl transition-transform duration-200">
            {avatar}
          </span>
          <div>
            <div className="text-[9px] font-bold tracking-widest text-[#93aaa0]">
              お客様 {number}
            </div>
            <div className="text-sm font-black text-[#f5f0dd]">
              {isChangeMode ? "お釣り計算" : label}
            </div>
          </div>
        </div>

        {isChangeMode ? (
          <div className="flex items-baseline gap-2 rounded-xl border border-[#ffd276]/50 bg-[#ffd276]/15 px-3.5 py-1.5 shadow-inner">
            <span className="text-[11px] font-black text-[#f5e9c9]">
              お会計
            </span>
            <span className="text-xl font-black leading-none tabular-nums text-[#ffd276]">
              {billAmount.toLocaleString()}
              <span className="ml-0.5 text-xs">円</span>
            </span>
          </div>
        ) : (
          <span className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-bold text-[#d2c8a8]">
            {noTimeLimit ? "時間制限なし" : mood}
          </span>
        )}
      </div>

      {/* 制限時間プログレスバー */}
      <div className="relative h-2 overflow-hidden rounded-full bg-black/35">
        <div
          className={`h-full rounded-full transition-[width] duration-100 ${noTimeLimit
              ? "bg-gradient-to-r from-sky-400 to-teal-300"
              : urgent
                ? "bg-rose-400 timer-low"
                : "bg-gradient-to-r from-emerald-400 to-lime-300"
            }`}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>

      {/* 残り秒数表示 */}
      <div className="mt-1 flex items-center justify-between text-[10px] font-black tabular-nums">
        <span className="text-[#8da69a]">
          {isChangeMode
            ? `${hasBills ? "トレーの現金" : "トレーの硬貨"} − お会計 ＝ お釣り`
            : ""}
        </span>
        <span
          className={
            noTimeLimit
              ? "text-sky-300"
              : urgent
                ? "text-rose-300"
                : "text-[#9bb4a8]"
          }
        >
          {noTimeLimit ? "∞ のんびり" : `${remaining.toFixed(1)}秒`}
        </span>
      </div>
    </section>
  );
}