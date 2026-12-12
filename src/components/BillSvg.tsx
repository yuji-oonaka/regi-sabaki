'use client';

import { useId } from 'react';

export type BillValue = 1000 | 5000 | 10000;

export default function BillSvg({
    value,
    width = '100%',
}: {
    value: BillValue;
    width?: number | string;
}) {
    const rawId = useId();
    const uid = `bill-${value}-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;

    const palette: Record<
        BillValue,
        {
            paperLight: string;
            paperMid: string;
            paperDark: string;
            inkMain: string;
            inkSub: string;
            border: string;
            holo1: string;
            holo2: string;
            label: string;
            watermarkLabel: string;
        }
    > = {
        1000: {
            // 千円札（青・浅葱色系）
            paperLight: '#eef6fa',
            paperMid: '#d5e6f0',
            paperDark: '#b3cedd',
            inkMain: '#163c54',
            inkSub: '#2c5c7a',
            border: '#497a99',
            holo1: '#a8e6ff',
            holo2: '#e2d4ff',
            label: '千円',
            watermarkLabel: '1000',
        },
        5000: {
            // 五千円札（藤紫・バイオレット系）
            paperLight: '#f6f0fa',
            paperMid: '#e3d5ed',
            paperDark: '#c6b1d6',
            inkMain: '#381d4d',
            inkSub: '#593675',
            border: '#795296',
            holo1: '#f0c4ff',
            holo2: '#bce8ff',
            label: '五千円',
            watermarkLabel: '5000',
        },
        10000: {
            // 一万円札（渋い茶褐色・アンバー系）
            paperLight: '#f8f2ea',
            paperMid: '#e6d7c3',
            paperDark: '#c9b396',
            inkMain: '#3d2612',
            inkSub: '#634224',
            border: '#855f3c',
            holo1: '#ffe29e',
            holo2: '#c8f5e6',
            label: '一万円',
            watermarkLabel: '10000',
        },
    };

    const c = palette[value];
    const formatted = value.toLocaleString();

    return (
        <svg
            width={width}
            viewBox="0 0 210 100"
            className="bill-face overflow-visible select-none"
            aria-label={`${formatted}円札`}
        >
            <defs>
                {/* 紙幣用紙の微妙な陰影グラデーション */}
                <linearGradient id={`${uid}-paper`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={c.paperLight} />
                    <stop offset="55%" stopColor={c.paperMid} />
                    <stop offset="100%" stopColor={c.paperDark} />
                </linearGradient>

                {/* ホログラム帯の虹色光沢 */}
                <linearGradient id={`${uid}-holo`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={c.holo1} stopOpacity="0.7" />
                    <stop offset="50%" stopColor="#ffffff" stopOpacity="0.85" />
                    <stop offset="100%" stopColor={c.holo2} stopOpacity="0.7" />
                </linearGradient>

                {/* 透かしエリアの柔らかいハイライト */}
                <radialGradient id={`${uid}-watermark`} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.75" />
                    <stop offset="75%" stopColor="#ffffff" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
            </defs>

            {/* ==================== 1. 紙幣ベース＆外枠 ==================== */}
            <rect
                x="1"
                y="1"
                width="208"
                height="98"
                rx="4"
                ry="4"
                fill={`url(#${uid}-paper)`}
                stroke={c.border}
                strokeWidth="1.6"
            />

            {/* 内側の装飾二重フレーム */}
            <rect
                x="5"
                y="5"
                width="200"
                height="90"
                rx="2"
                ry="2"
                fill="none"
                stroke={c.border}
                strokeWidth="0.9"
                opacity="0.7"
            />
            <rect
                x="7.5"
                y="7.5"
                width="195"
                height="85"
                fill="none"
                stroke={c.inkSub}
                strokeWidth="0.5"
                strokeDasharray="2 1.5"
                opacity="0.55"
            />

            {/* ==================== 2. ホログラム帯＆透かし窓 ==================== */}
            {/* 左側の縦ホログラムストライプ（新紙幣の特徴） */}
            <rect
                x="22"
                y="6"
                width="11"
                height="88"
                fill={`url(#${uid}-holo)`}
                opacity="0.65"
            />
            <line x1="22" y1="6" x2="22" y2="94" stroke={c.border} strokeWidth="0.4" opacity="0.5" />
            <line x1="33" y1="6" x2="33" y2="94" stroke={c.border} strokeWidth="0.4" opacity="0.5" />

            {/* 中央左寄りの透かし窓 */}
            <ellipse cx="82" cy="50" rx="22" ry="30" fill={`url(#${uid}-watermark)`} />
            <ellipse
                cx="82"
                cy="50"
                rx="18"
                ry="25"
                fill="none"
                stroke={c.border}
                strokeWidth="0.5"
                strokeDasharray="1.5 2"
                opacity="0.35"
            />

            {/* ==================== 3. 彩紋（ギロシェ）＆右側の肖像メダリオン ==================== */}
            {/* 右側の肖像フレーム（重厚な楕円メダリオン） */}
            <g transform="translate(154, 52)">
                <ellipse
                    cx="0"
                    cy="0"
                    rx="32"
                    ry="35"
                    fill={c.paperLight}
                    stroke={c.border}
                    strokeWidth="1.1"
                    opacity="0.85"
                />
                <ellipse
                    cx="0"
                    cy="0"
                    rx="28.5"
                    ry="31.5"
                    fill="none"
                    stroke={c.inkSub}
                    strokeWidth="0.7"
                    strokeDasharray="1.2 1.2"
                    opacity="0.65"
                />
                {/* 肖像シルエット（抽象化したクラシカルな胸像） */}
                <circle cx="0" cy="-8" r="9.5" fill={c.inkSub} opacity="0.28" />
                <path
                    d="M -18 22 C -18 8, -9 3, 0 3 C 9 3, 18 8, 18 22 Z"
                    fill={c.inkSub}
                    opacity="0.28"
                />
            </g>

            {/* ==================== 4. 額面数字・表記（硬貨が重なっても見やすい配置） ==================== */}
            {/* 左上の大きな額面数字（トレイで重ねたときに最優先で見える位置） */}
            <g fontFamily="sans-serif" fontWeight="900">
                <text
                    x="13"
                    y="25"
                    fontSize={value === 10000 ? '16.5' : '18'}
                    letterSpacing="-0.03em"
                    fill="#ffffff"
                    opacity="0.7"
                >
                    {formatted}
                </text>
                <text
                    x="12.3"
                    y="24.3"
                    fontSize={value === 10000 ? '16.5' : '18'}
                    letterSpacing="-0.03em"
                    fill={c.inkMain}
                >
                    {formatted}
                </text>
            </g>

            {/* 上部中央の「日本銀行券」風タイトル */}
            <text
                x="105"
                y="18"
                textAnchor="middle"
                fontFamily="serif"
                fontWeight="700"
                fontSize="7.2"
                letterSpacing="0.25em"
                fill={c.inkMain}
                opacity="0.85"
            >
                日本銀行券
            </text>

            {/* 左下の漢数字表記（「一万円」「五千円」「千円」） */}
            <text
                x="13"
                y="87"
                fontFamily="serif"
                fontWeight="900"
                fontSize="12"
                letterSpacing="0.06em"
                fill={c.inkMain}
            >
                {c.label}
            </text>

            {/* 右上の額面数字 */}
            <text
                x="197"
                y="22"
                textAnchor="end"
                fontFamily="sans-serif"
                fontWeight="800"
                fontSize="13.5"
                letterSpacing="-0.02em"
                fill={c.inkMain}
            >
                {formatted}
            </text>

            {/* 右下の大きな額面数字 */}
            <g fontFamily="sans-serif" fontWeight="900" textAnchor="end">
                <text
                    x="197.7"
                    y="88.7"
                    fontSize={value === 10000 ? '17.5' : '19'}
                    letterSpacing="-0.03em"
                    fill="#ffffff"
                    opacity="0.75"
                >
                    {formatted}
                </text>
                <text
                    x="197"
                    y="88"
                    fontSize={value === 10000 ? '17.5' : '19'}
                    letterSpacing="-0.03em"
                    fill={c.inkMain}
                >
                    {formatted}
                </text>
            </g>

            {/* 中央の朱印風ワンポイント */}
            <circle
                cx="111"
                cy="68"
                r="6.5"
                fill="none"
                stroke="#b83b2b"
                strokeWidth="1.1"
                opacity="0.65"
            />
            <circle
                cx="111"
                cy="68"
                r="4.5"
                fill="#b83b2b"
                opacity="0.18"
            />
        </svg>
    );
}