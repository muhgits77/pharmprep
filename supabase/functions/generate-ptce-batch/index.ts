import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SUBJECT_AREAS = [
  "Medications",
  "Federal Requirements",
  "Patient Safety and Quality Assurance",
  "Order Entry and Processing",
];

const BLUEPRINT_WEIGHTS: Record<string, number> = {
  "Medications": 0.30,
  "Federal Requirements": 0.18,
  "Patient Safety and Quality Assurance": 0.22,
  "Order Entry and Processing": 0.30,
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Auth check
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

    // Use service role for DB operations
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const reqBody = await req.json();
    const batchSize = Math.min(50, Math.max(5, Number(reqBody.batch_size) || 30));
    const targetDomain = reqBody.target_domain;

    if (targetDomain && !SUBJECT_AREAS.includes(targetDomain)) {
      return new Response(JSON.stringify({ error: `Invalid domain. Must be one of: ${SUBJECT_AREAS.join(", ")}` }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch existing questions for dedup
    const { data: existing, error: fetchErr } = await supabase
      .from("ptce_questions")
      .select("question_text")
      .limit(2000);

    if (fetchErr) {
      console.error("Fetch error:", fetchErr);
      return new Response(JSON.stringify({ error: "Failed to fetch existing questions" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const existingTexts = (existing || []).map((q: any) => q.question_text.toLowerCase().trim());
    const existingSample = existingTexts.slice(0, 100).join("\n- ");

    // Determine domain distribution
    let domainInstruction = "";
    if (targetDomain) {
      domainInstruction = `Generate ALL ${batchSize} questions in the "${targetDomain}" domain.`;
      if (targetDomain === "Order Entry and Processing") {
        domainInstruction += " Prioritize pharmacy calculations and math problems with step-by-step solutions.";
      }
    } else {
      const parts = SUBJECT_AREAS.map(a => {
        const n = Math.round(batchSize * BLUEPRINT_WEIGHTS[a]);
        return `${a}: ~${n}`;
      }).join(", ");
      domainInstruction = `Distribute across domains: ${parts}. Prioritize calculations/math in "Order Entry and Processing".`;
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const systemPrompt = `You are a PTCB/PTCE exam question writer. Generate exactly ${batchSize} unique, high-quality, 2026 PTCE-style multiple-choice questions.

RULES:
- Each question has exactly 4 answer options, only 1 correct
- Include detailed step-by-step explanations (with math breakdowns for calculations)
- Difficulty should be mixed: ~30% easy, ~50% medium, ~20% hard
- ${domainInstruction}
- Questions must be realistic exam-style, professional, accurate
- For math/calculation questions: include the full formula, substitution, and arithmetic steps in the explanation
- Do NOT duplicate or closely paraphrase any existing questions

Here are some existing question texts to AVOID duplicating:
- ${existingSample}

You MUST respond using the generate_questions tool.`;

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
          { role: "user", content: `Generate ${batchSize} new PTCE 2026 practice questions. Make them 100% unique.` },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "generate_questions",
              description: "Generate PTCE practice questions",
              parameters: {
                type: "object",
                properties: {
                  questions: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        subject_area: { type: "string", enum: SUBJECT_AREAS },
                        question_text: { type: "string" },
                        options: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 4 },
                        correct_answer: { type: "string" },
                        explanation: { type: "string" },
                        difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
                        textbook_reference: { type: "string" },
                      },
                      required: ["subject_area", "question_text", "options", "correct_answer", "explanation", "difficulty"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["questions"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "generate_questions" } },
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
      return new Response(JSON.stringify({ error: "AI did not return valid questions" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parsed = JSON.parse(toolCall.function.arguments);
    const rawQuestions = parsed.questions || [];

    // Validate and dedup
    const validQuestions: any[] = [];
    for (const q of rawQuestions) {
      if (!q.question_text || !q.options || !q.correct_answer || !q.explanation || !q.subject_area) continue;
      if (!Array.isArray(q.options) || q.options.length !== 4) continue;
      if (!SUBJECT_AREAS.includes(q.subject_area)) continue;
      if (!["easy", "medium", "hard"].includes(q.difficulty)) q.difficulty = "medium";

      // Similarity check: reject if >80% word overlap with existing
      const newWords = new Set(q.question_text.toLowerCase().trim().split(/\s+/));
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

      // Also check against other new questions in this batch
      const newText = q.question_text.toLowerCase().trim();
      const alreadyAdded = validQuestions.some(vq => {
        const vWords = new Set(vq.question_text.toLowerCase().trim().split(/\s+/));
        const intersection = [...newWords].filter(w => vWords.has(w));
        return intersection.length / Math.max(newWords.size, vWords.size) > 0.8;
      });
      if (alreadyAdded) continue;

      validQuestions.push({
        subject_area: q.subject_area,
        question_text: q.question_text.trim().slice(0, 1000),
        options: q.options.map((o: string) => String(o).trim().slice(0, 500)),
        correct_answer: q.correct_answer.trim().slice(0, 500),
        explanation: q.explanation.trim().slice(0, 2000),
        difficulty: q.difficulty,
        textbook_reference: q.textbook_reference?.trim()?.slice(0, 500) || null,
      });
    }

    if (validQuestions.length === 0) {
      return new Response(JSON.stringify({ error: "No unique questions generated. Try again.", inserted: 0 }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Insert
    const { error: insertErr } = await supabase
      .from("ptce_questions")
      .insert(validQuestions);

    if (insertErr) {
      console.error("Insert error:", insertErr);
      return new Response(JSON.stringify({ error: "Failed to insert questions" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get total count
    const { count } = await supabase
      .from("ptce_questions")
      .select("*", { count: "exact", head: true });

    return new Response(JSON.stringify({
      inserted: validQuestions.length,
      rejected: rawQuestions.length - validQuestions.length,
      total_in_table: count,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-ptce-batch error:", e);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
