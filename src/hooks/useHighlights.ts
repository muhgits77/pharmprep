import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

export interface Highlight {
  id: string;
  content_type: string;
  content_id: string;
  highlighted_text: string;
  color: string;
  start_offset: number | null;
  end_offset: number | null;
  created_at: string;
}

export const HIGHLIGHT_COLORS = [
  { name: "yellow", label: "Important", hsl: "42 95% 55%", darkHsl: "42 85% 50%" },
  { name: "pink", label: "Warning", hsl: "340 80% 65%", darkHsl: "340 70% 55%" },
  { name: "blue", label: "Definition", hsl: "200 80% 55%", darkHsl: "200 70% 50%" },
  { name: "green", label: "Key Concept", hsl: "160 50% 50%", darkHsl: "160 45% 45%" },
  { name: "orange", label: "Side Effect", hsl: "25 90% 58%", darkHsl: "25 80% 50%" },
  { name: "purple", label: "Interaction", hsl: "265 70% 65%", darkHsl: "265 60% 58%" },
] as const;

export function getHighlightStyle(color: string) {
  const c = HIGHLIGHT_COLORS.find((h) => h.name === color);
  if (!c) return {};
  return {
    backgroundColor: `hsl(${c.hsl} / 0.35)`,
    borderBottom: `2px solid hsl(${c.hsl})`,
    borderRadius: "2px",
    padding: "0 2px",
    cursor: "pointer",
  };
}

export function useHighlights(contentType: string, contentId: string) {
  const { user } = useAuth();
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHighlights = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from("user_highlights")
      .select("*")
      .eq("user_id", user.id)
      .eq("content_type", contentType)
      .eq("content_id", contentId);
    if (data) setHighlights(data as Highlight[]);
    setLoading(false);
  }, [user, contentType, contentId]);

  useEffect(() => {
    fetchHighlights();
  }, [fetchHighlights]);

  const addHighlight = async (text: string, color: string) => {
    if (!user) {
      toast({ title: "Sign in to save highlights", variant: "destructive" });
      return null;
    }
    const { data, error } = await supabase
      .from("user_highlights")
      .insert({
        user_id: user.id,
        content_type: contentType,
        content_id: contentId,
        highlighted_text: text,
        color,
      })
      .select()
      .single();
    if (error) {
      toast({ title: "Failed to save highlight", variant: "destructive" });
      return null;
    }
    setHighlights((prev) => [...prev, data as Highlight]);
    toast({ title: `Highlighted in ${color}! 🖍️` });
    return data as Highlight;
  };

  const removeHighlight = async (id: string) => {
    if (!user) return;
    await supabase.from("user_highlights").delete().eq("id", id);
    setHighlights((prev) => prev.filter((h) => h.id !== id));
    toast({ title: "Highlight removed" });
  };

  return { highlights, loading, addHighlight, removeHighlight, refetch: fetchHighlights };
}
