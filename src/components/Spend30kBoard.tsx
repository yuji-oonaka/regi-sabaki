"use client";

import { useMemo } from "react";
import BillSvg, { type BillValue } from "./BillSvg";
import CoinSvg from "./CoinSvg";
import {
    ALL_DENOMINATIONS,
    calcTotalAmount,
    type Spend30kState,
} from "@/lib/spend30kLogic";
import type { CoinValue, MoneyValue } from "@/lib/gameLogic";

type Spend30kBoardProps = {
    state: Spend30kState;
    feedback: { type: "exact" | "clean" | "normal" | "error"; text: string } | null;
    onAddMoney: (denom: MoneyValue) => void;
    onRemoveMoney: (denom: MoneyValue) => void;
    onClearSelected: () => void;
    onConfirmPay: () => void;
};

const BILL_DENOMS: BillValue[] = [10000, 5000, 1000];
const COIN_DENOMS: CoinValue[] = [500, 100, 50, 10, 5, 1];

export default function Spend30kBoard({
    state,
    feedback,
    onAddMoney,
    onRemoveMoney,
    onClearSelected,
    onConfirmPay,
}: Spend30kBoardProps) {
    const currentStage = state.stages[state.currentStageIndex];
    const walletTotal = useMemo(() => calcTotalAmount(state.wallet), [state.wallet]);
    const selectedTotal = useMemo(() => calcTotalAmount(state.selected), [state.selected]);

    const billAmount = currentStage?.billAmount ?? 0;
    const diff = selectedTotal - billAmount;
    const canPay = selectedTotal >= billAmount && billAmount > 0;

    // トレイに表示する選択済みの紙幣・硬貨リスト（最大表示数を調整しつつ重ねて描画）
    const trayBills = useMemo(() => {
        const list: { denom: BillValue; key: string }[] = [];
        for (const d of BILL_DENOMS) {
            const cnt = state.selected[d] || 0;
            for (let i = 0; i < cnt; i++) {
                list.push({ denom: d, key: `b-${d}-${i}` });
            }
        }
        return list;
    }, [state.selected]);

    const trayCoins = useMemo(() => {
        const list: { denom: CoinValue; key: string }[] = [];
        for (const d of COIN_DENOMS) {
            const cnt = state.selected[d] || 0;
            for (let i = 0; i < cnt; i++) {
                list.push({ denom: d, key: `c-${d}-${i}` });
            }
        }
        return list;
    }, [state.selected]);

    if (!currentStage) return null;

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-2">
            {/* 1. お会計・店舗ステータスバー */}
            <section className="glass rounded-2xl px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-xl">
                            {currentStage.shopIcon}
                        </span>
                        <div>
                            <div className="flex items-center gap-1.5">
                                <span className="rounded bg-[#ffd276]/20 px-1.5 py-0.5 text-[9px] font-black text-[#ffd276]">
                                    店舗 {currentStage.stage} / {state.stages.length}
                                </span>
                                <span className="text-[10px] font-bold text-[#93aaa0]">
                                    財布残高 {walletTotal.toLocaleString()}円
                                </span>
                            </div>
                            <div className="mt-0.5 text-sm font-black text-[#f5f0dd]">
                                {currentStage.shopName}
                            </div>
                        </div>
                    </div>

                    {/* 請求金額バッジ */}
                    <div className="flex flex-col items-end rounded-xl border border-[#ffd276]/50 bg-[#ffd276]/15 px-3 py-1.5 shadow-inner">
                        <span className="text-[9px] font-black tracking-wider text-[#f5e9c9]">
                            お会計金額
                        </span>
                        <span className="text-xl font-black leading-none tabular-nums text-[#ffd276]">
                            {billAmount.toLocaleString()}
                            <span className="ml-0.5 text-xs">円</span>
                        </span>
                    </div>
                </div>

                {/* 進行ゲージ（5店舗） */}
                <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex flex-1 gap-1">
                        {state.stages.map((st, idx) => (
                            <div
                                key={st.stage}
                                className={`h-1.5 flex-1 rounded-full transition-colors ${idx < state.currentStageIndex
                                    ? "bg-emerald-400"
                                    : idx === state.currentStageIndex
                                        ? "bg-[#ffd276]"
                                        : "bg-white/10"
                                    }`}
                            />
                        ))}
                    </div>
                    <span className="text-[9px] font-black text-emerald-300">
                        ピッタリ {state.exactPayCount}回
                    </span>
                </div>
            </section>

            {/* 2. 支払いトレイ（選んだ紙幣・硬貨をリアルタイムに重ね置き表示） */}
            <section className="coin-tray tray-rim relative min-h-[125px] flex-1 overflow-hidden rounded-[24px] border border-[#75918444] px-3 py-2">
                <div className="pointer-events-none absolute inset-2.5 rounded-[18px] border border-white/[.06]" />

                {/* 上部ステータス（出した金額 & お釣りプレビュー） */}
                <div className="relative z-30 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-black tracking-[.2em] text-white/40">
                            PAY TRAY
                        </span>
                        {selectedTotal > 0 && (
                            <button
                                type="button"
                                onClick={onClearSelected}
                                className="rounded-full border border-white/15 bg-black/40 px-2 py-0.5 text-[9px] font-bold text-[#ffd276] hover:bg-black/60 active:scale-95"
                            >
                                全部戻す
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2 rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-black tabular-nums">
                        <span className="text-white">
                            出す額:{" "}
                            <span className="text-[#ffd276]">
                                {selectedTotal.toLocaleString()}円
                            </span>
                        </span>
                        <span className="text-white/25">|</span>
                        {selectedTotal === 0 ? (
                            <span className="text-[#93aaa0]">財布から選択</span>
                        ) : diff === 0 ? (
                            <span className="text-emerald-300">✨ ピッタリ！</span>
                        ) : diff > 0 ? (
                            <span className="text-sky-300">
                                お釣り {diff.toLocaleString()}円
                            </span>
                        ) : (
                            <span className="text-rose-300">
                                あと {Math.abs(diff).toLocaleString()}円
                            </span>
                        )}
                    </div>
                </div>

                {/* トレイ上の選択貨幣ビジュアル */}
                {trayBills.length === 0 && trayCoins.length === 0 ? (
                    <div className="flex h-[calc(100%-24px)] flex-col items-center justify-center text-center">
                        <span className="text-xs font-bold text-white/35">
                            下の財布から紙幣・硬貨をタップしてトレイに出そう
                        </span>
                        <span className="mt-0.5 text-[10px] text-white/25">
                            端数を工夫してお釣りゼロ（ピッタリ払い）を目指そう！
                        </span>
                    </div>
                ) : (
                    <div className="relative flex h-[calc(100%-22px)] w-full flex-col items-center justify-center">
                        {/* 下層：選択された紙幣 */}
                        {trayBills.length > 0 && (
                            <div className="relative z-10 flex items-center justify-center">
                                {trayBills.map((item, idx) => (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onClick={() => onRemoveMoney(item.denom)}
                                        title="タップで財布に戻す"
                                        style={{
                                            width: 146,
                                            marginLeft: idx === 0 ? 0 : -106,
                                            transform: `rotate(${(idx - (trayBills.length - 1) / 2) * 4}deg)`,
                                        }}
                                        className="coin-animate drop-shadow-[0_4px_8px_rgba(0,0,0,0.55)] transition-transform hover:-translate-y-1 active:scale-95"
                                    >
                                        <BillSvg value={item.denom} />
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* 上層：選択された硬貨（紙幣があるときは手前に重ねる） */}
                        {trayCoins.length > 0 && (
                            <div
                                className={`relative z-20 flex flex-wrap items-center justify-center gap-1 ${trayBills.length > 0 ? "-mt-6" : ""
                                    }`}
                            >
                                {trayCoins.map((item) => (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onClick={() => onRemoveMoney(item.denom)}
                                        title="タップで財布に戻す"
                                        className="coin-animate h-10 w-10 drop-shadow-[0_3px_5px_rgba(0,0,0,0.65)] transition-transform hover:-translate-y-1 active:scale-95"
                                    >
                                        <CoinSvg value={item.denom} />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* フィードバックトースト */}
                {feedback && (
                    <div
                        className={`pointer-events-none absolute bottom-2 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full px-3.5 py-1 text-xs font-black shadow-lg ${feedback.type === "exact"
                            ? "bg-emerald-500 text-white"
                            : feedback.type === "clean"
                                ? "bg-sky-500 text-white"
                                : feedback.type === "error"
                                    ? "bg-rose-500 text-white"
                                    : "bg-[#ffd276] text-[#1b2015]"
                            }`}
                    >
                        {feedback.text}
                    </div>
                )}
            </section>

            {/* 3. 手持ちの財布（紙幣3種＋硬貨6種のタップ選択エリア） */}
            <section className="rounded-2xl border border-white/10 bg-[#0d1f19]/90 p-2.5 shadow-inner">
                <div className="mb-1.5 flex items-center justify-between px-1">
                    <span className="text-[10px] font-black tracking-wider text-[#d2c8a8]">
                        👛 あなたの財布（タップでトレイへ）
                    </span>
                    <span className="text-[9px] font-bold text-[#8da69a]">
                        全5店舗で30,000円を使い切れ！
                    </span>
                </div>

                {/* 紙幣行（1万円・5千円・千円） */}
                <div className="grid grid-cols-3 gap-1.5">
                    {BILL_DENOMS.map((denom) => {
                        const owned = state.wallet[denom] || 0;
                        const used = state.selected[denom] || 0;
                        const remaining = owned - used;
                        const disabled = remaining <= 0;

                        return (
                            <div key={denom} className="relative">
                                <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => onAddMoney(denom)}
                                    className={`flex w-full flex-col items-center rounded-xl border p-1.5 transition-all ${disabled
                                        ? "border-white/5 bg-black/30 opacity-30"
                                        : "border-white/15 bg-white/5 hover:border-[#ffd276]/60 hover:bg-white/10 active:scale-95"
                                        }`}
                                >
                                    <div className="w-full max-w-[96px]">
                                        <BillSvg value={denom} />
                                    </div>
                                    <div className="mt-1 flex w-full items-center justify-between px-1 text-[10px] font-black">
                                        <span className="text-[#f5e9c9]">
                                            {denom === 10000 ? "1万円" : denom === 5000 ? "5千円" : "千円"}
                                        </span>
                                        <span
                                            className={`rounded px-1.5 py-0.2 tabular-nums ${remaining > 0
                                                ? "bg-emerald-500/25 text-emerald-300"
                                                : "bg-white/5 text-white/40"
                                                }`}
                                        >
                                            残{remaining}
                                        </span>
                                    </div>
                                </button>

                                {/* 選択中バッジ（タップで1枚戻す） */}
                                {used > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => onRemoveMoney(denom)}
                                        className="absolute -right-1 -top-1.5 z-10 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#ffd276] px-1 text-[10px] font-black text-[#1b2015] shadow"
                                    >
                                        -{used}
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* 硬貨行（500円・100円・50円・10円・5円・1円） */}
                <div className="mt-1.5 grid grid-cols-6 gap-1">
                    {COIN_DENOMS.map((denom) => {
                        const owned = state.wallet[denom] || 0;
                        const used = state.selected[denom] || 0;
                        const remaining = owned - used;
                        const disabled = remaining <= 0;

                        return (
                            <div key={denom} className="relative">
                                <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => onAddMoney(denom)}
                                    className={`flex w-full flex-col items-center rounded-xl border py-1.5 transition-all ${disabled
                                        ? "border-white/5 bg-black/30 opacity-30"
                                        : "border-white/15 bg-white/5 hover:border-[#ffd276]/60 hover:bg-white/10 active:scale-95"
                                        }`}
                                >
                                    <div className="h-9 w-9">
                                        <CoinSvg value={denom} />
                                    </div>
                                    <span
                                        className={`mt-1 rounded px-1 text-[9px] font-black tabular-nums ${remaining > 0
                                            ? "bg-emerald-500/20 text-emerald-300"
                                            : "text-white/35"
                                            }`}
                                    >
                                        ×{remaining}
                                    </span>
                                </button>

                                {used > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => onRemoveMoney(denom)}
                                        className="absolute -right-0.5 -top-1 z-10 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#ffd276] px-1 text-[9px] font-black text-[#1b2015] shadow"
                                    >
                                        -{used}
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* 支払い確定ボタン */}
                <button
                    type="button"
                    disabled={!canPay}
                    onClick={onConfirmPay}
                    className={`mt-2 w-full rounded-2xl py-3 text-sm font-black tracking-widest transition-all ${canPay
                        ? diff === 0
                            ? "bg-gradient-to-r from-emerald-400 to-teal-300 text-[#092118] shadow-lg active:scale-[0.98]"
                            : "key-main active:scale-[0.98]"
                        : "cursor-not-allowed bg-white/10 text-white/35"
                        }`}
                >
                    {selectedTotal === 0
                        ? "支払うお金を選んでください"
                        : diff < 0
                            ? `あと ${Math.abs(diff).toLocaleString()}円 足りません`
                            : diff === 0
                                ? `✨ ${selectedTotal.toLocaleString()}円 ピッタリ支払う！`
                                : `${selectedTotal.toLocaleString()}円 で支払う（お釣り ${diff.toLocaleString()}円）`}
                </button>
            </section>
        </div>
    );
}