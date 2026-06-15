import { useState } from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Calculator } from "lucide-react";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import CalculatorModal from "@/components/CalculatorModal";

const FloatingCalcButton = () => {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  if (location.pathname === "/auth") return null;

  return (
    <>
      {!open && (
        <Tooltip>
          <TooltipTrigger asChild>
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 20, delay: 0.5 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setOpen(true)}
              className="fixed z-40 gradient-cool text-accent-foreground rounded-2xl shadow-elevated flex items-center justify-center w-12 h-12 md:w-11 md:h-11"
              style={{
                bottom: "calc(1.25rem + env(safe-area-inset-bottom, 0px))",
                right: "1.25rem",
              }}
              aria-label="Quick Pharmacy Calc"
            >
              <Calculator className="w-5 h-5" />
            </motion.button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p className="font-display font-bold text-xs">Quick Pharmacy Calc 🧮</p>
          </TooltipContent>
        </Tooltip>
      )}
      <CalculatorModal open={open} onClose={() => setOpen(false)} />
    </>
  );
};

export default FloatingCalcButton;
