import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const CATEGORIES = [
  "Top Drugs",
  "Pharmacology",
  "Pharmacy Law",
  "Patient Safety",
  "Pharmacy Math",
  "Medication Safety",
];

const CATEGORY_WEIGHTS: Record<string, number> = {
  "Top Drugs": 0.30,
  "Pharmacology": 0.15,
  "Pharmacy Law": 0.15,
  "Patient Safety": 0.15,
  "Pharmacy Math": 0.15,
  "Medication Safety": 0.10,
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    const supabaseAuth = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: authError } = await supabaseAuth.auth.getClaims(token);
    if (authError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const reqBody = await req.json();
    const batchSize = Math.min(50, Math.max(5, Number(reqBody.batch_size) || 30));
    const targetCategory = reqBody.target_category;

    if (targetCategory && !CATEGORIES.includes(targetCategory)) {
      return new Response(JSON.stringify({ error: `Invalid category. Must be one of: ${CATEGORIES.join(", ")}` }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch existing for dedup
    const { data: existing, error: fetchErr } = await supabase
      .from("flashcards")
      .select("question")
      .limit(3000);

    if (fetchErr) {
      console.error("Fetch error:", fetchErr);
      return new Response(JSON.stringify({ error: "Failed to fetch existing flashcards" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const existingTexts = (existing || []).map((q: any) => q.question.toLowerCase().trim());
    const existingSample = existingTexts.slice(0, 80).join("\n- ");

    let categoryInstruction = "";
    if (targetCategory) {
      categoryInstruction = `Generate ALL ${batchSize} flashcards in the "${targetCategory}" category.`;
      if (targetCategory === "Pharmacy Math") {
        categoryInstruction += " Include calculation-based Q&A with formulas and step-by-step solutions in the answer.";
      }
    } else {
      const parts = CATEGORIES.map(c => {
        const n = Math.round(batchSize * (CATEGORY_WEIGHTS[c] || 0.15));
        return `${c}: ~${n}`;
      }).join(", ");
      categoryInstruction = `Distribute across categories: ${parts}.`;
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const systemPrompt = `You are a PTCB/PTCE exam flashcard writer. Generate exactly ${batchSize} unique, high-quality pharmacy flashcards.

RULES:
- Each flashcard has a clear, concise question (front) and a detailed, accurate answer (back)
- Answers should include key facts, mnemonics, or step-by-step explanations where relevant
- ${categoryInstruction}
- Difficulty should be mixed: ~30% easy, ~50% medium, ~20% hard
- For math flashcards: include the formula and a worked example in the answer
- Do NOT duplicate or closely paraphrase any existing flashcards
- Keep answers comprehensive but concise (2-4 sentences typical, more for math)

Here are some existing flashcard questions to AVOID duplicating:
- ${existingSample}

You MUST respond using the generate_flashcards tool.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Generate ${batchSize} new PTCE 2026 flashcards. Make them 100% unique.` },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "generate_flashcards",
              description: "Generate PTCE flashcards",
              parameters: {
                type: "object",
                properties: {
                  flashcards: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        category: { type: "string", enum: CATEGORIES },
                        question: { type: "string" },
                        answer: { type: "string" },
                        difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
                      },
                      required: ["category", "question", "answer", "difficulty"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["flashcards"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "generate_flashcards" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI generation failed" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall?.function?.arguments) {
      return new Response(JSON.stringify({ error: "AI did not return valid flashcards" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parsed = JSON.parse(toolCall.function.arguments);
    const rawCards = parsed.flashcards || [];

    // Validate and dedup
    const validCards: any[] = [];
    for (const c of rawCards) {
      if (!c.question || !c.answer || !c.category) continue;
      if (!CATEGORIES.includes(c.category)) continue;
      if (!["easy", "medium", "hard"].includes(c.difficulty)) c.difficulty = "medium";

      const newWords = new Set(c.question.toLowerCase().trim().split(/\s+/));
      let isDuplicate = false;
      for (const existingText of existingTexts) {
        const existingWords = new Set(existingText.split(/\s+/));
        const intersection = [...newWords].filter(w => existingWords.has(w));
        const similarity = intersection.length / Math.max(newWords.size, existingWords.size);
        if (similarity > 0.8) {
          isDuplicate = true;
          break;
        }
      }
      if (isDuplicate) continue;

      const alreadyAdded = validCards.some(vc => {
        const vWords = new Set(vc.question.toLowerCase().trim().split(/\s+/));
        const intersection = [...newWords].filter(w => vWords.has(w));
        return intersection.length / Math.max(newWords.size, vWords.size) > 0.8;
      });
      if (alreadyAdded) continue;

      validCards.push({
        category: c.category,
        question: c.question.trim().slice(0, 500),
        answer: c.answer.trim().slice(0, 2000),
        difficulty: c.difficulty,
      });
    }

    if (validCards.length === 0) {
      return new Response(JSON.stringify({ error: "No unique flashcards generated. Try again.", inserted: 0 }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { error: insertErr } = await supabase.from("flashcards").insert(validCards);

    if (insertErr) {
      console.error("Insert error:", insertErr);
      return new Response(JSON.stringify({ error: "Failed to insert flashcards" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { count } = await supabase
      .from("flashcards")
      .select("*", { count: "exact", head: true });

    return new Response(JSON.stringify({
      inserted: validCards.length,
      rejected: rawCards.length - validCards.length,
      total_in_table: count,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-flashcard-batch error:", e);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
