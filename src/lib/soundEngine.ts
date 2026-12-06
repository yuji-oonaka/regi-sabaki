type AudioEngine = {
  context: AudioContext;
  master: GainNode;
  bgmGain: GainNode;
  timer?: number;
  step: number;
};

let engine: AudioEngine | null = null;
let muted = false;

function getEngine(): AudioEngine | null {
  if (typeof window === 'undefined') return null;
  if (!engine) {
    const AudioCtx =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext!;
    const context = new AudioCtx();

    const master = context.createGain();
    master.gain.value = muted ? 0 : 0.75;
    master.connect(context.destination);

    const bgmGain = context.createGain();
    bgmGain.gain.value = 0.085; // 暗算を邪魔しない絶妙な裏鳴りバランス
    bgmGain.connect(master);

    engine = { context, master, bgmGain, step: 0 };
  }
  return engine;
}

export async function unlockAudio() {
  const audio = getEngine();
  if (audio?.context.state === 'suspended') {
    await audio.context.resume();
  }
}

export function setMuted(value: boolean) {
  muted = value;
  const audio = getEngine();
  if (audio) {
    audio.master.gain.cancelScheduledValues(audio.context.currentTime);
    audio.master.gain.setTargetAtTime(value ? 0 : 0.75, audio.context.currentTime, 0.025);
  }
}

export function isMuted() {
  return muted;
}

// 金属・ベル用の単発倍音生成（パンニング対応）
function metalPartial(
  frequency: number,
  duration: number,
  volume: number,
  delay = 0,
  pan = 0,
  type: OscillatorType = 'sine'
) {
  const audio = getEngine();
  if (!audio) return;
  const { context } = audio;
  const start = context.currentTime + delay;

  const osc = context.createOscillator();
  const gain = context.createGain();

  osc.type = type;
  // 衝突瞬間にごくわずかにピッチが下がる物理挙動
  osc.frequency.setValueAtTime(frequency * 1.015, start);
  osc.frequency.exponentialRampToValueAtTime(frequency, start + 0.015);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.003); // 鋭いアタック
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  if (typeof context.createStereoPanner === 'function') {
    const panner = context.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    osc.connect(gain);
    gain.connect(panner);
    panner.connect(audio.master);
  } else {
    osc.connect(gain);
    gain.connect(audio.master);
  }

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

// 打鍵のクリック感やドロワーの物理音を作る短いノイズバースト
function noiseClick(duration: number, filterFreq: number, volume: number, delay = 0) {
  const audio = getEngine();
  if (!audio) return;
  const { context } = audio;
  const start = context.currentTime + delay;

  const bufferSize = Math.max(1, Math.floor(context.sampleRate * duration));
  const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = context.createBufferSource();
  noise.buffer = buffer;

  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 1.8;

  const gain = context.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audio.master);

  noise.start(start);
  noise.stop(start + duration);
}

/**
 * 本物の硬貨がトレー上でバウンドする「チャラリンッ！」
 * 非整数倍音（円盤の固有振動数）＋複数回のバウンド減衰で金属感を再現
 */
export function playCoin() {
  const bounces = [
    { delay: 0, gain: 1.0, pan: -0.25 },
    { delay: 0.045, gain: 0.65, pan: 0.2 },
    { delay: 0.095, gain: 0.35, pan: -0.1 },
    { delay: 0.145, gain: 0.18, pan: 0.15 },
  ];

  // 硬貨特有の非整数倍音スペクトル（Hz）
  const partials = [
    { freq: 2480, amp: 0.09, dur: 0.24 },
    { freq: 3890, amp: 0.07, dur: 0.19 },
    { freq: 5240, amp: 0.05, dur: 0.14 },
    { freq: 6810, amp: 0.035, dur: 0.09 },
  ];

  bounces.forEach((b) => {
    const jitter = 0.97 + Math.random() * 0.06; // 毎回わずかに響きが変わる生演奏感
    partials.forEach((p) => {
      metalPartial(p.freq * jitter, p.dur, p.amp * b.gain, b.delay, b.pan);
    });
  });
}

/**
 * 業務用POSレジの「ピッ！」（物理クリック音＋乾いた電子ビープ）
 */
export function playKey() {
  noiseClick(0.018, 2800, 0.08);
  metalPartial(1980, 0.055, 0.075, 0, 0, 'triangle');
}

/**
 * 入力ミス・エラー時の低い警告ブザー「ブッ」
 */
export function playWrong() {
  metalPartial(145, 0.22, 0.11, 0, 0, 'sawtooth');
  metalPartial(138, 0.22, 0.09, 0.02, 0, 'square');
}

/**
 * 会計確定時のレジスター「チーン！」＋ドロワー動作＋小銭音
 */
export function playCorrect() {
  // 真鍮レジベルの澄んだ倍音
  metalPartial(2349, 0.65, 0.13, 0, 0.1);
  metalPartial(4720, 0.45, 0.07, 0, 0.1);
  metalPartial(7050, 0.25, 0.035, 0, 0.1);
  // ドロワーが軽く動く機械音ニュアンス
  noiseClick(0.07, 900, 0.07, 0.02);
  // 少し遅れてチャリン
  setTimeout(() => playCoin(), 55);
}

/**
 * シフトクリア時の達成ファンファーレ（今後の脳トレクリア演出用）
 */
export function playFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6
  notes.forEach((freq, idx) => {
    metalPartial(freq, 0.55, 0.11, idx * 0.08, (idx - 1.5) * 0.2, 'triangle');
    metalPartial(freq * 2, 0.35, 0.04, idx * 0.08, (idx - 1.5) * 0.2, 'sine');
  });
}

// 温かいローファイ・エレピ風コード進行（Fmaj7 -> Em7 -> Dm7 -> Cmaj7(9)）
const chords = [
  [174.61, 349.23, 440.0, 523.25, 659.25], // Fmaj7 (ベースF3付き)
  [164.81, 329.63, 392.0, 493.88, 587.33], // Em7
  [146.83, 293.66, 349.23, 440.0, 523.25], // Dm7
  [130.81, 293.66, 329.63, 392.0, 493.88], // Cmaj7(9)
];

export function startBgm() {
  const audio = getEngine();
  if (!audio || audio.timer) return;

  const tick = () => {
    if (!engine) return;
    const chord = chords[engine.step++ % chords.length];
    const when = engine.context.currentTime;

    chord.forEach((frequency, index) => {
      const osc = engine!.context.createOscillator();
      const filter = engine!.context.createBiquadFilter();
      const gain = engine!.context.createGain();

      // ベース音は丸いサイン波、上モノは温かい三角波をローパスで丸める
      osc.type = index === 0 ? 'sine' : 'triangle';
      // わずかなデチューンでコーラス的な空気感を出す
      const detuneCents = index === 0 ? 0 : (index % 2 === 0 ? 3 : -3);
      osc.frequency.setValueAtTime(frequency, when);
      osc.detune.setValueAtTime(detuneCents, when);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(index === 0 ? 450 : 950, when);

      // ベースは頭から、コードは0.06秒だけ遅らせて人間味のあるグルーヴに
      const noteStart = index === 0 ? when : when + 0.06;
      const peak = index === 0 ? 0.32 : 0.11;

      gain.gain.setValueAtTime(0.0001, noteStart);
      gain.gain.exponentialRampToValueAtTime(peak, noteStart + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 1.85);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(engine!.bgmGain);

      osc.start(noteStart);
      osc.stop(noteStart + 1.9);
    });
  };

  tick();
  audio.timer = window.setInterval(tick, 1950);
}

export function stopBgm() {
  if (engine?.timer) {
    window.clearInterval(engine.timer);
    engine.timer = undefined;
  }
}