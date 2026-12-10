'use client';

import { useId } from 'react';
import type { CoinValue } from '@/lib/gameLogic';

export default function CoinSvg({
  value,
  size = '100%',
}: {
  value: CoinValue;
  size?: number | string;
}) {
  const rawId = useId();
  const uid = `coin-${value}-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;

  // 実物の直径比率（20.0mm〜26.5mm）をベースに、スマホでの視認性・押しやすさを考慮したバランス比
  const scaleMap: Record<CoinValue, number> = {
    1: 0.78,   // 20.0mm（一番小さく軽やか）
    50: 0.82,  // 21.0mm
    5: 0.85,   // 22.0mm
    100: 0.88, // 22.6mm
    10: 0.91,  // 23.5mm（100円より少し大きい）
    500: 1.0,  // 26.5mm（基準の最大サイズ）
  };
  const coinScale = scaleMap[value];

  const isHole = value === 5 || value === 50;
  // 本物の比率に合わせた穴のサイズ（5円はやや大きく、50円はやや小さい）
  const holeRadius = value === 5 ? 11.5 : 9.5;

  const palette: Record<
    CoinValue,
    {
      light: string;
      mid: string;
      dark: string;
      rim: string;
      embossFill: string;
      embossHighlight: string;
      embossShadow: string;
      // 500円バイカラー内側用
      coreLight?: string;
      coreMid?: string;
      coreDark?: string;
    }
  > = {
    1: {
      light: '#f7f9fb',
      mid: '#d9dfe6',
      dark: '#aeb7c2',
      rim: '#7d8794',
      embossFill: '#dce2e8',
      embossHighlight: '#ffffff',
      embossShadow: '#737d8a',
    },
    5: {
      light: '#fff099',
      mid: '#ecc646',
      dark: '#bd9017',
      rim: '#876207',
      embossFill: '#f0cc54',
      embossHighlight: '#fffbe0',
      embossShadow: '#7d5904',
    },
    10: {
      light: '#e89d6b',
      mid: '#c7743e',
      dark: '#8c4319',
      rim: '#5c2508',
      embossFill: '#cc7943',
      embossHighlight: '#f7c5a3',
      embossShadow: '#4f1e04',
    },
    50: {
      light: '#f2f5f8',
      mid: '#cfd7df',
      dark: '#9aa4b0',
      rim: '#687380',
      embossFill: '#d4dce3',
      embossHighlight: '#ffffff',
      embossShadow: '#5e6975',
    },
    100: {
      light: '#f5f8fa',
      mid: '#d4dce3',
      dark: '#9ea8b3',
      rim: '#6b7682',
      embossFill: '#d9e0e7',
      embossHighlight: '#ffffff',
      embossShadow: '#616c78',
    },
    500: {
      // 外周：ニッケル黄銅（シャンパンゴールド系）
      light: '#f2e8c4',
      mid: '#cfc08e',
      dark: '#9c8d5c',
      rim: '#695d36',
      embossFill: '#d4dce3',
      embossHighlight: '#ffffff',
      embossShadow: '#596169',
      // 内側：白銅（シルバー系）
      coreLight: '#eff3f6',
      coreMid: '#ccd4dc',
      coreDark: '#99a3ad',
    },
  };

  const c = palette[value];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className="coin-face overflow-visible select-none"
      aria-label={`${value}円玉`}
    >
      <defs>
        {/* 金属ベースグラデーション */}
        <linearGradient id={`${uid}-base`} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor={c.light} />
          <stop offset="45%" stopColor={c.mid} />
          <stop offset="85%" stopColor={c.dark} />
          <stop offset="100%" stopColor={c.mid} />
        </linearGradient>

        {/* 500円内側（白銅）グラデーション */}
        {value === 500 && (
          <linearGradient id={`${uid}-core`} x1="20%" y1="15%" x2="80%" y2="85%">
            <stop offset="0%" stopColor={c.coreLight} />
            <stop offset="50%" stopColor={c.coreMid} />
            <stop offset="100%" stopColor={c.coreDark} />
          </linearGradient>
        )}

        {/* 放射状の金属光沢用クリップ */}
        <clipPath id={`${uid}-clip`}>
          <circle cx="50" cy="50" r="47.5" />
        </clipPath>

        {/* 下部カーブテキスト（「令和八年」）用パス */}
        <path id={`${uid}-year-arc`} d="M 22 68 A 34 34 0 0 0 78 68" />

        {/* 5円玉の稲穂カーブ用パス */}
        {value === 5 && <path id={`${uid}-rice-arc`} d="M 19 52 A 31 31 0 0 1 68 23" />}

        {/* 穴あき硬貨用マスク */}
        {isHole && (
          <mask id={`${uid}-mask`}>
            <rect width="100" height="100" fill="white" />
            <circle cx="50" cy="50" r={holeRadius} fill="black" />
          </mask>
        )}
      </defs>

      {/* 硬貨全体のサイズ対比スケーリング（中心基準） */}
      <g transform={`translate(50, 50) scale(${coinScale}) translate(-50, -50)`}>
        {/* ==================== 1. 地金ベース＆金属光沢 ==================== */}
        <g mask={isHole ? `url(#${uid}-mask)` : undefined}>
          {/* 外周ベース */}
          <circle cx="50" cy="50" r="48.2" fill={`url(#${uid}-base)`} stroke={c.rim} strokeWidth="1.5" />

          {/* 放射状ヘアライン光沢（本物の硬貨特有のキラッとした反射） */}
          <g clipPath={`url(#${uid}-clip)`} opacity="0.32">
            <polygon points="50,50 12,0 38,0" fill={c.light} />
            <polygon points="50,50 88,100 62,100" fill={c.light} />
            <polygon points="50,50 100,18 100,42" fill={c.dark} />
            <polygon points="50,50 0,82 0,58" fill={c.dark} />
          </g>

          {/* 500円玉：内側の白銅クラッド層 */}
          {value === 500 && (
            <circle
              cx="50"
              cy="50"
              r="33.5"
              fill={`url(#${uid}-core)`}
              stroke={c.rim}
              strokeWidth="0.7"
              strokeOpacity="0.45"
            />
          )}

          {/* 外周の段差（二重リムの立体感） */}
          <circle
            cx="50"
            cy="50"
            r="46.4"
            fill="none"
            stroke={c.embossHighlight}
            strokeWidth="0.9"
            opacity="0.65"
          />
          <circle
            cx="50"
            cy="50"
            r="44.8"
            fill="none"
            stroke={c.rim}
            strokeWidth="0.8"
            opacity="0.4"
          />

          {/* 500円玉専用：外周の連続ドット（玉縁） */}
          {value === 500 && (
            <circle
              cx="50"
              cy="50"
              r="43"
              fill="none"
              stroke={c.embossShadow}
              strokeWidth="1.8"
              strokeDasharray="0.1 2.75"
              strokeLinecap="round"
              opacity="0.75"
            />
          )}

          {/* ==================== 2. 各硬貨固有のレリーフ（模様） ==================== */}

          {/* 【5円玉】稲穂・歯車・水面の水平線 */}
          {value === 5 && (
            <g>
              {/* 穴の周りの歯車 */}
              <circle
                cx="50"
                cy="50"
                r={holeRadius + 3.2}
                fill="none"
                stroke={c.embossShadow}
                strokeWidth="2.8"
                strokeDasharray="2.2 2.1"
                opacity="0.55"
              />
              <circle
                cx="50"
                cy="50"
                r={holeRadius + 3}
                fill="none"
                stroke={c.embossHighlight}
                strokeWidth="1.2"
                strokeDasharray="2.2 2.1"
                opacity="0.75"
              />

              {/* 下部の水面（水平ストライプ） */}
              {[63, 67, 71, 75, 79, 83].map((y, idx) => {
                const halfW = [38, 36, 33, 29, 24, 17][idx];
                return (
                  <g key={y}>
                    <line
                      x1={50 - halfW}
                      y1={y}
                      x2={50 + halfW}
                      y2={y}
                      stroke={c.embossShadow}
                      strokeWidth="1.1"
                      opacity="0.45"
                    />
                    <line
                      x1={50 - halfW}
                      y1={y + 0.8}
                      x2={50 + halfW}
                      y2={y + 0.8}
                      stroke={c.embossHighlight}
                      strokeWidth="0.8"
                      opacity="0.65"
                    />
                  </g>
                );
              })}

              {/* 上部左〜右上の稲穂と米粒 */}
              <g fill="none" strokeLinecap="round">
                <path d="M 22 57 C 20 35, 36 20, 62 21" stroke={c.embossShadow} strokeWidth="1.4" opacity="0.5" />
                <path d="M 26 57 C 24 38, 38 24, 60 25" stroke={c.embossShadow} strokeWidth="1.2" opacity="0.45" />
                <path d="M 30 57 C 29 41, 40 28, 58 29" stroke={c.embossHighlight} strokeWidth="1" opacity="0.7" />
                {/* 米粒の表現 */}
                {[
                  [63, 20],
                  [68, 22],
                  [72, 26],
                  [61, 25],
                  [66, 28],
                  [70, 32],
                  [58, 30],
                  [63, 33],
                ].map(([cx, cy], i) => (
                  <ellipse
                    key={i}
                    cx={cx}
                    cy={cy}
                    rx="2.3"
                    ry="1.2"
                    transform={`rotate(35 ${cx} ${cy})`}
                    fill={c.embossHighlight}
                    stroke={c.embossShadow}
                    strokeWidth="0.6"
                    opacity="0.85"
                  />
                ))}
              </g>
            </g>
          )}

          {/* 【10円玉】左右の常盤木（葉の枝） */}
          {value === 10 && (
            <g fill="none" strokeLinecap="round">
              {/* 左枝 */}
              <path d="M 46 84 C 24 76, 16 54, 24 30" stroke={c.embossShadow} strokeWidth="1.3" opacity="0.55" />
              {[
                [22, 36, -35],
                [20, 45, -45],
                [21, 55, -55],
                [25, 65, -65],
                [33, 74, -75],
              ].map(([x, y, rot], i) => (
                <ellipse
                  key={`l-${i}`}
                  cx={x}
                  cy={y}
                  rx="4.2"
                  ry="1.7"
                  transform={`rotate(${rot} ${x} ${y})`}
                  fill={c.embossFill}
                  stroke={c.embossShadow}
                  strokeWidth="0.8"
                  opacity="0.85"
                />
              ))}
              {/* 右枝 */}
              <path d="M 54 84 C 76 76, 84 54, 76 30" stroke={c.embossShadow} strokeWidth="1.3" opacity="0.55" />
              {[
                [78, 36, 35],
                [80, 45, 45],
                [79, 55, 55],
                [75, 65, 65],
                [67, 74, 75],
              ].map(([x, y, rot], i) => (
                <ellipse
                  key={`r-${i}`}
                  cx={x}
                  cy={y}
                  rx="4.2"
                  ry="1.7"
                  transform={`rotate(${rot} ${x} ${y})`}
                  fill={c.embossFill}
                  stroke={c.embossShadow}
                  strokeWidth="0.8"
                  opacity="0.85"
                />
              ))}
            </g>
          )}

          {/* 【500円玉】12時の笹の葉＆左右の橘（たちばな）レリーフ */}
          {value === 500 && (
            <g>
              {/* 12時：5枚の笹の葉 */}
              {[
                [50, 17, 0],
                [45.5, 16, -28],
                [54.5, 16, 28],
                [41.5, 14.5, -55],
                [58.5, 14.5, 55],
              ].map(([x, y, rot], i) => (
                <ellipse
                  key={`bamboo-${i}`}
                  cx={x}
                  cy={y}
                  rx="1.3"
                  ry="4.8"
                  transform={`rotate(${rot} ${x} ${y})`}
                  fill={c.light}
                  stroke={c.rim}
                  strokeWidth="0.75"
                />
              ))}

              {/* 9時・3時：橘の葉と実 */}
              {[13.5, 86.5].map((baseX, side) => {
                const dir = side === 0 ? 1 : -1;
                return (
                  <g key={side}>
                    <path
                      d={`M ${baseX} 58 Q ${baseX - dir * 1.5} 48 ${baseX + dir * 1} 39`}
                      fill="none"
                      stroke={c.rim}
                      strokeWidth="1"
                    />
                    {[42, 48, 54].map((ly, idx) => (
                      <g key={idx}>
                        <ellipse
                          cx={baseX - dir * 2.2}
                          cy={ly}
                          rx="2.6"
                          ry="1.2"
                          transform={`rotate(${dir * 35} ${baseX - dir * 2.2} ${ly})`}
                          fill={c.light}
                          stroke={c.rim}
                          strokeWidth="0.65"
                        />
                        <ellipse
                          cx={baseX + dir * 2.2}
                          cy={ly + 1.5}
                          rx="2.6"
                          ry="1.2"
                          transform={`rotate(${-dir * 35} ${baseX + dir * 2.2} ${ly + 1.5})`}
                          fill={c.light}
                          stroke={c.rim}
                          strokeWidth="0.65"
                        />
                      </g>
                    ))}
                    <circle cx={baseX} cy="49" r="1.6" fill={c.light} stroke={c.rim} strokeWidth="0.7" />
                  </g>
                );
              })}
            </g>
          )}

          {/* ==================== 3. 打刻文字（エンボスアウトライン表現） ==================== */}

          {/* 【1円玉】中央の太い「1」 */}
          {value === 1 && (
            <g fontFamily="serif" fontWeight="900" textAnchor="middle">
              <text x="50.7" y="61.8" fontSize="48" fill={c.embossShadow} opacity="0.6">
                1
              </text>
              <text x="49.3" y="60.2" fontSize="48" fill={c.embossHighlight} opacity="0.9">
                1
              </text>
              <text
                x="50"
                y="61"
                fontSize="48"
                fill={c.embossFill}
                stroke={c.embossShadow}
                strokeWidth="0.8"
              >
                1
              </text>
            </g>
          )}

          {/* 【5円玉】下部の「五円」 */}
          {value === 5 && (
            <g fontFamily="sans-serif" fontWeight="900" textAnchor="middle">
              <text x="50.6" y="79.6" fontSize="14.5" letterSpacing="0.08em" fill={c.embossShadow} opacity="0.65">
                五円
              </text>
              <text x="49.4" y="78.4" fontSize="14.5" letterSpacing="0.08em" fill={c.embossHighlight} opacity="0.9">
                五円
              </text>
              <text
                x="50"
                y="79"
                fontSize="14.5"
                letterSpacing="0.08em"
                fill={c.embossFill}
                stroke={c.embossShadow}
                strokeWidth="0.75"
              >
                五円
              </text>
            </g>
          )}

          {/* 【10円玉】上部の縦長「10」 */}
          {value === 10 && (
            <g fontFamily="sans-serif" fontWeight="900" textAnchor="middle">
              <g transform="translate(50, 56) scale(0.82, 1.25)">
                <text x="0.7" y="0.8" fontSize="34" letterSpacing="-0.04em" fill={c.embossShadow} opacity="0.65">
                  10
                </text>
                <text x="-0.7" y="-0.8" fontSize="34" letterSpacing="-0.04em" fill={c.embossHighlight} opacity="0.85">
                  10
                </text>
                <text
                  x="0"
                  y="0"
                  fontSize="34"
                  letterSpacing="-0.04em"
                  fill={c.embossFill}
                  stroke={c.embossShadow}
                  strokeWidth="0.85"
                >
                  10
                </text>
              </g>
            </g>
          )}

          {/* 【50円玉】穴の上の縦長「50」 */}
          {value === 50 && (
            <g fontFamily="sans-serif" fontWeight="900" textAnchor="middle">
              <g transform="translate(50, 34.5) scale(0.85, 1.22)">
                <text x="0.6" y="0.7" fontSize="21" letterSpacing="-0.02em" fill={c.embossShadow} opacity="0.65">
                  50
                </text>
                <text x="-0.6" y="-0.7" fontSize="21" letterSpacing="-0.02em" fill={c.embossHighlight} opacity="0.9">
                  50
                </text>
                <text
                  x="0"
                  y="0"
                  fontSize="21"
                  letterSpacing="-0.02em"
                  fill={c.embossFill}
                  stroke={c.embossShadow}
                  strokeWidth="0.75"
                >
                  50
                </text>
              </g>
            </g>
          )}

          {/* 【100円玉】中央の大きく縦長な「100」 */}
          {value === 100 && (
            <g fontFamily="sans-serif" fontWeight="900" textAnchor="middle">
              <g transform="translate(50, 61) scale(0.76, 1.32)">
                <text x="0.8" y="0.8" fontSize="32" letterSpacing="-0.04em" fill={c.embossShadow} opacity="0.65">
                  100
                </text>
                <text x="-0.8" y="-0.8" fontSize="32" letterSpacing="-0.04em" fill={c.embossHighlight} opacity="0.9">
                  100
                </text>
                <text
                  x="0"
                  y="0"
                  fontSize="32"
                  letterSpacing="-0.04em"
                  fill={c.embossFill}
                  stroke={c.embossShadow}
                  strokeWidth="0.85"
                >
                  100
                </text>
              </g>
            </g>
          )}

          {/* 【500円玉】重厚な縦長「500」＋潜像ストライプ */}
          {value === 500 && (
            <g fontFamily="sans-serif" fontWeight="900" textAnchor="middle">
              <g transform="translate(50, 61.5) scale(0.78, 1.28)">
                <text x="0.8" y="0.8" fontSize="31" letterSpacing="-0.03em" fill={c.embossShadow} opacity="0.7">
                  500
                </text>
                <text x="-0.8" y="-0.8" fontSize="31" letterSpacing="-0.03em" fill={c.embossHighlight} opacity="0.95">
                  500
                </text>
                <text
                  x="0"
                  y="0"
                  fontSize="31"
                  letterSpacing="-0.03em"
                  fill={c.embossFill}
                  stroke={c.embossShadow}
                  strokeWidth="0.9"
                >
                  500
                </text>
              </g>
              {/* 0の内部の潜像風微細ライン */}
              {[42, 46, 50, 54, 58].map((y) => (
                <line
                  key={y}
                  x1="46"
                  y1={y}
                  x2="66"
                  y2={y}
                  stroke={c.embossShadow}
                  strokeWidth="0.55"
                  opacity="0.35"
                />
              ))}
            </g>
          )}

          {/* ==================== 4. 年号（「令和八年」）の打刻 ==================== */}
          {value === 10 ? (
            /* 10円玉は水平に配置 */
            <g fontFamily="serif" fontWeight="700" textAnchor="middle" fontSize="7.8">
              <text x="50.4" y="68.4" fill={c.embossShadow} opacity="0.55">
                令和八年
              </text>
              <text x="50" y="68" fill={c.embossFill} stroke={c.embossShadow} strokeWidth="0.35">
                令和八年
              </text>
            </g>
          ) : (
            value !== 5 && (
              /* 1円・50円・100円・500円は下部の縁に沿ってカーブ配置 */
              <g fontFamily="serif" fontWeight="700" fontSize="8.2" letterSpacing="0.14em">
                <text fill={c.embossShadow} opacity="0.55" dy="0.4">
                  <textPath href={`#${uid}-year-arc`} startOffset="50%" textAnchor="middle">
                    令和八年
                  </textPath>
                </text>
                <text fill={c.embossFill} stroke={c.embossShadow} strokeWidth="0.35">
                  <textPath href={`#${uid}-year-arc`} startOffset="50%" textAnchor="middle">
                    令和八年
                  </textPath>
                </text>
              </g>
            )
          )}
        </g>

        {/* ==================== 5. 穴あき硬貨の穴の立体縁取り ==================== */}
        {isHole && (
          <g>
            <circle
              cx="50"
              cy="50"
              r={holeRadius + 0.6}
              fill="none"
              stroke={c.embossHighlight}
              strokeWidth="0.9"
              opacity="0.7"
            />
            <circle cx="50" cy="50" r={holeRadius} fill="none" stroke={c.rim} strokeWidth="1.5" />
          </g>
        )}
      </g>
    </svg>
  );
}