import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Star, Bell, Layers, Download } from "lucide-react";
import { format, parseISO, isToday, isTomorrow } from "date-fns";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

import HeroSection from "@/components/landing/HeroSection";
import CalcTeaser from "@/components/landing/CalcTeaser";
import SampleQuiz from "@/components/landing/SampleQuiz";
import StatsBar from "@/components/landing/StatsBar";
import CategoryCard from "@/components/CategoryCard";

const allBadgeDefs = [
  { id: "beginner", name: "Beginner", icon: "🎓" },
  { id: "math-master", name: "Math Master", icon: "🧮" },
  { id: "top200", name: "Top 200", icon: "💊" },
];

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [reminders, setReminders] = useState([]);

  return (
    <div className="min-h-screen bg-background pb-20">
      <HeroSection onStartQuiz={() => navigate("/quiz")} onStartFlashcards={() => navigate("/flashcards")} />
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <StatsBar />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CalcTeaser />
          <SampleQuiz />
        </div>
      </div>
    </div>
  );
};

export default Index;
