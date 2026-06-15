import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const VALID_BADGES = [
  "first_quiz", "perfect_score", "streak_3", "streak_7", "streak_14",
  "math_master", "math_whiz", "drug_guru", "drug_master", "law_scholar",
  "state_law_pro", "ai_explorer", "mock_exam_done", "full_prep_pro",
  "daily_learner", "ky_law_pro", "deck_master", "memory_master",
];

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create user-scoped client for reading user data
    const userClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: authError } = await userClient.auth.getClaims(token);
    if (authError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claimsData.claims.sub as string;

    const { badge_id, proof } = await req.json();

    if (!badge_id || typeof badge_id !== "string" || !VALID_BADGES.includes(badge_id)) {
      return new Response(JSON.stringify({ error: "Invalid badge_id" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Service role client for inserts (RLS blocks anon inserts)
    const serviceClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Check if already earned
    const { data: existing } = await serviceClient
      .from("user_badges")
      .select("id")
      .eq("user_id", userId)
      .eq("badge_id", badge_id)
      .maybeSingle();

    if (existing) {
      return new Response(JSON.stringify({ awarded: false, reason: "already_earned" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate criteria server-side
    const valid = await validateBadgeCriteria(serviceClient, userId, badge_id, proof || {});
    if (!valid) {
      return new Response(JSON.stringify({ awarded: false, reason: "criteria_not_met" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { error: insertError } = await serviceClient
      .from("user_badges")
      .insert({ user_id: userId, badge_id });

    if (insertError) {
      console.error("Badge insert error:", insertError);
      return new Response(JSON.stringify({ error: "Failed to award badge" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ awarded: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("award-badge error:", e);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function validateBadgeCriteria(
  client: any, userId: string, badgeId: string, proof: any
): Promise<boolean> {
  switch (badgeId) {
    case "first_quiz":
    case "mock_exam_done":
    case "law_scholar":
      // Verify user has at least one progress record for the relevant module
      return await hasProgressRecord(client, userId, badgeId);

    case "perfect_score": {
      // Verify proof: score === total and total > 0
      const score = Number(proof?.score);
      const total = Number(proof?.total);
      if (!total || total <= 0 || score !== total) return false;
      // Also verify against actual progress records
      return await hasHighScoreRecord(client, userId, 100);
    }

    case "full_prep_pro": {
      const score = Number(proof?.score);
      const total = Number(proof?.total);
      if (!total || total <= 0) return false;
      return (score / total) * 100 >= 80;
    }

    case "streak_3":
    case "streak_7":
    case "streak_14": {
      const required = badgeId === "streak_3" ? 3 : badgeId === "streak_7" ? 7 : 14;
      const { data } = await client
        .from("user_streaks")
        .select("current_streak, longest_streak")
        .eq("user_id", userId)
        .maybeSingle();
      if (!data) return false;
      return Math.max(data.current_streak || 0, data.longest_streak || 0) >= required;
    }

    case "daily_learner": {
      const { data } = await client
        .from("user_streaks")
        .select("total_study_days")
        .eq("user_id", userId)
        .maybeSingle();
      return (data?.total_study_days || 0) >= 5;
    }

    case "math_master":
    case "math_whiz": {
      const threshold = badgeId === "math_master" ? 0.7 : 0.9;
      const score = Number(proof?.score);
      const total = Number(proof?.total);
      if (!total || total < 5) return false;
      return score / total >= threshold;
    }

    case "drug_guru":
    case "drug_master": {
      const required = badgeId === "drug_guru" ? 25 : 50;
      const { count } = await client
        .from("card_reviews")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId);
      return (count || 0) >= required;
    }

    case "state_law_pro": {
      // Check user has 3+ distinct state law progress records
      const { data } = await client
        .from("user_progress")
        .select("item_id")
        .eq("user_id", userId)
        .eq("module", "state_laws");
      if (!data) return false;
      const uniqueStates = new Set(data.map((r: any) => r.item_id));
      return uniqueStates.size >= 3;
    }

    case "ky_law_pro": {
      const score = Number(proof?.score);
      const total = Number(proof?.total);
      const state = proof?.state;
      if (state !== "Kentucky" || !total || total <= 0) return false;
      return score / total >= 0.8;
    }

    case "ai_explorer": {
      const { data: aiData } = await client
        .from("user_ai_interactions")
        .select("interaction_count")
        .eq("user_id", userId)
        .maybeSingle();
      return (aiData?.interaction_count || 0) >= 10;
    }

    case "deck_master": {
      // 50+ cards in one deck OR 5+ custom decks total
      const { data: decks } = await client
        .from("custom_decks")
        .select("id")
        .eq("user_id", userId);
      if (decks && decks.length >= 5) return true;
      // Check if any deck has 50+ cards
      if (decks) {
        for (const deck of decks) {
          const { count } = await client
            .from("custom_cards")
            .select("id", { count: "exact", head: true })
            .eq("deck_id", deck.id);
          if ((count || 0) >= 50) return true;
        }
      }
      return false;
    }

    case "memory_master": {
      // Verify proof: completed memory match in ≤20 moves
      const moves = Number(proof?.moves);
      return typeof moves === "number" && moves > 0 && moves <= 20;
    }

    default:
      return false;
  }
}

async function hasProgressRecord(client: any, userId: string, badgeId: string): Promise<boolean> {
  let module = "quiz";
  if (badgeId === "mock_exam_done") module = "mock_exam";
  if (badgeId === "law_scholar") module = "state_laws";

  const { count } = await client
    .from("user_progress")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("module", module);
  return (count || 0) > 0;
}

async function hasHighScoreRecord(client: any, userId: string, threshold: number): Promise<boolean> {
  const { data } = await client
    .from("user_progress")
    .select("score")
    .eq("user_id", userId)
    .gte("score", threshold)
    .limit(1);
  return (data?.length || 0) > 0;
}
