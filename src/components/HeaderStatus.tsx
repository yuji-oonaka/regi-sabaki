"use client";

type HeaderStatusProps = {
  queue: number;
  combo: number;
  muted: boolean;
  onToggleMute: () => void;
};

export default function HeaderStatus({
  queue,
  combo,
  muted,
  onToggleMute,
}: HeaderStatusProps) {
  return (
    <header className="flex items-center justify-between gap-2 px-1">
      <div className="flex items-center gap-2.5">
        {/* 待ち人数バッジ */}
        <div className="rounded-2xl bg-[#f2b844] px-3 py-2 text-[#1b2015] shadow-md">
          <div className="text-[9px] font-black tracking-[.2em]">WAITING</div>
          <div className="flex items-baseline gap-1">
            <span className="text-[22px] font-black leading-none">{queue}</span>
            <span className="text-[10px] font-bold">人</span>
          </div>
        </div>

        {/* 待ち列メーター（10段階） */}
        <div className="flex flex-col gap-1">
          <div className="text-[10px] font-bold tracking-widest text-[#a8bdb4]">
            待ち列
          </div>
          <div className="flex gap-1">
            {Array.from({ length: 10 }, (_, i) => {
              const isActive = i < queue;
              const barColor = !isActive
                ? "bg-white/10"
                : queue >= 8
                  ? "bg-rose-400"
                  : "bg-amber-400";

              return (
                <span
                  key={i}
                  className={`h-2 w-2.5 rounded-sm transition-colors ${barColor}`}
                />
              );
            })}
          </div>
        </div>

        {/* 連続コンボ表示 */}
        <div className="ml-0.5 rounded-full border border-white/10 px-2.5 py-1.5 text-center">
          <span className="block text-[9px] font-bold leading-none text-[#a8bdb4]">
            COMBO
          </span>
          <div className="mt-0.5 text-sm font-black leading-tight text-[#ffd173]">
            {combo}
            <span className="ml-0.5 text-[10px]">連</span>
          </div>
        </div>
      </div>

      {/* サウンドON/OFFトグル */}
      <button
        onClick={onToggleMute}
        aria-label={muted ? "サウンドをオン" : "サウンドをオフ"}
        className="flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-bold text-white active:scale-95"
      >
        <span className="text-base">{muted ? "🔇" : "♫"}</span>
        <span>{muted ? "OFF" : "ON"}</span>
      </button>
    </header>
  );
}
