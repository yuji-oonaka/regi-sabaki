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
            paperBase: string;
            paperCenter: string;
            tintMain: string;
            tintSub: string;
            inkMain: string;
            inkDark: string;
            frameStroke: string;
            holoA: string;
            holoB: string;
            kanji: string;
            portraitTone: string;
            portraitCoat: string;
        }
    > = {
        10000: {
            // 一万円札（渋沢栄一：重厚な茶褐色＋淡い若草・ベージュ）
            paperBase: '#f3eadb',
            paperCenter: '#faf5ec',
            tintMain: '#c49b76',
            tintSub: '#8fa389',
            inkMain: '#4d321c',
            inkDark: '#2e1c0e',
            frameStroke: '#7d583a',
            holoA: '#f7d89c',
            holoB: '#bce6d8',
            kanji: '壱万円',
            portraitTone: '#6b4d37',
            portraitCoat: '#2f241d',
        },
        5000: {
            // 五千円札（津田梅子：上品な藤紫＋淡い桜ピンク）
            paperBase: '#efe6f5',
            paperCenter: '#f8f3fc',
            tintMain: '#9c7ab8',
            tintSub: '#c99bb8',
            inkMain: '#3e2354',
            inkDark: '#241133',
            frameStroke: '#6d4c87',
            holoA: '#e7bdfc',
            holoB: '#b8e4ff',
            kanji: '五千円',
            portraitTone: '#5e4373',
            portraitCoat: '#4a355c',
        },
        1000: {
            // 千円札（北里柴三郎：爽やかな浅葱ブルー＋淡い黄緑）
            paperBase: '#e4f0f6',
            paperCenter: '#f3f9fc',
            tintMain: '#5a8eb0',
            tintSub: '#8fb59c',
            inkMain: '#193f59',
            inkDark: '#0e2638',
            frameStroke: '#3c6e8f',
            holoA: '#9be2ff',
            holoB: '#d9ccff',
            kanji: '千円',
            portraitTone: '#32526b',
            portraitCoat: '#1c2f3d',
        },
    };

    const c = palette[value];
    const formatted = String(value);

    // 11本の識別マーク（斜線バー）描画ヘルパー
    const renderTactileBars = (x: number, y: number, horizontal = false) => (
        <g transform={`translate(${x}, ${y})`} opacity="0.72">
            {Array.from({ length: 11 }, (_, i) =>
                horizontal ? (
                    <line
                        key={i}
                        x1={i * 3.1}
                        y1={0}
                        x2={i * 3.1 + 1.8}
                        y2={7}
                        stroke={c.inkDark}
                        strokeWidth="1.05"
                    />
                ) : (
                    <line
                        key={i}
                        x1={0}
                        y1={i * 2.5}
                        x2={8}
                        y2={i * 2.5 + 1.4}
                        stroke={c.inkDark}
                        strokeWidth="1.05"
                    />
                )
            )}
        </g>
    );

    return (
        <svg
            width={width}
            viewBox="0 0 210 100"
            className="bill-face overflow-visible select-none"
            aria-label={`${value.toLocaleString()}円札`}
        >
            <defs>
                {/* 和紙ベースグラデーション */}
                <radialGradient id={`${uid}-paper`} cx="48%" cy="50%" r="65%">
                    <stop offset="0%" stopColor={c.paperCenter} />
                    <stop offset="70%" stopColor={c.paperBase} />
                    <stop offset="100%" stopColor={c.tintMain} stopOpacity="0.45" />
                </radialGradient>

                {/* 左端ホログラムストライプの虹色反射 */}
                <linearGradient id={`${uid}-holo`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={c.holoA} stopOpacity="0.85" />
                    <stop offset="35%" stopColor="#ffffff" stopOpacity="0.9" />
                    <stop offset="68%" stopColor={c.holoB} stopOpacity="0.85" />
                    <stop offset="100%" stopColor={c.holoA} stopOpacity="0.8" />
                </linearGradient>

                {/* 透かし窓の繊細な明るさ */}
                <radialGradient id={`${uid}-wm`} cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
                    <stop offset="72%" stopColor="#ffffff" stopOpacity="0.55" />
                    <stop offset="100%" stopColor={c.paperBase} stopOpacity="0.1" />
                </radialGradient>

                {/* 肖像メダリオンのクリップ */}
                <clipPath id={`${uid}-portrait-clip`}>
                    <ellipse cx="163" cy="50" rx="28" ry="37" />
                </clipPath>
            </defs>

            {/* ==================== 1. 用紙ベース（白い余白＋内枠） ==================== */}
            <rect
                x="0.5"
                y="0.5"
                width="209"
                height="99"
                rx="2.5"
                fill="#fcfaf5"
                stroke="#b8b0a2"
                strokeWidth="0.9"
            />
            {/* 内側の印刷面 */}
            <rect
                x="4.5"
                y="4.5"
                width="201"
                height="91"
                rx="1.5"
                fill={`url(#${uid}-paper)`}
                stroke={c.frameStroke}
                strokeWidth="1.1"
            />

            {/* ==================== 2. 彩紋（ギロシェ）背景パターン ==================== */}
            <g fill="none" stroke={c.tintMain} opacity="0.28">
                <ellipse cx="105" cy="50" rx="74" ry="39" strokeWidth="0.8" strokeDasharray="3 1.5" />
                <ellipse cx="105" cy="50" rx="66" ry="34" strokeWidth="0.6" strokeDasharray="1.5 1.5" />
                <ellipse cx="68" cy="50" rx="44" ry="32" strokeWidth="0.7" />
                <ellipse cx="152" cy="50" rx="44" ry="36" strokeWidth="0.7" />
            </g>

            {/* 左右の装飾唐草フレーム */}
            <rect
                x="4.5"
                y="4.5"
                width="13"
                height="91"
                fill={c.tintMain}
                opacity="0.22"
            />
            <rect
                x="192.5"
                y="4.5"
                width="13"
                height="91"
                fill={c.tintMain}
                opacity="0.22"
            />
            <rect
                x="6.5"
                y="6.5"
                width="197"
                height="87"
                fill="none"
                stroke={c.frameStroke}
                strokeWidth="0.55"
                strokeDasharray="2 1"
                opacity="0.65"
            />

            {/* ==================== 3. ホログラムストライプ（1万円・千円は左端、5千円は左中寄り） ==================== */}
            {value !== 5000 ? (
                <g>
                    <rect x="19" y="5" width="10.5" height="90" fill={`url(#${uid}-holo)`} opacity="0.78" />
                    <line x1="19" y1="5" x2="19" y2="95" stroke={c.frameStroke} strokeWidth="0.45" opacity="0.6" />
                    <line x1="29.5" y1="5" x2="29.5" y2="95" stroke={c.frameStroke} strokeWidth="0.45" opacity="0.6" />
                    {/* ホログラム内の小さな煌めき模様 */}
                    <circle cx="24.2" cy="24" r="3" fill="none" stroke="#ffffff" strokeWidth="0.6" opacity="0.85" />
                    <circle cx="24.2" cy="50" r="3.5" fill="none" stroke="#ffffff" strokeWidth="0.6" opacity="0.85" />
                    <circle cx="24.2" cy="76" r="3" fill="none" stroke="#ffffff" strokeWidth="0.6" opacity="0.85" />
                </g>
            ) : (
                <g>
                    <rect x="65" y="5" width="9" height="90" fill={`url(#${uid}-holo)`} opacity="0.68" />
                    <line x1="65" y1="5" x2="65" y2="95" stroke={c.frameStroke} strokeWidth="0.4" opacity="0.55" />
                    <line x1="74" y1="5" x2="74" y2="95" stroke={c.frameStroke} strokeWidth="0.4" opacity="0.55" />
                </g>
            )}

            {/* ==================== 4. 透かし窓（5千円は左側丸窓、1万・千円は中央楕円窓） ==================== */}
            {value === 5000 ? (
                <g>
                    <circle
                        cx="40"
                        cy="55"
                        r="23"
                        fill={`url(#${uid}-wm)`}
                        stroke={c.frameStroke}
                        strokeWidth="0.8"
                        opacity="0.9"
                    />
                    <circle
                        cx="40"
                        cy="55"
                        r="19.5"
                        fill="none"
                        stroke={c.tintMain}
                        strokeWidth="0.5"
                        strokeDasharray="1.5 1.5"
                        opacity="0.55"
                    />
                </g>
            ) : (
                <g>
                    <ellipse
                        cx="109"
                        cy="49"
                        rx="19.5"
                        ry="27.5"
                        fill={`url(#${uid}-wm)`}
                        stroke={c.frameStroke}
                        strokeWidth="0.75"
                        opacity="0.88"
                    />
                    <ellipse
                        cx="109"
                        cy="49"
                        rx="16.5"
                        ry="23.5"
                        fill="none"
                        stroke={c.tintMain}
                        strokeWidth="0.5"
                        strokeDasharray="1.5 1.5"
                        opacity="0.5"
                    />
                </g>
            )}

            {/* ==================== 5. 右側・肖像メダリオン（リアルな陰影ポートレート） ==================== */}
            <g>
                <ellipse
                    cx="163"
                    cy="50"
                    rx="28.5"
                    ry="37.5"
                    fill={c.paperCenter}
                    stroke={c.frameStroke}
                    strokeWidth="1.05"
                />
                <ellipse
                    cx="163"
                    cy="50"
                    rx="26.2"
                    ry="34.8"
                    fill="none"
                    stroke={c.tintMain}
                    strokeWidth="0.6"
                    strokeDasharray="1.2 1.2"
                    opacity="0.7"
                />
                <g clipPath={`url(#${uid}-portrait-clip)`}>
                    {/* 背景グラデーション */}
                    <circle cx="163" cy="46" r="26" fill={c.tintMain} opacity="0.16" />
                    {/* スーツ・着物（肩〜胸元） */}
                    <path
                        d="M 134 88 C 136 69, 148 63, 163 63 C 178 63, 190 69, 192 88 Z"
                        fill={c.portraitCoat}
                        opacity="0.82"
                    />
                    {/* 白い襟・シャツのVゾーン */}
                    <path
                        d="M 155 63 L 163 77 L 171 63 Z"
                        fill="#fcfaf5"
                        opacity="0.9"
                    />
                    {/* 首 */}
                    <rect x="157" y="53" width="12" height="12" rx="3" fill={c.portraitTone} opacity="0.75" />
                    {/* 頭部輪郭 */}
                    <ellipse cx="163" cy="41" rx="12.5" ry="15.5" fill={c.portraitTone} opacity="0.78" />
                    {/* 髪型（金種ごとのシルエット差） */}
                    {value === 5000 ? (
                        // 津田梅子風のアップヘア
                        <path
                            d="M 150 40 C 149 24, 156 20, 163 20 C 170 20, 177 24, 176 40 C 173 30, 168 28, 163 28 C 158 28, 153 30, 150 40 Z"
                            fill={c.portraitCoat}
                            opacity="0.88"
                        />
                    ) : (
                        // 短髪・七三分けシルエット
                        <path
                            d="M 150.5 39 C 150 26, 156 23, 163 23 C 170 23, 176 26, 175.5 39 C 173 31, 168 29, 163 29 C 158 29, 153 31, 150.5 39 Z"
                            fill={c.portraitCoat}
                            opacity="0.85"
                        />
                    )}
                    {/* 顔の陰影・目鼻立ちライン */}
                    <line x1="156" y1="39" x2="160.5" y2="39" stroke={c.inkDark} strokeWidth="1" opacity="0.65" />
                    <line x1="165.5" y1="39" x2="170" y2="39" stroke={c.inkDark} strokeWidth="1" opacity="0.65" />
                    <line x1="163" y1="40" x2="162.5" y2="46" stroke={c.inkDark} strokeWidth="0.8" opacity="0.55" />
                    {value === 1000 && (
                        // 千円札（北里柴三郎）の口ひげアクセント
                        <path
                            d="M 158 49 Q 163 47.5 168 49"
                            fill="none"
                            stroke={c.inkDark}
                            strokeWidth="1.4"
                            opacity="0.7"
                        />
                    )}
                    <line x1="159.5" y1="51.5" x2="166.5" y2="51.5" stroke={c.inkDark} strokeWidth="0.9" opacity="0.6" />
                </g>
            </g>

            {/* ==================== 6. 視覚障害者用識別マーク（11本斜線） ==================== */}
            {value === 10000 && (
                <>
                    {renderTactileBars(7, 36, false)}
                    {renderTactileBars(195, 36, false)}
                </>
            )}
            {value === 5000 && (
                <>
                    {renderTactileBars(105, 8, true)}
                    {renderTactileBars(78, 85, true)}
                </>
            )}
            {value === 1000 && (
                <>
                    {renderTactileBars(7, 62, false)}
                    {renderTactileBars(195, 11, false)}
                </>
            )}

            {/* ==================== 7. 漢数字・記番号・日本銀行券・総裁之印 ==================== */}
            {/* 左上 漢数字（「壱万円」「五千円」「千円」） */}
            <text
                x={value === 5000 ? 18 : 34}
                y="18"
                fontFamily="serif"
                fontWeight="900"
                fontSize="11.5"
                letterSpacing="0.08em"
                fill={c.inkDark}
            >
                {c.kanji}
            </text>

            {/* 左上 記番号（AA900198AA） */}
            <text
                x={value === 5000 ? 22 : 35}
                y="25.5"
                fontFamily="monospace"
                fontWeight="700"
                fontSize="5.4"
                letterSpacing="0.06em"
                fill={c.inkMain}
                opacity="0.85"
            >
                AA900198AA
            </text>

            {/* 上部「日本銀行券」リボン */}
            <g transform={value === 5000 ? 'translate(81, 18)' : 'translate(76, 8)'}>
                <rect
                    x="0"
                    y="0"
                    width="54"
                    height="9.5"
                    rx="1.5"
                    fill={c.tintMain}
                    opacity="0.25"
                    stroke={c.frameStroke}
                    strokeWidth="0.45"
                />
                <text
                    x="27"
                    y="7.1"
                    textAnchor="middle"
                    fontFamily="serif"
                    fontWeight="800"
                    fontSize="6.4"
                    letterSpacing="0.22em"
                    fill={c.inkDark}
                >
                    日本銀行券
                </text>
            </g>

            {/* ==================== 8. 中央の大型額面数字（ユニバーサルデザイン書体） ==================== */}
            <g
                transform={value === 5000 ? 'translate(103, 55)' : 'translate(61, 52)'}
                textAnchor="middle"
            >
                {/* 白い縁取り（袋文字効果） */}
                <text
                    x="0"
                    y="0"
                    fontFamily="sans-serif"
                    fontWeight="900"
                    fontSize={value === 10000 ? '21.5' : '23.5'}
                    letterSpacing="-0.04em"
                    stroke="#ffffff"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                    fill="none"
                    opacity="0.85"
                >
                    {formatted}
                </text>
                {/* 本体数字 */}
                <text
                    x="0"
                    y="0"
                    fontFamily="sans-serif"
                    fontWeight="900"
                    fontSize={value === 10000 ? '21.5' : '23.5'}
                    letterSpacing="-0.04em"
                    fill={c.inkMain}
                >
                    {formatted}
                </text>
                {/* 数字直下の「日本銀行 / BANK OF JAPAN」 */}
                <text
                    x="0"
                    y="7"
                    fontFamily="serif"
                    fontWeight="800"
                    fontSize="4.6"
                    letterSpacing="0.16em"
                    fill={c.inkDark}
                >
                    日本銀行
                </text>
                <text
                    x="0"
                    y="11.5"
                    fontFamily="sans-serif"
                    fontWeight="800"
                    fontSize="3.7"
                    letterSpacing="0.06em"
                    fill={c.inkMain}
                >
                    BANK OF JAPAN
                </text>
            </g>

            {/* 朱印（総裁之印） */}
            <g transform={value === 5000 ? 'translate(120, 74)' : 'translate(83, 73)'}>
                <circle
                    cx="0"
                    cy="0"
                    r="7.8"
                    fill="#c4382b"
                    fillOpacity="0.12"
                    stroke="#b83225"
                    strokeWidth="1.05"
                    opacity="0.82"
                />
                <text
                    x="0"
                    y="-1.2"
                    textAnchor="middle"
                    fontFamily="serif"
                    fontWeight="900"
                    fontSize="4.2"
                    fill="#b83225"
                    opacity="0.85"
                >
                    総裁
                </text>
                <text
                    x="0"
                    y="3.8"
                    textAnchor="middle"
                    fontFamily="serif"
                    fontWeight="900"
                    fontSize="4.2"
                    fill="#b83225"
                    opacity="0.85"
                >
                    之印
                </text>
            </g>

            {/* ==================== 9. 右下の記番号＆額面数字 ==================== */}
            <text
                x="167"
                y="91"
                textAnchor="end"
                fontFamily="monospace"
                fontWeight="700"
                fontSize="5.2"
                letterSpacing="0.05em"
                fill={c.inkDark}
                opacity="0.85"
            >
                AA900198AA
            </text>

            {/* 右下の大きな額面バッジ */}
            <g transform="translate(198, 91.5)" textAnchor="end">
                <text
                    x="0"
                    y="0"
                    fontFamily="sans-serif"
                    fontWeight="900"
                    fontSize={value === 10000 ? '12.5' : '13.5'}
                    letterSpacing="-0.03em"
                    stroke="#ffffff"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    fill="none"
                    opacity="0.9"
                >
                    {formatted}
                </text>
                <text
                    x="0"
                    y="0"
                    fontFamily="sans-serif"
                    fontWeight="900"
                    fontSize={value === 10000 ? '12.5' : '13.5'}
                    letterSpacing="-0.03em"
                    fill={c.inkMain}
                >
                    {formatted}
                </text>
            </g>
        </svg>
    );
}