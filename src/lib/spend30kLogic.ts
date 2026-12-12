import type { BillValue, CoinValue, MoneyValue } from './gameLogic';

export type WalletCounts = Record<MoneyValue, number>;

export const ALL_DENOMINATIONS: MoneyValue[] = [
    10000, 5000, 1000, 500, 100, 50, 10, 5, 1,
];

export type Spend30kStage = {
    stage: number;       // 1〜5店舗目
    shopName: string;    // 店名（例：ベーカリー、ドラッグストア等）
    shopIcon: string;    // アイコン絵文字
    billAmount: number;  // お会計金額
};

export type Spend30kState = {
    wallet: WalletCounts;       // 現在の財布の中身（金種ごとの枚数）
    selected: WalletCounts;     // 現在トレイに出している金額（金種ごとの枚数）
    stages: Spend30kStage[];      // 全5店舗のスケジュール
    currentStageIndex: number;  // 0〜4（現在の店舗インデックス）
    totalPaid: number;          // これまでに支払った正味金額
    exactPayCount: number;      // お釣りゼロ（ピッタリ払い）の回数
    cleanChangeCount: number;   // お釣りが硬貨1〜2枚で済んだ回数
    elapsedSeconds: number;     // 経過秒数
};

const SHOP_POOL: { name: string; icon: string }[] = [
    { name: '街のベーカリー', icon: '🥐' },
    { name: '駅前ドラッグストア', icon: '💊' },
    { name: '本屋・文具店', icon: '📚' },
    { name: 'スーパーマーケット', icon: '🛒' },
    { name: 'こだわりの珈琲店', icon: '☕' },
    { name: 'デパ地下惣菜', icon: '🍱' },
    { name: 'ホームセンター', icon: '🛠️' },
    { name: '家電・雑貨ショップ', icon: '🎧' },
];

/**
 * 空の財布（全金種0枚）を生成
 */
export function createEmptyCounts(): WalletCounts {
    return {
        10000: 0,
        5000: 0,
        1000: 0,
        500: 0,
        100: 0,
        50: 0,
        10: 0,
        5: 0,
        1: 0,
    };
}

/**
 * 初期財布（合計 30,000円）を生成
 * - 10,000円×2 + 5,000円×1 + 1,000円×4 + 500円×1 + 100円×4 + 50円×1 + 10円×4 + 5円×1 + 1円×5 = 30,000円
 * - 全金種がバランスよく入っており、パズル性と実用性が高い初期構成
 */
export function createInitialWallet(): WalletCounts {
    return {
        10000: 2,
        5000: 1,
        1000: 4,
        500: 1,
        100: 4,
        50: 1,
        10: 4,
        5: 1,
        1: 5,
    };
}

/**
 * 金種ごとの枚数から合計金額を計算
 */
export function calcTotalAmount(counts: WalletCounts): number {
    return ALL_DENOMINATIONS.reduce(
        (sum, denom) => sum + denom * (counts[denom] || 0),
        0
    );
}

/**
 * 金種ごとの枚数から合計枚数を計算
 */
export function calcTotalPieces(counts: WalletCounts): number {
    return ALL_DENOMINATIONS.reduce(
        (sum, denom) => sum + (counts[denom] || 0),
        0
    );
}

/**
 * 金額を最小枚数の日本円（お釣り用）に分解する
 */
export function breakIntoChange(amount: number): WalletCounts {
    const result = createEmptyCounts();
    let rem = Math.max(0, Math.floor(amount));
    for (const denom of ALL_DENOMINATIONS) {
        if (rem >= denom) {
            const cnt = Math.floor(rem / denom);
            result[denom] = cnt;
            rem -= denom * cnt;
        }
    }
    return result;
}

/**
 * 5店舗分の請求額を生成（合計が必ず 30,000円 になるよう設計・検証）
 * - 事前検証：5店舗の合計 === 30,000円、各店舗 >= 100円
 * - 日本のレジで「小銭を減らす工夫（例：1,380円に対して2,080円出す等）」が楽しくなる端数を含める
 */
export function generateValidatedStages(): Spend30kStage[] {
    const TARGET_SUM = 30000;

    for (let attempt = 0; attempt < 30; attempt++) {
        // 1〜4店舗目の目安レンジ（合計が約 23,000〜27,500円になるように配分）
        const s1 = pickRealisticPrice(1200, 3800);
        const s2 = pickRealisticPrice(2500, 5800);
        const s3 = pickRealisticPrice(4500, 8500);
        const s4 = pickRealisticPrice(6000, 10500);
        const s5 = TARGET_SUM - (s1 + s2 + s3 + s4);

        // 5店舗目が現実的な金額（1,500円〜12,000円）に収まっているか厳格検証
        if (s5 >= 1500 && s5 <= 12000 && s1 + s2 + s3 + s4 + s5 === TARGET_SUM) {
            const prices = [s1, s2, s3, s4, s5];
            const shuffledShops = [...SHOP_POOL].sort(() => Math.random() - 0.5).slice(0, 5);

            return prices.map((billAmount, idx) => ({
                stage: idx + 1,
                shopName: shuffledShops[idx].name,
                shopIcon: shuffledShops[idx].icon,
                billAmount,
            }));
        }
    }

    // フォールバック（絶対に破綻しない検証済みセット）
    const fallbackPrices = [2380, 4650, 6820, 8470, 7680];
    return fallbackPrices.map((billAmount, idx) => ({
        stage: idx + 1,
        shopName: SHOP_POOL[idx].name,
        shopIcon: SHOP_POOL[idx].icon,
        billAmount,
    }));
}

function pickRealisticPrice(min: number, max: number): number {
    const base = min + Math.floor(Math.random() * (max - min + 1));
    // 70%は10円単位（端数パズル向き）、30%は1円単位（1円玉・5円玉の出番）
    if (Math.random() < 0.7) {
        return Math.max(100, Math.round(base / 10) * 10);
    }
    return base;
}

/**
 * 新規ゲーム開始時の初期状態を生成（事前検証付き）
 */
export function createInitialSpend30kState(): Spend30kState {
    const wallet = createInitialWallet();
    const stages = generateValidatedStages();

    // 事前条件検証：初期所持金 === 30,000円 かつ 全ステージ合計 === 30,000円
    const walletSum = calcTotalAmount(wallet);
    const stageSum = stages.reduce((s, st) => s + st.billAmount, 0);
    if (walletSum !== 30000 || stageSum !== 30000) {
        throw new Error(`Invalid Spend30k initial invariant: wallet=${walletSum}, stages=${stageSum}`);
    }

    return {
        wallet,
        selected: createEmptyCounts(),
        stages,
        currentStageIndex: 0,
        totalPaid: 0,
        exactPayCount: 0,
        cleanChangeCount: 0,
        elapsedSeconds: 0,
    };
}

/**
 * 支払いを確定したときの検証＆状態遷移
 * - 事前検証：選択額 >= 請求額、かつ選択枚数が財布の所持枚数以内
 * - 事後検証：更新後の財布合計 === 支払い前の財布合計 - 請求額（保存則）
 */
export function executePayment(state: Spend30kState): {
    ok: boolean;
    error?: string;
    changeAmount: number;
    isExact: boolean;
    isCleanChange: boolean;
    nextState: Spend30kState;
    isFinished: boolean;
} {
    const currentStage = state.stages[state.currentStageIndex];
    if (!currentStage) {
        return {
            ok: false,
            error: 'ステージ情報が見つかりません',
            changeAmount: 0,
            isExact: false,
            isCleanChange: false,
            nextState: state,
            isFinished: true,
        };
    }

    // 事前条件1：財布の所持枚数を超えていないか
    for (const denom of ALL_DENOMINATIONS) {
        if ((state.selected[denom] || 0) > (state.wallet[denom] || 0)) {
            return {
                ok: false,
                error: '手持ち以上の枚数が選択されています',
                changeAmount: 0,
                isExact: false,
                isCleanChange: false,
                nextState: state,
                isFinished: false,
            };
        }
    }

    const paidAmount = calcTotalAmount(state.selected);
    const billAmount = currentStage.billAmount;

    // 事前条件2：支払い金額が請求額以上か
    if (paidAmount < billAmount) {
        return {
            ok: false,
            error: `あと ${(billAmount - paidAmount).toLocaleString()}円 足りません`,
            changeAmount: 0,
            isExact: false,
            isCleanChange: false,
            nextState: state,
            isFinished: false,
        };
    }

    const beforeWalletTotal = calcTotalAmount(state.wallet);
    const changeAmount = paidAmount - billAmount;
    const changeCounts = breakIntoChange(changeAmount);

    // 財布から支払った分を引き、お釣りを足す
    const nextWallet = createEmptyCounts();
    for (const denom of ALL_DENOMINATIONS) {
        nextWallet[denom] =
            (state.wallet[denom] || 0) -
            (state.selected[denom] || 0) +
            (changeCounts[denom] || 0);
    }

    // 事後条件（お金の保存則）：残金 === 支払い前残金 - 請求額
    const afterWalletTotal = calcTotalAmount(nextWallet);
    if (afterWalletTotal !== beforeWalletTotal - billAmount) {
        throw new Error(
            `Money conservation violated: before=${beforeWalletTotal}, bill=${billAmount}, after=${afterWalletTotal}`
        );
    }

    const isExact = changeAmount === 0;
    const changePieces = calcTotalPieces(changeCounts);
    const isCleanChange = !isExact && changePieces <= 2;

    const nextIndex = state.currentStageIndex + 1;
    const isFinished = nextIndex >= state.stages.length;

    const nextState: Spend30kState = {
        ...state,
        wallet: nextWallet,
        selected: createEmptyCounts(),
        currentStageIndex: nextIndex,
        totalPaid: state.totalPaid + billAmount,
        exactPayCount: state.exactPayCount + (isExact ? 1 : 0),
        cleanChangeCount: state.cleanChangeCount + (isCleanChange ? 1 : 0),
    };

    return {
        ok: true,
        changeAmount,
        isExact,
        isCleanChange,
        nextState,
        isFinished,
    };
}

/**
 * 5店舗完走後のランク・スコア評価
 * - 残金は必ず 0円 になるため、「どれだけスマートに（少ない枚数・ピッタリ払い・速さで）使い切ったか」を評価
 */
export function evaluateSpend30kResult(state: Spend30kState): {
    score: number;
    grade: 'S' | 'A' | 'B';
    title: string;
    comment: string;
} {
    const exactBonus = state.exactPayCount * 400;
    const cleanBonus = state.cleanChangeCount * 200;
    const speedBonus = Math.max(0, Math.round((120 - state.elapsedSeconds) * 8));
    const score = 1500 + exactBonus + cleanBonus + speedBonus;

    if (state.exactPayCount >= 3 || (state.exactPayCount >= 2 && state.cleanChangeCount >= 2)) {
        return {
            score,
            grade: 'S',
            title: '会計の魔術師',
            comment: `ピッタリ会計 ${state.exactPayCount}回！財布を常にスッキリ保つ神業の支払いセンス！`,
        };
    }
    if (state.exactPayCount + state.cleanChangeCount >= 3) {
        return {
            score,
            grade: 'A',
            title: 'スマート買い物上手',
            comment: '端数をうまく組み合わせてお釣りを最小限に抑えられました！',
        };
    }
    return {
        score,
        grade: 'B',
        title: '3万円完済達成！',
        comment: '全5店舗で3万円をピタリ完済！次は「お釣りゼロ（ピッタリ払い）」を狙ってみよう',
    };
}

/**
 * 財布内の紙幣リスト（BillSvg描画用）と硬貨リスト（CoinSvg描画用）のヘルパー
 */
export function getWalletBillsAndCoins(counts: WalletCounts): {
    bills: BillValue[];
    coins: CoinValue[];
} {
    const billDenoms: BillValue[] = [10000, 5000, 1000];
    const coinDenoms: CoinValue[] = [500, 100, 50, 10, 5, 1];
    return {
        bills: billDenoms.filter((d) => (counts[d] || 0) > 0),
        coins: coinDenoms.filter((d) => (counts[d] || 0) > 0),
    };
}