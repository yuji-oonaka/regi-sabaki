"use client";

type KeypadProps = {
  value: string;
  onKey: (key: string) => void;
  label?: string; // モードに応じて「お預かり金額」「お釣り金額」などを切り替え可能
};

export default function Keypad({
  value,
  onKey,
  label = "お預かり金額",
}: KeypadProps) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "確定"];

  return (
    <section className="glass rounded-[24px] p-3">
      {/* 金額ディスプレイ領域 */}
      <div className="mb-2 flex h-12 items-center justify-between rounded-xl border border-white/10 bg-[#07110e] px-4">
        <span className="text-[10px] font-bold tracking-widest text-[#71877d]">
          {label}
        </span>
        <div className="flex items-baseline gap-1">
          <span className="max-w-[190px] overflow-hidden text-ellipsis text-right text-[26px] font-black tracking-wider text-[#f5d88c]">
            {value || "—"}
          </span>
          <span className="text-xs font-bold text-[#b7c2ad]">円</span>
        </div>
      </div>

      {/* テンキーボタン領域 */}
      <div className="grid grid-cols-3 gap-2">
        {keys.map((key) => {
          const isConfirm = key === "確定";
          const isClear = key === "C";

          return (
            <button
              key={key}
              onClick={() => onKey(key)}
              className={`h-[clamp(40px,7.1vh,54px)] rounded-xl text-lg font-black text-white ${
                isConfirm ? "key-main text-[15px]" : "key"
              } ${isClear ? "text-rose-200" : ""}`}
              aria-label={
                isConfirm ? "金額を確定" : isClear ? "入力をクリア" : key
              }
            >
              {isConfirm ? "決定 ↵" : isClear ? "消す" : key}
            </button>
          );
        })}
      </div>
    </section>
  );
}
