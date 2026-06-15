import { Home, BookOpen, Layers, FlaskConical, Pill, Calculator, Scale, Bot, Trophy, Download } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useState } from "react";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/flashcards", icon: Layers, label: "Cards" },
  { path: "/quiz", icon: FlaskConical, label: "Quiz" },
  { path: "/drugs", icon: Pill, label: "Drugs" },
  { path: "/ai", icon: Bot, label: "AI" },
];

const moreItems = [
  { path: "/math", icon: Calculator, label: "Math" },
  { path: "/guides", icon: BookOpen, label: "Guides" },
  { path: "/laws", icon: Scale, label: "Laws" },
  { path: "/progress", icon: Trophy, label: "Progress" },
  { path: "/install", icon: Download, label: "Install" },
];

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const allPaths = [...navItems, ...moreItems].map((i) => i.path);
  const isMoreActive = moreItems.some((i) => location.pathname === i.path);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-lg border-t border-border">
      <div className="flex items-center justify-around max-w-lg mx-auto px-2 py-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors"
            >
              {isActive && (
                <motion.div
                  layoutId="nav-active"
                  className="absolute inset-0 gradient-primary rounded-xl opacity-15"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <item.icon
                className={`w-5 h-5 transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`}
              />
              <span
                className={`text-[10px] font-display font-bold transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`}
              >
                {item.label}
              </span>
            </button>
          );
        })}

        {/* More menu */}
        <div className="relative group">
          <button className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${isMoreActive ? "text-primary" : "text-muted-foreground"}`}>
            {isMoreActive && (
              <motion.div layoutId="nav-active" className="absolute inset-0 gradient-primary rounded-xl opacity-15"
                transition={{ type: "spring", stiffness: 400, damping: 30 }} />
            )}
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>
            <span className="text-[10px] font-display font-bold">More</span>
          </button>
          <div className="absolute bottom-full right-0 mb-2 bg-card border border-border rounded-2xl shadow-elevated overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-200 min-w-[140px]">
            {moreItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <button key={item.path} onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-display font-bold transition-colors ${
                    isActive ? "text-primary bg-primary/10" : "text-foreground hover:bg-muted"
                  }`}>
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default BottomNav;
