import type { BillValue } from '@/components/BillSvg';

export type CoinValue = 1 | 5 | 10 | 50 | 100 | 500;
export type { BillValue };
export type MoneyValue = CoinValue | BillValue;

export type Coin = { id: number; value: CoinValue; x: number; y: number; rotation: number; size: number };
export type Bill = { id: number; value: BillValue; x: number; y: number; rotation: number; width: number };

export type GameMode = 'count' | 'change' | 'flash' | 'spend30k';
export type Difficulty = 'easy' | 'normal' | 'hard';

export type CustomerData = {
  coins: Coin[];
  bills?: Bill[];       // 紙幣（Hardモード・3万円モード等で使用）
  total: number;       // トレー上の現金合計（紙幣＋硬貨）
  billAmount?: number; // お釣りモード時の「お会計額」
  answer: number;      // プレイヤーが入力すべき正解金額
  seconds: number;
  hideAfter?: number;  // フラッシュ記憶モード時の目隠し秒数
};

type CustomerTier = {
  minCustomer: number;
  minCoins: number;
  maxCoins: number;
  seconds: number;
  values: CoinValue[];
  label: string;
  mood: string;
  require500?: boolean;
};

const tiers: CustomerTier[] = [
  {
    minCustomer: 1,
    minCoins: 2,
    maxCoins: 4,
    seconds: 8,
    values: [500, 100, 50, 10, 1],
    label: '慣らし客',
    mood: 'ゆっくり',
  },
  {
    minCustomer: 4,
    minCoins: 5,
    maxCoins: 9,
    seconds: 10,
    values: [100, 50, 10, 5, 1, 1],
    label: '小銭多め',
    mood: '細かいお会計',
  },
  {
    minCustomer: 7,
    minCoins: 4,
    maxCoins: 6,
    seconds: 5.5,
    values: [500, 100, 50, 10, 5, 1],
    label: '急いでる客',
    mood: 'お急ぎ！',
  },
  {
    minCustomer: 10,
    minCoins: 6,
    maxCoins: 10,
    seconds: 9.0,
    values: [100, 50, 10, 5, 1],
    label: 'ジャラ銭客',
    mood: '財布パンパン！',
    require500: true,
  },
];

export const getCustomerTier = (number: number): CustomerTier => {
  if (number <= 3) return tiers[0];
  if (number <= 6) return tiers[Math.random() < 0.7 ? 1 : 0];
  if (number <= 9) {
    const r = Math.random();
    return r < 0.5 ? tiers[2] : r < 0.85 ? tiers[1] : tiers[0];
  }
  const r = Math.random();
  if (r < 0.35) return tiers[3];
  if (r < 0.65) return tiers[2];
  if (r < 0.9) return tiers[1];
  return tiers[0];
};

const sizeByValue: Record<CoinValue, number> = { 1: 58, 5: 64, 10: 70, 50: 66, 100: 70, 500: 82 };

const billWidthByValue: Record<BillValue, number> = {
  1000: 212,  // 実寸 150mm × 76mm 比率
  5000: 220,  // 実寸 156mm × 76mm 比率
  10000: 226, // 実寸 160mm × 76mm 比率
};

export function placeBills(values: BillValue[]): Bill[] {
  if (values.length === 0) return [];
  const sorted = [...values].sort((a, b) => b - a);
  const count = sorted.length;

  return sorted.map((value, i) => {
    const offsetIndex = i - (count - 1) / 2;
    const x = Math.min(68, Math.max(32, 48 + offsetIndex * 11 + (Math.random() * 3 - 1.5)));
    const y = Math.min(54, Math.max(33, 41 + i * 4));
    const rotation = offsetIndex * 4 + (Math.random() * 3 - 1.5);
    return {
      id: i,
      value,
      x,
      y,
      rotation,
      width: billWidthByValue[value],
    };
  });
}

export function placeCoins(values: CoinValue[], hasBills = false): Coin[] {
  const shuffled = [...values];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const placed: Coin[] = [];
  for (let i = 0; i < shuffled.length; i++) {
    const value = shuffled[i];
    const size = sizeByValue[value];
    const radius = size / 2;
    let point = { x: 50, y: hasBills ? 64 : 50 };

    for (let attempt = 0; attempt < 50; attempt++) {
      const x = hasBills ? 18 + Math.random() * 64 : 15 + Math.random() * 70;
      const y = hasBills ? 45 + Math.random() * 36 : 24 + Math.random() * 52;
      const clear = placed.every((coin) => {
        const dx = ((x - coin.x) / 100) * 330;
        const dy = ((y - coin.y) / 100) * (hasBills ? 220 : 185);
        return Math.hypot(dx, dy) >= (radius + coin.size / 2) * 0.75;
      });
      point = { x, y };
      if (clear) break;
    }
    placed.push({ id: i, value, ...point, rotation: Math.random() * 360, size });
  }
  return placed;
}

function generateRealisticChange(number: number): { values: CoinValue[]; billAmount: number; answer: number } {
  const isTrickCustomer = Math.random() < 0.55;

  if (isTrickCustomer) {
    const cleanChanges = number <= 4 ? [50, 100, 10, 20] : [100, 50, 150, 200, 30, 500];
    const targetChange = cleanChanges[Math.floor(Math.random() * cleanChanges.length)];

    const baseCoins: CoinValue[] =
      targetChange >= 100 || Math.random() < 0.6 ? [500] : [100, 100];

    const extraOptions: CoinValue[][] =
      number <= 5
        ? [[10], [10, 10], [50], [5], [1, 1, 1]]
        : [[10, 10, 10], [50, 10], [5, 1, 1], [10, 5], [1, 1, 1, 1]];
    const extras = extraOptions[Math.floor(Math.random() * extraOptions.length)];

    const values = [...baseCoins, ...extras];
    const total = values.reduce((a, b) => a + b, 0);
    const billAmount = total - targetChange;

    if (billAmount > 0) {
      return { values, billAmount, answer: targetChange };
    }
  }

  const bigCoinSets: CoinValue[][] =
    number <= 4
      ? [[100], [100, 100], [500]]
      : [[500], [500, 100], [100, 100, 100], [500, 500]];
  const values = bigCoinSets[Math.floor(Math.random() * bigCoinSets.length)];
  const total = values.reduce((a, b) => a + b, 0);

  const step = number >= 8 && Math.random() < 0.35 ? 1 : 10;
  const minBill = Math.max(step, Math.floor((total * 0.25) / step) * step);
  const maxBill = Math.max(minBill + step, Math.floor((total - step) / step) * step);
  const stepsCount = Math.max(1, Math.floor((maxBill - minBill) / step));
  const billAmount = minBill + Math.floor(Math.random() * stepsCount) * step;

  return {
    values,
    billAmount,
    answer: total - billAmount,
  };
}

/**
 * Hardモード（ベテラン店員）用の紙幣＋硬貨ミックス出題生成
 */
function generateHardCustomer(number: number, mode: GameMode, tier: CustomerTier): CustomerData {
  // 紙幣の組み合わせ（1〜3枚）
  const billSets: BillValue[][] =
    number <= 4
      ? [[1000], [1000, 1000], [5000]]
      : number <= 9
        ? [[5000], [5000, 1000], [1000, 1000, 1000], [10000]]
        : [[10000], [10000, 1000], [5000, 1000, 1000], [10000, 5000]];
  const billValues = billSets[Math.floor(Math.random() * billSets.length)];
  const billSum = billValues.reduce((a, b) => a + b, 0);

  if (mode === 'change') {
    // 55%は「お釣りキリよくする端数出し客」
    const isTrick = Math.random() < 0.55;
    if (isTrick) {
      const cleanChanges = [500, 1000, 100, 200, 50, 1500];
      const targetChange = cleanChanges[Math.floor(Math.random() * cleanChanges.length)];
      const extraOptions: CoinValue[][] = [
        [100, 10],
        [500, 30 as never].length ? [500, 10, 10, 10] : [500],
        [100, 50],
        [50, 10, 10],
        [100, 100, 5],
        [500, 50, 1, 1],
      ];
      const coinValues = extraOptions[Math.floor(Math.random() * extraOptions.length)];
      const coinSum = coinValues.reduce((a, b) => a + b, 0);
      const total = billSum + coinSum;
      const billAmount = total - targetChange;

      if (billAmount > 0) {
        return {
          bills: placeBills(billValues),
          coins: placeCoins(coinValues, true),
          total,
          billAmount,
          answer: targetChange,
          seconds: tier.seconds + 3.5,
        };
      }
    }

    // 通常の紙幣お釣り計算（10円単位・後半はたまに1円単位）
    const extraCoinsPool: CoinValue[][] = [[], [100], [500], [100, 10], [50, 10, 10]];
    const coinValues = extraCoinsPool[Math.floor(Math.random() * extraCoinsPool.length)];
    const total = billSum + coinValues.reduce((a, b) => a + b, 0);
    const step = number >= 8 && Math.random() < 0.35 ? 1 : 10;
    const minBill = Math.max(100, Math.floor((total * 0.25) / step) * step);
    const maxBill = Math.max(minBill + step, Math.floor((total - step) / step) * step);
    const stepsCount = Math.max(1, Math.floor((maxBill - minBill) / step));
    const billAmount = minBill + Math.floor(Math.random() * stepsCount) * step;

    return {
      bills: placeBills(billValues),
      coins: placeCoins(coinValues, true),
      total,
      billAmount,
      answer: total - billAmount,
      seconds: tier.seconds + 3.5,
    };
  }

  // count / flash モード（紙幣＋硬貨1〜4枚）
  const coinCount = mode === 'flash' ? 1 + Math.floor(Math.random() * 2) : 2 + Math.floor(Math.random() * 3);
  const coinValues: CoinValue[] = [];
  for (let i = 0; i < coinCount; i++) {
    coinValues.push(tier.values[Math.floor(Math.random() * tier.values.length)]);
  }
  const total = billSum + coinValues.reduce((a, b) => a + b, 0);

  return {
    bills: placeBills(billValues),
    coins: placeCoins(coinValues, true),
    total,
    answer: total,
    seconds: tier.seconds + 2.5,
    hideAfter: mode === 'flash' ? (number <= 5 ? 2.2 : number <= 10 ? 1.8 : 1.4) : undefined,
  };
}

export function generateCustomer(
  number: number,
  mode: GameMode = 'count',
  difficulty: Difficulty = 'normal'
): CustomerData {
  const tier = getCustomerTier(number);

  // Hardモードは紙幣＋硬貨のミックス問題を生成
  if (difficulty === 'hard') {
    return generateHardCustomer(number, mode, tier);
  }

  if (mode === 'change') {
    const realistic = generateRealisticChange(number);
    const coins = placeCoins(realistic.values);
    const total = realistic.values.reduce((sum, v) => sum + v, 0);
    return {
      coins,
      bills: [],
      total,
      billAmount: realistic.billAmount,
      answer: realistic.answer,
      seconds: tier.seconds + 2.0,
    };
  }

  const minC = mode === 'flash' ? Math.min(3, tier.minCoins) : tier.minCoins;
  const maxC = mode === 'flash' ? Math.min(6, tier.maxCoins) : tier.maxCoins;
  const count = minC + Math.floor(Math.random() * (maxC - minC + 1));

  const values: CoinValue[] = [];
  let count500 = 0;

  if (tier.require500) {
    values.push(500);
    count500 = 1;
  }

  while (values.length < count) {
    const candidate = tier.values[Math.floor(Math.random() * tier.values.length)];
    if (candidate === 500 && count500 >= 2) continue;
    if (candidate === 500) count500++;
    values.push(candidate);
  }

  const placed = placeCoins(values);
  const total = values.reduce((sum, value) => sum + value, 0);

  if (mode === 'flash') {
    const hideAfter = number <= 5 ? 1.8 : number <= 10 ? 1.4 : 1.1;
    return {
      coins: placed,
      bills: [],
      total,
      answer: total,
      seconds: tier.seconds + 1.0,
      hideAfter,
    };
  }

  return {
    coins: placed,
    bills: [],
    total,
    answer: total,
    seconds: tier.seconds,
  };
}

export function calcBrainAge(avgSeconds: number, bestCombo: number, targetCustomers: number): {
  age: number;
  grade: 'S' | 'A' | 'B';
  comment: string;
} {
  const speedPenalty = Math.max(0, (avgSeconds - 2.3) * 11);
  const comboBonus = bestCombo >= targetCustomers ? -5 : 0;
  const age = Math.min(75, Math.max(20, Math.round(20 + speedPenalty + comboBonus)));

  if (age <= 26 && bestCombo >= targetCustomers) {
    return { age, grade: 'S', comment: '神速のワーキングメモリ！前頭前野がフル稼働中！' };
  }
  if (age <= 38) {
    return { age, grade: 'A', comment: 'キレキレの判断力！現場エース級の処理スピードです' };
  }
  return { age, grade: 'B', comment: '堅実なレジさばき！次はスピードを意識してみよう' };
}