import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Clock, MousePointerClick, RotateCcw, Trophy, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useBadgeAwarder } from "@/hooks/useBadgeAwarder";
import { supabase } from "@/integrations/supabase/client";
import { allFlashcards } from "@/data/studyData";
import confetti from "canvas-confetti";

// ─── Match pair generation ────────────────────────────────
interface MatchPair { front: string; back: string }

const drugPairs: MatchPair[] = [
  { front: "Lipitor", back: "Atorvastatin" },
  { front: "Crestor", back: "Rosuvastatin" },
  { front: "Norvasc", back: "Amlodipine" },
  { front: "Zestril", back: "Lisinopril" },
  { front: "Plavix", back: "Clopidogrel" },
  { front: "Toprol-XL", back: "Metoprolol" },
  { front: "Diovan", back: "Valsartan" },
  { front: "Cozaar", back: "Losartan" },
  { front: "Lasix", back: "Furosemide" },
  { front: "Eliquis", back: "Apixaban" },
  { front: "Coumadin", back: "Warfarin" },
  { front: "Glucophage", back: "Metformin" },
  { front: "Synthroid", back: "Levothyroxine" },
  { front: "Ozempic", back: "Semaglutide" },
  { front: "Jardiance", back: "Empagliflozin" },
  { front: "Lantus", back: "Insulin Glargine" },
  { front: "Zoloft", back: "Sertraline" },
  { front: "Lexapro", back: "Escitalopram" },
  { front: "Prozac", back: "Fluoxetine" },
  { front: "Cymbalta", back: "Duloxetine" },
  { front: "Prilosec", back: "Omeprazole" },
  { front: "Nexium", back: "Esomeprazole" },
  { front: "Ventolin", back: "Albuterol" },
  { front: "Xanax", back: "Alprazolam" },
  { front: "Ambien", back: "Zolpidem" },
  { front: "Adderall", back: "Amphetamine salts" },
  { front: "Amoxil", back: "Amoxicillin" },
  { front: "Zithromax", back: "Azithromycin" },
  { front: "Cipro", back: "Ciprofloxacin" },
  { front: "Flagyl", back: "Metronidazole" },
  { front: "Diflucan", back: "Fluconazole" },
  { front: "Keflex", back: "Cephalexin" },
  { front: "EpiPen", back: "Epinephrine" },
  { front: "Fosamax", back: "Alendronate" },
  { front: "Humira", back: "Adalimumab" },
  { front: "Singulair", back: "Montelukast" },
  { front: "Celebrex", back: "Celecoxib" },
  { front: "Neurontin", back: "Gabapentin" },
  { front: "Lyrica", back: "Pregabalin" },
  { front: "Wellbutrin", back: "Bupropion" },
];

const classPairs: MatchPair[] = [
  { front: "Atorvastatin", back: "Statin" },
  { front: "Lisinopril", back: "ACE Inhibitor" },
  { front: "Losartan", back: "ARB" },
  { front: "Metoprolol", back: "Beta-Blocker" },
  { front: "Amlodipine", back: "CCB" },
  { front: "Furosemide", back: "Loop Diuretic" },
  { front: "Omeprazole", back: "PPI" },
  { front: "Sertraline", back: "SSRI" },
  { front: "Duloxetine", back: "SNRI" },
  { front: "Gabapentin", back: "Anticonvulsant" },
  { front: "Alprazolam", back: "Benzodiazepine" },
  { front: "Amoxicillin", back: "Penicillin" },
  { front: "Azithromycin", back: "Macrolide" },
  { front: "Ciprofloxacin", back: "Fluoroquinolone" },
  { front: "Semaglutide", back: "GLP-1 RA" },
  { front: "Empagliflozin", back: "SGLT2 Inhibitor" },
  { front: "Metformin", back: "Biguanide" },
  { front: "Warfarin", back: "Anticoagulant" },
  { front: "Albuterol", back: "SABA" },
  { front: "Montelukast", back: "LTRA" },
];

const lawPairs: MatchPair[] = [
  { front: "HIPAA", back: "Protects patient PHI" },
  { front: "OBRA-90", back: "Requires counseling" },
  { front: "Durham-Humphrey", back: "Rx vs OTC classes" },
  { front: "DEA Form 222", back: "C-II ordering" },
  { front: "USP <797>", back: "Sterile compounding" },
  { front: "USP <800>", back: "Hazardous drugs" },
  { front: "DSCSA", back: "Drug supply tracing" },
  { front: "iPLEDGE", back: "Isotretinoin REMS" },
  { front: "Orange Book", back: "Drug equivalence" },
  { front: "MedWatch", back: "Adverse event reporting" },
  { front: "Kefauver-Harris", back: "Drug efficacy proof" },
  { front: "PPPA 1970", back: "Child-resistant caps" },
  { front: "Tall Man Letters", back: "LASA drug safety" },
  { front: "NDC Number", back: "Drug identification" },
  { front: "Class I Recall", back: "Serious/fatal risk" },
];

type Difficulty = "easy" | "medium" | "hard";

const difficultyConfig: Record<Difficulty, { label: string; pairs: number; pool: MatchPair[]; color: string; desc: string }> = {
  easy:   { label: "Easy",   pairs: 8,  pool: drugPairs,  color: "bg-mint",     desc: "Brand → Generic" },
  medium: { label: "Medium", pairs: 8,  pool: classPairs,  color: "bg-sky",      desc: "Drug → Class" },
  hard:   { label: "Hard",   pairs: 8,  pool: lawPairs,    color: "bg-coral",    desc: "Law → Description" },
};

// ─── Tile type ────────────────────────────────────────────
interface Tile {
  id: number;
  text: string;
  pairId: number;
  matched: boolean;
  flipped: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const MemoryMatchPage = () => {
  const { user } = useAuth();
  const { awardBadge } = useBadgeAwarder();

  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchedCount, setMatchedCount] = useState(0);
  const [timer, setTimer] = useState(0);
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [bestScore, setBestScore] = useState<number | null>(null);

  const totalPairs = difficultyConfig[difficulty].pairs;

  // Generate board
  const startGame = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    const config = difficultyConfig[diff];
    const chosen = shuffle(config.pool).slice(0, config.pairs);
    const tileArr: Tile[] = [];
    chosen.forEach((p, i) => {
      tileArr.push({ id: i * 2, text: p.front, pairId: i, matched: false, flipped: false });
      tileArr.push({ id: i * 2 + 1, text: p.back, pairId: i, matched: false, flipped: false });
    });
    setTiles(shuffle(tileArr));
    setSelected([]);
    setMoves(0);
    setMatchedCount(0);
    setTimer(0);
    setRunning(true);
    setGameOver(false);
  }, []);

  // Timer
  useEffect(() => {
    if (!running) return;
    const iv = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => clearInterval(iv);
  }, [running]);

  // Start on mount
  useEffect(() => { startGame("easy"); }, [startGame]);

  // Tile click
  const handleFlip = useCallback((tileId: number) => {
    if (gameOver) return;
    if (selected.length >= 2) return;
    const tile = tiles.find((t) => t.id === tileId);
    if (!tile || tile.matched || tile.flipped) return;

    const newTiles = tiles.map((t) => t.id === tileId ? { ...t, flipped: true } : t);
    setTiles(newTiles);
    const newSel = [...selected, tileId];
    setSelected(newSel);

    if (newSel.length === 2) {
      setMoves((m) => m + 1);
      const t1 = newTiles.find((t) => t.id === newSel[0])!;
      const t2 = newTiles.find((t) => t.id === newSel[1])!;

      if (t1.pairId === t2.pairId) {
        // Match!
        setTimeout(() => {
          setTiles((prev) =>
            prev.map((t) => (t.pairId === t1.pairId ? { ...t, matched: true } : t))
          );
          setMatchedCount((c) => {
            const next = c + 1;
            if (next === totalPairs) {
              setRunning(false);
              setGameOver(true);
              confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });
            }
            return next;
          });
          setSelected([]);
        }, 400);
      } else {
        // No match — flip back
        setTimeout(() => {
          setTiles((prev) =>
            prev.map((t) =>
              t.id === newSel[0] || t.id === newSel[1] ? { ...t, flipped: false } : t
            )
          );
          setSelected([]);
        }, 800);
      }
    }
  }, [tiles, selected, gameOver, totalPairs]);

  // Award badge on win
  useEffect(() => {
    if (!gameOver || !user) return;
    if (moves <= 20) {
      awardBadge("memory_master", { moves, time: timer, difficulty });
    }
    // Save score
    supabase.from("user_progress").upsert({
      user_id: user.id,
      module: "memory_match",
      item_id: difficulty,
      score: moves,
      completed: true,
      attempts: 1,
      last_attempted_at: new Date().toISOString(),
    }, { onConflict: "user_id,module,item_id" }).then(() => {});
  }, [gameOver]);

  // Load best
  useEffect(() => {
    if (!user) return;
    supabase.from("user_progress")
      .select("score")
      .eq("user_id", user.id)
      .eq("module", "memory_match")
      .eq("item_id", difficulty)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setBestScore(data.score);
      });
  }, [user, difficulty, gameOver]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="pb-10 px-4 max-w-lg mx-auto">
      {/* Header */}
      <header className="pt-6 pb-4">
        <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display font-black text-2xl text-foreground flex items-center gap-2">
            <Brain className="w-7 h-7 text-primary" /> Memory Match
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Flip tiles to match pharmacy pairs!</p>
        </motion.div>
      </header>

      {/* Difficulty selector */}
      <div className="flex gap-2 mb-4">
        {(Object.keys(difficultyConfig) as Difficulty[]).map((d) => {
          const cfg = difficultyConfig[d];
          const active = difficulty === d && running;
          return (
            <button
              key={d}
              onClick={() => startGame(d)}
              className={`flex-1 py-2 px-3 rounded-2xl text-xs font-display font-bold transition-all border ${
                active
                  ? "gradient-primary text-primary-foreground border-primary/30 shadow-card"
                  : "bg-card text-muted-foreground border-border hover:bg-muted"
              }`}
            >
              {cfg.label}
              <span className="block text-[9px] font-body opacity-70">{cfg.desc}</span>
            </button>
          );
        })}
      </div>

      {/* Stats bar */}
      <div className="flex items-center justify-between bg-card rounded-2xl border border-border p-3 mb-4 shadow-card">
        <div className="flex items-center gap-1.5 text-sm font-display font-bold text-foreground">
          <Clock className="w-4 h-4 text-primary" /> {formatTime(timer)}
        </div>
        <div className="flex items-center gap-1.5 text-sm font-display font-bold text-foreground">
          <MousePointerClick className="w-4 h-4 text-coral" /> {moves} moves
        </div>
        <div className="flex items-center gap-1.5 text-sm font-display font-bold text-foreground">
          <Trophy className="w-4 h-4 text-sunshine" /> {matchedCount}/{totalPairs}
        </div>
      </div>

      {/* Game grid */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        <AnimatePresence mode="popLayout">
          {tiles.map((tile) => (
            <motion.button
              key={tile.id}
              layout
              onClick={() => handleFlip(tile.id)}
              whileTap={{ scale: 0.95 }}
              className={`relative aspect-square rounded-2xl font-display font-bold text-xs transition-all overflow-hidden border-2 ${
                tile.matched
                  ? "bg-mint/30 border-mint/50 cursor-default"
                  : tile.flipped
                  ? "bg-primary/10 border-primary/40"
                  : "bg-card border-border hover:border-primary/30 cursor-pointer shadow-card"
              }`}
            >
              <AnimatePresence mode="wait">
                {tile.flipped || tile.matched ? (
                  <motion.div
                    key="front"
                    initial={{ rotateY: 90, opacity: 0 }}
                    animate={{ rotateY: 0, opacity: 1 }}
                    exit={{ rotateY: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 flex items-center justify-center p-1.5"
                  >
                    <span className={`text-center leading-tight ${tile.matched ? "text-mint-foreground" : "text-foreground"}`}>
                      {tile.text}
                    </span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="back"
                    initial={{ rotateY: -90, opacity: 0 }}
                    animate={{ rotateY: 0, opacity: 1 }}
                    exit={{ rotateY: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 flex items-center justify-center gradient-primary"
                  >
                    <span className="text-2xl">💊</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {/* Win screen */}
      <AnimatePresence>
        {gameOver && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="bg-card rounded-2xl border border-primary/30 p-6 text-center shadow-elevated"
          >
            <Sparkles className="w-10 h-10 mx-auto text-sunshine mb-2" />
            <h2 className="font-display font-black text-xl text-foreground mb-1">
              🎉 You Won!
            </h2>
            <p className="text-muted-foreground text-sm mb-3">
              {moves} moves in {formatTime(timer)}
              {moves <= 20 && " — Memory Master badge unlocked! 🏅"}
            </p>
            {bestScore !== null && (
              <p className="text-xs text-muted-foreground mb-3">
                Best: {bestScore} moves
              </p>
            )}
            <div className="flex gap-2 justify-center">
              <Button
                onClick={() => startGame(difficulty)}
                className="gradient-primary text-primary-foreground font-display font-bold rounded-2xl"
              >
                <RotateCcw className="w-4 h-4 mr-1" /> Play Again
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Restart button (during game) */}
      {running && (
        <div className="text-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => startGame(difficulty)}
            className="rounded-2xl font-display"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1" /> Restart
          </Button>
        </div>
      )}
    </div>
  );
};

export default MemoryMatchPage;
