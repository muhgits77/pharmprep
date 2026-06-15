import type { PillEntry } from "@/data/pillDatabase";

interface PillVisualProps {
  pill: PillEntry;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: { w: "w-10", h: "h-6", text: "text-[6px]" },
  md: { w: "w-14", h: "h-8", text: "text-[7px]" },
  lg: { w: "w-20", h: "h-12", text: "text-[9px]" },
};

const PillVisual = ({ pill, size = "md", className = "" }: PillVisualProps) => {
  const s = sizeMap[size];

  if (pill.form === "capsule") {
    const c1 = pill.pillColor;
    const c2 = pill.pillColor2 || pill.pillColor;
    return (
      <div className={`${s.w} ${s.h} flex rounded-full overflow-hidden shadow-sm border border-border/50 ${className}`} title={pill.imprint}>
        <div className="flex-1 flex items-center justify-center" style={{ backgroundColor: c1 }}>
          <span className={`${s.text} font-bold text-white mix-blend-difference leading-none`}>
            {pill.imprint.split(" ")[0]?.slice(0, 4)}
          </span>
        </div>
        <div className="flex-1" style={{ backgroundColor: c2 }} />
      </div>
    );
  }

  // tablet / caplet
  const borderRadius = pill.form === "caplet" ? "rounded-full" : pill.shape.includes("Oval") || pill.shape.includes("Almond") ? "rounded-full" : "rounded-lg";

  return (
    <div
      className={`${s.w} ${s.h} flex items-center justify-center shadow-sm border border-border/50 ${borderRadius} ${className}`}
      style={{ backgroundColor: pill.pillColor }}
      title={pill.imprint}
    >
      <span className={`${s.text} font-bold leading-none`} style={{ color: isLight(pill.pillColor) ? "#555" : "#fff" }}>
        {pill.imprint.split(" ").pop()?.slice(0, 5)}
      </span>
    </div>
  );
};

function isLight(hex: string): boolean {
  const c = hex.replace("#", "");
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

export default PillVisual;
