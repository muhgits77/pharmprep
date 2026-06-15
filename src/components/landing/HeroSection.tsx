import React from "react";
import { motion } from "framer-motion";
import { Calculator, ArrowRight, Sparkles, Shield, Clock, Zap } from "lucide-react";

interface HeroSectionProps {
  onStartQuiz: () => void;
  onStartFlashcards: () => void;
}

const MiniCalcDemo = React.memo(() => {
  const [step, setStep] = React.useState(0);
  const tablets = 60;
  const perDay = 2;
  const result = tablets / perDay;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="bg-card border border-border rounded-2xl shadow-elevated overflow-hidden max-w-sm mx-auto"
    >
      <div className="px-4 py-2.5 bg-primary/10 border-b border-border flex items-center gap-2">
        <Calculator className="w-4 h-4 text-primary" />
        <span className="font-display font-bold text-sm text-foreground">Days' Supply Calculator</span>
        <span className="ml-auto text-[10px] bg-mint/20 text-foreground px-2 py-0.5 rounded-full font-bold">
          LIVE DEMO
        </span>
      </div>
      <div className="p-4 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] font-display font-bold text-muted-foreground uppercase tracking-wide">
              Qty Dispensed
            </label>
            <div className="mt-1 bg-muted rounded-xl px-3 py-2 font-display font-bold text-foreground text-lg">
              {tablets}
            </div>
          </div>
          <div>
            <label className="text-[11px] font-display font-bold text-muted-foreground uppercase tracking-wide">
              Tablets / Day
            </label>
            <div className="mt-1 bg-muted rounded-xl px-3 py-2 font-display font-bold text-foreground text-lg">
              {perDay}
            </div>
          </div>
        </div>
        <motion.div
          initial={{ opacity: 0, scaleY: 0.8 }}
          animate={{ opacity: 1, scaleY: 1 }}
          transition={{ delay: 0.6 }}
          className="bg-primary/5 border border-primary/20 rounded-xl p-3"
        >
          <p className="text-[11px] font-display font-bold text-foreground uppercase tracking-wide mb-1">Result</p>
          <p className="font-display font-black text-2xl text-foreground">{result} days</p>
          <p className="text-xs text-muted-foreground mt-1 font-body">
            {tablets} tablets ÷ {perDay}/day = <span className="font-bold text-foreground">{result} days</span>
          </p>
        </motion.div>
        <div className="flex gap-2 text-[10px] text-muted-foreground font-body">
          <span className="flex items-center gap-1">
            <Shield className="w-3 h-3" /> Verified formula
          </span>
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> AI explain available
          </span>
        </div>
      </div>
    </motion.div>
  );
});

MiniCalcDemo.displayName = "MiniCalcDemo";

const HeroSection: React.FC<HeroSectionProps> = ({ onStartQuiz, onStartFlashcards }) => {
  const handleOpenCalc = () => {
    // Find and click the floating calc button
    const calcBtn = document.querySelector('[aria-label="Quick Pharmacy Calc"]') as HTMLButtonElement;
    if (calcBtn) calcBtn.click();
  };

  return (
    <section className="px-5 pt-8 pb-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        {/* Add your content here */}
      </motion.div>
      {/* Live mini-calculator demo */}
      <MiniCalcDemo />
      {/* Trust signals */}
    </section>
  );
};

HeroSection.displayName = "HeroSection";
export default HeroSection;
