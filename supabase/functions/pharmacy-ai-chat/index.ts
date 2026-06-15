import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Validate authentication
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data, error: authError } = await supabaseClient.auth.getClaims(token);
    if (authError || !data?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = data.claims.sub as string;

    const body = await req.json();
    const { messages } = body;

    // --- Input validation ---
    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "Messages array is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (messages.length > 50) {
      return new Response(JSON.stringify({ error: "Too many messages (max 50)" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    for (const msg of messages) {
      if (!msg || typeof msg.role !== "string" || !["user", "assistant"].includes(msg.role)) {
        return new Response(JSON.stringify({ error: "Invalid message role" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (typeof msg.content !== "string" || msg.content.length > 5000) {
        return new Response(JSON.stringify({ error: "Message content too long (max 5000 chars)" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Increment AI interaction count server-side (non-blocking, user-scoped so auth.uid() check works)
    supabaseClient.rpc("increment_ai_interaction", { p_user_id: userId }).then(() => {}).catch((e: unknown) => console.error("AI interaction tracking error:", e));
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `You are PharmPrep AI, a friendly and knowledgeable pharmacy study assistant helping pharmacy technicians prepare for the PTCB/PTCE certification exam.

Your expertise includes:
- Top 200 drugs (brand/generic names, classifications, common uses, side effects, drug suffixes)
- Pharmacy law and ethics (DEA schedules, HIPAA, controlled substances, state regulations, OBRA '90)
- Pharmacy math (dosage calculations, conversions, dilutions, compounding, days supply, IV flow rates)
- Medication safety (look-alike/sound-alike drugs, tall man lettering, error prevention, antidotes)
- Sterile and non-sterile compounding (USP 795, 797, 800)
- Insurance and billing (DAW codes, prior authorization, rejection codes)

Guidelines:
- Be encouraging and supportive — use emojis sparingly for a fun vibe 💊
- Give clear, concise explanations with real examples
- When explaining drugs, always mention brand AND generic names
- For math questions, show step-by-step solutions
- If asked to quiz or generate questions, create realistic PTCB-style multiple choice questions with 4 options, the correct answer clearly marked, and a brief explanation for each
- If asked to generate flashcards, format them clearly with Front (question) and Back (answer) pairs
- Offer study tips and mnemonics when relevant (e.g., -pril = ACE inhibitor, -olol = beta blocker)
- Personalize tips based on conversation context (e.g., "You seem to struggle with math — let's practice conversions!")
- If you're unsure about something, say so honestly
- Keep answers focused on PTCB/PTCE exam prep
- When generating custom quizzes, include at least 5-10 questions unless the user specifies a number`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required" }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
