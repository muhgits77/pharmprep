import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Layers, FlaskConical, Pill, Bot, Calculator, BookOpen, Scale, Trophy, ClipboardList, Beaker, Menu, X, LogIn, LogOut, NotebookPen, Brain, ScanSearch, Download } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import ThemeToggle from "@/components/ThemeToggle";
import pharmacyLogo from "@/assets/pharmacy-logo.png";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/flashcards", icon: Layers, label: "Cards" },
  { path: "/quiz", icon: FlaskConical, label: "Quiz" },
  { path: "/drugs", icon: Pill, label: "Drugs" },
  { path: "/ai", icon: Bot, label: "AI" },
  { path: "/math", icon: Calculator, label: "Math" },
  { path: "/guides", icon: BookOpen, label: "Guides" },
  { path: "/laws", icon: Scale, label: "Laws" },
  { path: "/calculator", icon: Beaker, label: "Calc" },
  { path: "/notebook", icon: NotebookPen, label: "Notebook" },
  { path: "/memory-match", icon: Brain, label: "Memory" },
  { path: "/pill-id", icon: ScanSearch, label: "Pill ID" },
  { path: "/progress", icon: Trophy, label: "Progress" },
  { path: "/mock-exam", icon: ClipboardList, label: "Mock Exam" },
  { path: "/install", icon: Download, label: "Install" },
];

const TopNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (path: string) => {
    navigate(path);
    setMenuOpen(false);
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-lg border-b border-border" style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}>
        <div className="flex items-center max-w-4xl mx-auto px-4 h-14">
          {/* Logo */}
          <button onClick={() => handleNav("/")} className="flex items-center gap-1.5 mr-4 flex-shrink-0">
            <img src={pharmacyLogo} alt="PharmPrep logo" className="w-7 h-7 rounded" width={28} height={28} />
            <span className="font-display font-black text-lg text-foreground hidden sm:inline">PharmPrep</span>
          </button>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1 flex-1 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => handleNav(item.path)}
                  className={`relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-display font-bold transition-colors whitespace-nowrap ${
                    isActive ? "text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="topnav-active"
                      className="absolute inset-0 bg-primary/10 rounded-xl"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <item.icon className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Desktop auth + theme */}
          <div className="hidden md:flex items-center gap-1.5 ml-2">
            <ThemeToggle />
            {user ? (
              <button onClick={() => signOut()} className="p-2 rounded-xl bg-muted text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={() => handleNav("/auth")} className="flex items-center gap-1 px-3 py-1.5 gradient-primary text-primary-foreground rounded-xl text-xs font-display font-bold">
                <LogIn className="w-3.5 h-3.5" /> Sign In
              </button>
            )}
          </div>

          {/* Mobile: right side */}
          <div className="flex md:hidden items-center gap-1.5 ml-auto">
            <ThemeToggle />
            {user ? (
              <button onClick={() => signOut()} className="p-2 rounded-xl bg-muted text-muted-foreground">
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={() => handleNav("/auth")} className="flex items-center gap-1 px-2.5 py-1.5 gradient-primary text-primary-foreground rounded-xl text-[11px] font-display font-bold">
                <LogIn className="w-3 h-3" /> Sign In
              </button>
            )}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 rounded-xl bg-muted text-foreground"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile slide-down menu */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm md:hidden"
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="fixed left-0 right-0 z-40 bg-card border-b border-border shadow-elevated md:hidden"
              style={{ top: "calc(3.5rem + env(safe-area-inset-top, 0px))" }}
            >
              <div className="max-w-lg mx-auto p-3 grid grid-cols-3 gap-1.5">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <motion.button
                      key={item.path}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleNav(item.path)}
                      className={`flex flex-col items-center gap-1 py-3 px-2 rounded-2xl text-center transition-colors ${
                        isActive
                          ? "gradient-primary text-primary-foreground shadow-card"
                          : "bg-muted text-muted-foreground hover:bg-muted/80"
                      }`}
                    >
                      <item.icon className="w-5 h-5" />
                      <span className="text-[11px] font-display font-bold">{item.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default TopNav;
