import { motion, AnimatePresence } from "framer-motion";
import { StickyNote, X } from "lucide-react";
import { HIGHLIGHT_COLORS } from "@/hooks/useHighlights";

interface HighlightColorPickerProps {
  show: boolean;
  position: { x: number; y: number };
  onSelectColor: (color: string) => void;
  onAddNote?: () => void;
  onClose: () => void;
}

const HighlightColorPicker = ({ show, position, onSelectColor, onAddNote, onClose }: HighlightColorPickerProps) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 5 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8 }}
          className="fixed z-[100] bg-card border border-border rounded-2xl shadow-elevated p-2.5"
          style={{
            left: Math.min(position.x, window.innerWidth - 220),
            top: Math.max(position.y - 60, 10),
          }}
        >
          <div className="flex items-center gap-1.5">
            {HIGHLIGHT_COLORS.map((color) => (
              <button
                key={color.name}
                onClick={() => onSelectColor(color.name)}
                title={color.label}
                className="w-8 h-8 rounded-full border-2 border-transparent hover:border-foreground/30 transition-all hover:scale-110 active:scale-95"
                style={{ backgroundColor: `hsl(${color.hsl})` }}
              />
            ))}
            {onAddNote && (
              <button
                onClick={onAddNote}
                title="Add Note"
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
              >
                <StickyNote className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors ml-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="mt-1.5 flex gap-1 flex-wrap">
            {HIGHLIGHT_COLORS.map((color) => (
              <span
                key={color.name}
                className="text-[9px] font-display font-bold text-muted-foreground"
                style={{ color: `hsl(${color.hsl})` }}
              >
                {color.label}
              </span>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default HighlightColorPicker;
