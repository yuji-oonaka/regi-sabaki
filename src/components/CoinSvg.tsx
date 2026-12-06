import type { CoinValue } from "@/lib/gameLogic";

const palettes: Record<
  CoinValue,
  { outer: string; mid: string; inner: string; text: string }
> = {
  1: { outer: "#aeb8b8", mid: "#f1f4f0", inner: "#c7cecb", text: "#56605e" },
  5: { outer: "#87601c", mid: "#f1cf69", inner: "#b78732", text: "#684a17" },
  10: { outer: "#74351d", mid: "#db7650", inner: "#a84d2e", text: "#71361e" },
  50: { outer: "#87918f", mid: "#edf1eb", inner: "#b9c2bd", text: "#58615e" },
  100: { outer: "#8d9793", mid: "#f7f8ef", inner: "#cbd2cd", text: "#69716e" },
  500: { outer: "#bf8c30", mid: "#f6d373", inner: "#e7e8da", text: "#68501e" },
};

// 中心(50,50)から絶対にズレない一筆書きドーナツパス生成
function donutPath(outerR: number, innerR: number) {
  return [
    `M 50 ${50 - outerR} A ${outerR} ${outerR} 0 1 0 50 ${50 + outerR} A ${outerR} ${outerR} 0 1 0 50 ${50 - outerR} Z`,
    innerR > 0
      ? `M 50 ${50 - innerR} A ${innerR} ${innerR} 0 1 1 50 ${50 + innerR} A ${innerR} ${innerR} 0 1 1 50 ${50 - innerR} Z`
      : "",
  ].join(" ");
}

export default function CoinSvg({
  value,
  className = "",
}: {
  value: CoinValue;
  className?: string;
}) {
  const p = palettes[value];
  const holeR = value === 5 ? 12.5 : value === 50 ? 10.5 : 0;
  const clip = `coin-${value}-clip`;

  return (
    <svg
      viewBox="0 0 100 100"
      aria-label={`${value}円硬貨`}
      className={`coin-face ${className}`}
    >
      <defs>
        <linearGradient id={`metal-${value}`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={p.mid} />
          <stop offset=".43" stopColor={p.inner} />
          <stop offset=".68" stopColor={p.mid} />
          <stop offset="1" stopColor={p.outer} />
        </linearGradient>
        <radialGradient id={`shine-${value}`} cx="30%" cy="22%">
          <stop stopColor="#fff" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={clip}>
          <path d={donutPath(46, holeR)} fillRule="evenodd" />
        </clipPath>
      </defs>

      {/* 外周フチ（穴あき対応） */}
      <path d={donutPath(47, holeR)} fillRule="evenodd" fill={p.outer} />

      {/* メタル本体（穴あき対応） */}
      <path
        d={donutPath(44, holeR)}
        fillRule="evenodd"
        fill={`url(#metal-${value})`}
        stroke="#ffffff88"
        strokeWidth="1.2"
      />

      {/* 模様（穴の内側には描かないようclipPathで完全カット） */}
      <g
        clipPath={`url(#${clip})`}
        fill="none"
        stroke={p.text}
        strokeOpacity=".55"
      >
        {value === 10 &&
          Array.from({ length: 72 }, (_, i) => (
            <line
              key={i}
              x1="50"
              y1="2"
              x2="50"
              y2="5"
              strokeWidth="1.3"
              transform={`rotate(${i * 5} 50 50)`}
            />
          ))}
        {value === 50 &&
          Array.from({ length: 64 }, (_, i) => (
            <line
              key={i}
              x1="50"
              y1="3"
              x2="50"
              y2="7"
              strokeWidth="1.5"
              transform={`rotate(${i * 5.625} 50 50)`}
            />
          ))}
        {value === 5 &&
          Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d="M50 8 Q43 18 50 28 Q57 18 50 8"
              strokeWidth="1"
              transform={`rotate(${i * 30} 50 50)`}
            />
          ))}
        {value === 100 &&
          Array.from({ length: 8 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 45} 50 50)`}>
              <path
                d="M50 6 C42 13 42 19 50 24 C58 19 58 13 50 6Z"
                fill={p.mid}
                strokeWidth=".8"
              />
              <path d="M50 11v10m-4-6 4 4 4-4" strokeWidth=".7" />
            </g>
          ))}
      </g>

      {/* 内側装飾リング */}
      <circle
        cx="50"
        cy="50"
        r="37"
        fill="none"
        stroke="#ffffff9a"
        strokeWidth="1.1"
      />

      {/* 穴あき硬貨（5円・50円）の穴フチ陰影と、穴を避けた数字配置 */}
      {holeR > 0 ? (
        <>
          <circle
            cx="50"
            cy="50"
            r={holeR}
            fill="none"
            stroke={p.outer}
            strokeWidth="1.6"
          />
          <text
            x="50"
            y="29"
            textAnchor="middle"
            fill={p.text}
            fontSize="14"
            fontWeight="900"
            stroke="#fff9"
            strokeWidth=".7"
            paintOrder="stroke"
          >
            {value === 5 ? "五円" : "50"}
          </text>
          <text
            x="50"
            y="81"
            textAnchor="middle"
            fill={p.text}
            fontSize="14"
            fontWeight="900"
            stroke="#fff9"
            strokeWidth=".7"
            paintOrder="stroke"
          >
            {value === 5 ? "5" : "円"}
          </text>
        </>
      ) : value === 500 ? (
        <>
          <circle
            cx="50"
            cy="50"
            r="31"
            fill="url(#metal-500)"
            stroke="#fff9"
            strokeWidth="1.4"
          />
          <text
            x="50"
            y="57"
            textAnchor="middle"
            fill={p.text}
            fontSize="22"
            fontWeight="900"
            stroke="#fff8"
            strokeWidth=".8"
            paintOrder="stroke"
          >
            500
          </text>
        </>
      ) : (
        <text
          x="50"
          y="58"
          textAnchor="middle"
          fill={p.text}
          fontSize={value === 1 ? 30 : value === 100 ? 23 : 27}
          fontWeight="800"
          stroke="#fff8"
          strokeWidth=".8"
          paintOrder="stroke"
        >
          {value}
        </text>
      )}

      {/* 光沢（穴あき対応） */}
      <path
        d={donutPath(43, holeR)}
        fillRule="evenodd"
        fill={`url(#shine-${value})`}
        pointerEvents="none"
      />
    </svg>
  );
}
