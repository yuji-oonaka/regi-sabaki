"use client";

import BillSvg from "./BillSvg";
import CoinSvg from "./CoinSvg";
import type { Bill, Coin } from "@/lib/gameLogic";

type CoinTrayProps = {
  coins: Coin[];
  bills?: Bill[];
  hidden?: boolean; // 脳トレ「フラッシュ記憶モード」で一定時間後に現金を隠すための拡張枠
};

export default function CoinTray({ coins, bills = [], hidden = false }: CoinTrayProps) {
  const hasBills = bills.length > 0;

  return (
    <div
      className={`coin-tray tray-rim relative w-full overflow-hidden rounded-[28px] border border-[#75918444] transition-all duration-300 ${hasBills ? "min-h-[215px] h-full" : "h-full"
        }`}
    >
      {/* トレー内側の装飾ライン */}
      <div className="pointer-events-none absolute inset-3 rounded-[21px] border border-white/[.06]" />

      {/* 左上ラベル */}
      <div className="relative z-30 pl-5 pt-3 text-[9px] font-black tracking-[.28em] text-white/35">
        {hasBills ? "CASH TRAY" : "COIN TRAY"}{" "}
        <span className="ml-1 font-medium tracking-normal">— おあずかり</span>
      </div>

      {/* 1. 下層レイヤー：紙幣の配置描画（z-10） */}
      {!hidden &&
        bills.map((bill, index) => (
          <div
            key={`bill-${bill.id}`}
            className="coin-animate absolute drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]"
            style={{
              left: `${bill.x}%`,
              top: `${bill.y}%`,
              width: bill.width,
              zIndex: 10 + index,
              transform: `translate(-50%, -50%) rotate(${bill.rotation}deg)`,
            }}
          >
            <BillSvg value={bill.value} />
          </div>
        ))}

      {/* 2. 上層レイヤー：硬貨の配置描画（必ず紙幣の上 z-20〜 に乗る） */}
      {!hidden &&
        coins.map((coin, index) => (
          <div
            key={`coin-${coin.id}`}
            className={`coin-animate absolute ${hasBills
                ? "drop-shadow-[0_4px_6px_rgba(0,0,0,0.55)]"
                : "drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]"
              }`}
            style={{
              left: `${coin.x}%`,
              top: `${coin.y}%`,
              width: coin.size,
              height: coin.size,
              zIndex: 20 + index,
              transform: `translate(-50%, -50%) rotate(${coin.rotation}deg)`,
            }}
          >
            <CoinSvg value={coin.value} />
          </div>
        ))}

      {/* フラッシュ記憶モード時の目隠しカバー（hidden=true時のみ表示） */}
      {hidden && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#0d1f19]/95 backdrop-blur-md">
          <span className="text-2xl">🧠</span>
          <span className="mt-2 text-xs font-black tracking-widest text-[#ffd276]">
            記憶から金額を入力！
          </span>
        </div>
      )}

      {/* 右下透かしテキスト */}
      <div className="pointer-events-none absolute bottom-3 right-5 z-30 text-[9px] font-bold tracking-widest text-white/20">
        {hasBills ? "REGI • BILL & COIN" : "REGI • CASH ONLY"}
      </div>
    </div>
  );
}