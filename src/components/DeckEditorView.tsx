import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Plus, Minus, Filter, Layers, Sparkles, ArrowLeft, FileText, X, Check, Edit3, Trash2, BarChart3, Wand2, Loader2 } from "lucide-react";
import { flashcards, Flashcard } from "@/data/studyData";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import confetti from "canvas-confetti";
import { useBadgeAwarder } from "@/hooks/useBadgeAwarder";

interface DeckCard {
  id: string;
  front: string;
  back: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  next_review: string;
}

interface DeckEditorViewProps {
  deckId: string;
  deckName: string;
  cards: DeckCard[];
  onCardsChange: () => void;
  onBack: () => void;
}

const POOL_CATEGORIES = ["All", "Top Drugs", "Pharmacy Law", "Pharmacy Math"];

const DeckEditorView = ({ deckId, deckName, cards, onCardsChange, onBack }: DeckEditorViewProps) => {
  const { user } = useAuth();
  const { checkAndAwardDeckMasterBadge } = useBadgeAwarder();
  const [search, setSearch] = useState("");
  const [poolCategory, setPoolCategory] = useState("All");
  const [showAddForm, setShowAddForm] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const [showAiGen, setShowAiGen] = useState(false);
  const [newFront, setNewFront] = useState("");
  const [newBack, setNewBack] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [editingCard, setEditingCard] = useState<string | null>(null);
  const [editFront, setEditFront] = useState("");
  const [editBack, setEditBack] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<"pool" | "deck">("deck");

  // AI generation state
  const [aiTopic, setAiTopic] = useState("");
  const [aiCount, setAiCount] = useState(10);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPreview, setAiPreview] = useState<{ front: string; back: string }[] | null>(null);

  // Card pool: pre-built flashcards filtered
  const poolCards = useMemo(() => {
    let pool = flashcards;
    if (poolCategory !== "All") pool = pool.filter(c => c.category === poolCategory);
    if (search.trim()) {
      const q = search.toLowerCase();
      pool = pool.filter(c => c.question.toLowerCase().includes(q) || c.answer.toLowerCase().includes(q));
    }
    return pool;
  }, [poolCategory, search]);

  // Deck cards filtered by search
  const filteredDeckCards = useMemo(() => {
    if (!search.trim()) return cards;
    const q = search.toLowerCase();
    return cards.filter(c => c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q));
  }, [cards, search]);

  // Check if a pool card is already in deck
  const deckFronts = useMemo(() => new Set(cards.map(c => c.front.toLowerCase())), [cards]);

  const mastery = useMemo(() => {
    if (cards.length === 0) return 0;
    const mastered = cards.filter(c => c.repetitions >= 3).length;
    return Math.round((mastered / cards.length) * 100);
  }, [cards]);

  // Add pool card to deck
  const addFromPool = async (card: Flashcard) => {
    if (!user) return;
    const { error } = await supabase.from("custom_cards").insert({
      deck_id: deckId, user_id: user.id, front: card.question, back: card.answer,
    });
    if (!error) {
      onCardsChange();
      toast({ title: "Card added to deck! ✨" });
      checkAndAwardDeckMasterBadge();
    }
  };

  const handleAddCustom = async () => {
    if (!user || !newFront.trim() || !newBack.trim()) return;
    const { error } = await supabase.from("custom_cards").insert({
      deck_id: deckId, user_id: user.id, front: newFront.trim(), back: newBack.trim(),
    });
    if (!error) {
      setNewFront(""); setNewBack(""); setShowAddForm(false);
      onCardsChange();
      toast({ title: "Card added! ✨" });
      checkAndAwardDeckMasterBadge();
    }
  };

  const handleBulkAdd = async () => {
    if (!user || !bulkText.trim()) return;
    const lines = bulkText.trim().split("\n").filter(l => l.includes("|") || l.includes("\t"));
    const toAdd = lines.map(line => {
      const sep = line.includes("\t") ? "\t" : "|";
      const [front, ...rest] = line.split(sep);
      return { deck_id: deckId, user_id: user.id, front: front.trim(), back: rest.join(sep).trim() };
    }).filter(c => c.front && c.back);
    if (toAdd.length === 0) { toast({ title: "No valid cards", variant: "destructive" }); return; }
    const { error } = await supabase.from("custom_cards").insert(toAdd);
    if (!error) {
      setBulkText(""); setShowBulk(false); onCardsChange();
      confetti({ particleCount: 60, spread: 50 });
      toast({ title: `${toAdd.length} cards imported! 🚀` });
      checkAndAwardDeckMasterBadge();
    }
  };

  const handleEdit = async (id: string) => {
    if (!editFront.trim() || !editBack.trim()) return;
    await supabase.from("custom_cards").update({ front: editFront.trim(), back: editBack.trim() }).eq("id", id);
    setEditingCard(null); onCardsChange();
    toast({ title: "Card updated ✏️" });
  };

  const handleDelete = async (id: string) => {
    if (confirmDelete !== id) { setConfirmDelete(id); return; }
    await supabase.from("custom_cards").delete().eq("id", id);
    setConfirmDelete(null); onCardsChange();
    toast({ title: "Card removed" });
  };

  // AI Card Generation
  const handleAiGenerate = async () => {
    if (!aiTopic.trim() || aiLoading) return;
    setAiLoading(true);
    setAiPreview(null);
    try {
      const { data, error } = await supabase.functions.invoke("generate-cards", {
        body: { topic: aiTopic.trim(), count: aiCount },
      });
      if (error) throw error;
      if (data?.cards?.length) {
        setAiPreview(data.cards);
        toast({ title: `${data.cards.length} cards generated! ✨`, description: "Review and add them below." });
      } else {
        toast({ title: "No cards generated", description: "Try a more specific topic!", variant: "destructive" });
      }
    } catch (e: any) {
      console.error("AI gen error:", e);
      toast({ title: "Generation failed", description: e?.message || "Try again later.", variant: "destructive" });
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddAiCards = async () => {
    if (!user || !aiPreview?.length) return;
    const toInsert = aiPreview.map(c => ({
      deck_id: deckId, user_id: user.id, front: c.front, back: c.back,
    }));
    const { error } = await supabase.from("custom_cards").insert(toInsert);
    if (!error) {
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });
      toast({ title: `${toInsert.length} AI cards added! 🎉` });
      setAiPreview(null); setAiTopic(""); setShowAiGen(false);
      onCardsChange();
      checkAndAwardDeckMasterBadge();
    }
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center gap-3">
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} className="p-2 rounded-xl bg-muted text-muted-foreground">
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
        <div className="flex-1 min-w-0">
          <h2 className="font-display font-bold text-lg text-foreground truncate">{deckName}</h2>
          <p className="text-xs text-muted-foreground font-display">{cards.length} cards · Deck Editor</p>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-card rounded-2xl border border-border p-3 flex items-center gap-3">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-display font-bold text-muted-foreground uppercase tracking-wider">Deck Progress</span>
            <span className="text-xs font-display font-bold text-foreground">{cards.length} cards</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div className="h-full gradient-primary rounded-full" animate={{ width: `${Math.min(100, (cards.length / 50) * 100)}%` }} />
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">{cards.length >= 50 ? "🏆 Deck Master!" : `${50 - cards.length} more for Deck Master badge`}</p>
        </div>
        <div className="text-center px-3 border-l border-border">
          <BarChart3 className="w-4 h-4 mx-auto text-primary mb-0.5" />
          <p className="text-lg font-display font-black text-foreground">{mastery}%</p>
          <p className="text-[9px] text-muted-foreground font-display">Mastery</p>
        </div>
      </div>

      {/* Panel Switcher (Mobile) */}
      <div className="flex gap-1 bg-muted rounded-xl p-1">
        <button
          onClick={() => setActivePanel("deck")}
          className={`flex-1 py-2 rounded-lg text-xs font-display font-bold transition-colors flex items-center justify-center gap-1.5 ${
            activePanel === "deck" ? "gradient-primary text-primary-foreground shadow-card" : "text-muted-foreground"
          }`}
        >
          <Layers className="w-3.5 h-3.5" /> Your Deck
        </button>
        <button
          onClick={() => setActivePanel("pool")}
          className={`flex-1 py-2 rounded-lg text-xs font-display font-bold transition-colors flex items-center justify-center gap-1.5 ${
            activePanel === "pool" ? "gradient-cool text-accent-foreground shadow-card" : "text-muted-foreground"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> Card Pool
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder={activePanel === "pool" ? "Search card pool…" : "Search your deck…"}
          className="w-full bg-muted rounded-xl pl-9 pr-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary font-body"
        />
        {search && (
          <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
            <X className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        )}
      </div>

      {/* CARD POOL PANEL */}
      {activePanel === "pool" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          {/* Category filters */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {POOL_CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setPoolCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-display font-bold whitespace-nowrap transition-colors ${
                  poolCategory === cat ? "gradient-cool text-accent-foreground shadow-card" : "bg-muted text-muted-foreground"
                }`}>
                {cat}
              </button>
            ))}
          </div>

          <p className="text-[10px] text-muted-foreground font-display">{poolCards.length} cards available · Tap + to add</p>

          <div className="space-y-1.5 max-h-[45vh] overflow-y-auto pr-1">
            {poolCards.slice(0, 50).map((card, i) => {
              const alreadyInDeck = deckFronts.has(card.question.toLowerCase());
              return (
                <motion.div key={card.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.015 }}
                  className={`flex items-center gap-2 rounded-xl p-2.5 border transition-all ${
                    alreadyInDeck
                      ? "bg-primary/5 border-primary/20 opacity-60"
                      : "bg-card border-border hover:border-primary/40 hover:shadow-card"
                  }`}>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-display font-bold text-foreground truncate">{card.question}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{card.answer.slice(0, 60)}…</p>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground font-display font-bold shrink-0">
                    {card.category.split(" ").pop()}
                  </span>
                  {alreadyInDeck ? (
                    <span className="text-[9px] text-primary font-display font-bold shrink-0">Added ✓</span>
                  ) : (
                    <motion.button whileTap={{ scale: 0.85 }} onClick={() => addFromPool(card)}
                      className="p-1.5 rounded-lg bg-primary text-primary-foreground shrink-0 hover:shadow-card transition-shadow">
                      <Plus className="w-3.5 h-3.5" />
                    </motion.button>
                  )}
                </motion.div>
              );
            })}
            {poolCards.length > 50 && (
              <p className="text-center text-[10px] text-muted-foreground py-2">Showing first 50 · Refine your search</p>
            )}
            {poolCards.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-8">No matching cards found</p>
            )}
          </div>
        </motion.div>
      )}

      {/* DECK PANEL */}
      {activePanel === "deck" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          {/* Action buttons */}
          <div className="flex gap-2">
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setShowAddForm(!showAddForm); setShowBulk(false); setShowAiGen(false); }}
              className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2">
              {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showAddForm ? "Cancel" : "Add Card"}
            </motion.button>
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setShowBulk(!showBulk); setShowAddForm(false); setShowAiGen(false); }}
              className="py-2.5 px-3 bg-muted text-muted-foreground rounded-xl font-display font-bold text-sm flex items-center gap-1.5 hover:bg-accent transition-colors">
              <FileText className="w-4 h-4" />
              Bulk
            </motion.button>
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setShowAiGen(!showAiGen); setShowAddForm(false); setShowBulk(false); }}
              className={`py-2.5 px-3 rounded-xl font-display font-bold text-sm flex items-center gap-1.5 transition-colors ${
                showAiGen ? "bg-lavender text-white" : "bg-lavender/15 text-lavender hover:bg-lavender/25"
              }`}>
              <Wand2 className="w-4 h-4" />
              AI
            </motion.button>
          </div>

          {/* AI Card Generation */}
          <AnimatePresence>
            {showAiGen && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                className="bg-card rounded-2xl border-2 border-lavender/30 p-4 space-y-3">
                <div className="flex items-center gap-2 mb-1">
                  <Wand2 className="w-4 h-4 text-lavender" />
                  <h4 className="font-display font-bold text-sm text-foreground">Generate Cards with AI</h4>
                </div>
                <label className="block text-xs font-display font-bold text-muted-foreground">Topic</label>
                <input value={aiTopic} onChange={e => setAiTopic(e.target.value)}
                  placeholder='e.g. "Tennessee pharmacy laws", "High-alert medications"'
                  className="w-full bg-muted rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-lavender" />
                <div className="flex items-center gap-3">
                  <label className="text-xs font-display font-bold text-muted-foreground">Cards:</label>
                  <div className="flex items-center gap-2">
                    {[5, 10, 15, 20].map(n => (
                      <button key={n} onClick={() => setAiCount(n)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-display font-bold transition-colors ${
                          aiCount === n ? "bg-lavender text-white" : "bg-muted text-muted-foreground"
                        }`}>{n}</button>
                    ))}
                  </div>
                </div>
                <motion.button whileTap={{ scale: 0.95 }} onClick={handleAiGenerate}
                  disabled={!aiTopic.trim() || aiLoading}
                  className="w-full py-2.5 bg-lavender text-white rounded-xl font-display font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2">
                  {aiLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating…</> : <><Sparkles className="w-4 h-4" /> Generate Cards</>}
                </motion.button>

                {/* AI Preview */}
                {aiPreview && aiPreview.length > 0 && (
                  <div className="space-y-2 mt-2">
                    <p className="text-xs font-display font-bold text-foreground">{aiPreview.length} cards ready — review & add:</p>
                    <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                      {aiPreview.map((c, i) => (
                        <div key={i} className="bg-muted rounded-xl p-2.5 border border-border">
                          <p className="text-xs font-display font-bold text-foreground">{c.front}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{c.back}</p>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <motion.button whileTap={{ scale: 0.95 }} onClick={handleAddAiCards}
                        className="flex-1 py-2.5 gradient-primary text-primary-foreground rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2">
                        <Check className="w-4 h-4" /> Add All {aiPreview.length} Cards
                      </motion.button>
                      <motion.button whileTap={{ scale: 0.95 }} onClick={() => setAiPreview(null)}
                        className="py-2.5 px-4 bg-muted text-muted-foreground rounded-xl font-display font-bold text-sm">
                        Discard
                      </motion.button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Add single card */}
          <AnimatePresence>
            {showAddForm && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                className="bg-card rounded-2xl border border-border p-4 space-y-3">
                <label className="block text-xs font-display font-bold text-muted-foreground">Front (Question)</label>
                <input value={newFront} onChange={e => setNewFront(e.target.value)}
                  placeholder='e.g. "Brand name of amoxicillin"'
                  className="w-full bg-muted rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary" />
                <label className="block text-xs font-display font-bold text-muted-foreground">Back (Answer)</label>
                <textarea value={newBack} onChange={e => setNewBack(e.target.value)}
                  placeholder='e.g. "Amoxil"' rows={2}
                  className="w-full bg-muted rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary resize-none" />
                <motion.button whileTap={{ scale: 0.95 }} onClick={handleAddCustom} disabled={!newFront.trim() || !newBack.trim()}
                  className="w-full py-2.5 gradient-primary text-primary-foreground rounded-xl font-display font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2">
                  <Plus className="w-4 h-4" /> Add Card
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bulk add */}
          <AnimatePresence>
            {showBulk && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                className="bg-card rounded-2xl border border-border p-4 space-y-3">
                <label className="block text-xs font-display font-bold text-muted-foreground">Paste cards — one per line, front | back</label>
                <textarea value={bulkText} onChange={e => setBulkText(e.target.value)} rows={5}
                  placeholder={"Amoxicillin brand | Amoxil\nLisinopril class | ACE Inhibitor"}
                  className="w-full bg-muted rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary resize-none font-mono" />
                <motion.button whileTap={{ scale: 0.95 }} onClick={handleBulkAdd} disabled={!bulkText.trim()}
                  className="w-full py-2.5 gradient-primary text-primary-foreground rounded-xl font-display font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2">
                  <FileText className="w-4 h-4" /> Import Cards
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Deck card grid */}
          {filteredDeckCards.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <p className="text-4xl">🃏</p>
              <h4 className="font-display font-bold text-foreground">
                {cards.length === 0 ? "Empty Deck" : "No matches"}
              </h4>
              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                {cards.length === 0
                  ? "Add cards manually, use AI generation, or browse the Card Pool to build your deck!"
                  : "Try a different search term."}
              </p>
              {cards.length === 0 && (
                <div className="flex flex-col gap-2 items-center">
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => setActivePanel("pool")}
                    className="px-5 py-2.5 gradient-cool text-accent-foreground rounded-xl font-display font-bold text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> Browse Card Pool
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setShowAiGen(true); }}
                    className="px-5 py-2.5 bg-lavender/15 text-lavender rounded-xl font-display font-bold text-sm flex items-center gap-2">
                    <Wand2 className="w-4 h-4" /> Generate with AI
                  </motion.button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 max-h-[45vh] overflow-y-auto pr-1">
              {filteredDeckCards.map((card, i) => (
                <motion.div key={card.id}
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.02 }}
                  className="relative bg-card rounded-xl border border-border p-3 hover:shadow-card transition-shadow group"
                >
                  {editingCard === card.id ? (
                    <div className="space-y-2">
                      <input value={editFront} onChange={e => setEditFront(e.target.value)}
                        className="w-full bg-muted rounded-lg px-2 py-1.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary" />
                      <textarea value={editBack} onChange={e => setEditBack(e.target.value)} rows={2}
                        className="w-full bg-muted rounded-lg px-2 py-1.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary resize-none" />
                      <div className="flex gap-1">
                        <button onClick={() => handleEdit(card.id)}
                          className="flex-1 py-1 bg-primary text-primary-foreground rounded-lg text-[10px] font-display font-bold flex items-center justify-center gap-0.5">
                          <Check className="w-3 h-3" /> Save
                        </button>
                        <button onClick={() => setEditingCard(null)}
                          className="py-1 px-2 bg-muted text-muted-foreground rounded-lg text-[10px] font-display font-bold">
                          ✕
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs font-display font-bold text-foreground line-clamp-2 mb-1">{card.front}</p>
                      <p className="text-[10px] text-muted-foreground line-clamp-2">{card.back}</p>
                      {/* Mastery indicator */}
                      <div className="mt-2 flex items-center gap-1">
                        <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                          <div className="h-full gradient-primary rounded-full" style={{ width: `${Math.min(100, (card.repetitions / 5) * 100)}%` }} />
                        </div>
                        <span className="text-[8px] text-muted-foreground font-display">{Math.min(100, Math.round((card.repetitions / 5) * 100))}%</span>
                      </div>
                      {/* Action buttons */}
                      <div className="absolute top-1.5 right-1.5 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => { setEditingCard(card.id); setEditFront(card.front); setEditBack(card.back); }}
                          className="p-1 rounded-md bg-muted/80 text-muted-foreground hover:text-foreground transition-colors">
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button onClick={() => handleDelete(card.id)}
                          className={`p-1 rounded-md transition-colors ${
                            confirmDelete === card.id ? "bg-destructive text-destructive-foreground" : "bg-muted/80 text-muted-foreground hover:text-destructive"
                          }`}>
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default DeckEditorView;
