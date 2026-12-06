"use client";

import CoinSvg from "./CoinSvg";
import type { Coin } from "@/lib/gameLogic";

type CoinTrayProps = {
  coins: Coin[];
  hidden?: boolean; // 脳トレ「フラッシュ記憶モード」で一定時間後に硬貨を隠すための拡張枠
};

export default function CoinTray({ coins, hidden = false }: CoinTrayProps) {
  return (
    <div className="coin-tray tray-rim relative h-full w-full overflow-hidden rounded-[28px] border border-[#75918444]">
      {/* トレー内側の装飾ライン */}
      <div className="pointer-events-none absolute inset-3 rounded-[21px] border border-white/[.06]" />

      {/* 左上ラベル */}
      <div className="absolute left-5 top-3 text-[9px] font-black tracking-[.28em] text-white/35">
        COIN TRAY{" "}
        <span className="ml-1 font-medium tracking-normal">— おあずかり</span>
      </div>

      {/* 硬貨の配置描画 */}
      {!hidden &&
        coins.map((coin) => (
          <div
            key={coin.id}
            className="coin-animate absolute"
            style={{
              left: `${coin.x}%`,
              top: `${coin.y}%`,
              width: coin.size,
              height: coin.size,
              transform: `translate(-50%, -50%) rotate(${coin.rotation}deg)`,
            }}
          >
            <CoinSvg value={coin.value} />
          </div>
        ))}

      {/* フラッシュ記憶モード時の目隠しカバー（hidden=true時のみ表示） */}
      {hidden && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0d1f19]/95 backdrop-blur-md">
          <span className="text-2xl">🧠</span>
          <span className="mt-2 text-xs font-black tracking-widest text-[#ffd276]">
            記憶から金額を入力！
          </span>
        </div>
      )}

      {/* 右下透かしテキスト */}
      <div className="pointer-events-none absolute bottom-3 right-5 text-[9px] font-bold tracking-widest text-white/20">
        REGI • CASH ONLY
      </div>
    </div>
  );
}
