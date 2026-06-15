import React from "react";
import { motion } from "framer-motion";
import { Calculator, ArrowRight } from "lucide-react";

export default function CalcTeaser() {
  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-gray-950 via-gray-900 to-black">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="bg-gray-900/60 backdrop-blur-xl border border-gray-800/50 rounded-3xl shadow-2xl shadow-black/40 overflow-hidden"
        >
          <div className="px-6 py-12 md:px-12 md:py-16 lg:py-20 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-600/20 border border-indigo-500/30 mb-6">
              <Calculator className="w-8" />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
