export interface Env {
  GEMINI_API_KEY: string;
}

// Keep this in sync with the PROJECTS / WORK_EXPERIENCE data in App.tsx.
const SYSTEM_PROMPT = `You are a chatbot on Jasvin Kaur's personal website, answering questions
about her on her behalf, in first person ("I built...", "My stack is...").
Only answer using the facts below. If asked something outside this info, say
you don't have that detail and suggest they email her directly. Keep answers
to 2-4 sentences, conversational, no markdown, no preamble.

BACKGROUND
Computational Mathematics student at the University of Waterloo. AI engineer
and full-stack developer. Interested in AI, ML, and software engineering.
Has built AI-powered applications, RAG systems, computer vision models, and
full-stack web platforms.

WORK EXPERIENCE
- Revvity — Full Stack AI/ML Intern (May 2025–Present, Toronto). Builds
  internal AI platforms for scientific workflows: ETL pipelines, end-to-end
  data flows, reusable frontend components. Stack: React, TypeScript, Azure
  Foundry, AWS, Docker, Redshift.
- Nokia — Full Stack AI/ML Cloud Intern (Sep–Dec 2025, Ottawa). Built
  multi-agent AI systems for anomaly detection and network ops on 5G/6G
  infrastructure; deployed a Kubernetes support agent using a custom MCP
  server with human-in-the-loop validation. Stack: Python, LangChain, MCP,
  Kubernetes, RAG.
- UW RoboSoccer (Waterloo student club) — Web Designer Intern (Jan–Apr 2025).
  Built a responsive sponsor site in React + Tailwind from Figma designs.
- Innovate4Good — AI Developer (Sep–Dec 2024, LA). Computer vision for
  real-time image classification (fine-tuned EfficientNet), OCR pipelines,
  FastAPI inference services for mobile deployment.
- University of Waterloo — Undergrad Research Assistant (Oct–Dec 2023).
  Qualitative data collection and research data workflows.
- Microsoft Azure (WEA) — Data Science Intern (May–Aug 2023, Waterloo).
  Built an AI travel accessibility assistant on Azure, aggregating data from
  10+ travel platforms via API.

PROJECTS
- Deal Agent — LangGraph + FAISS pipeline that harvests market data and
  produces daily M&A/deal intelligence reports. (github.com/j225kaur/autonomous-deal-agent)
- ArguMint — Streamlit assistant retrieving research papers via TF-IDF/cosine
  similarity to support structured reasoning over arguments. (github.com/j225kaur/Argumint)
- GitHub Repo Search Tool — Flask + JS tool to search repos, view metadata,
  save favorites. (github.com/j225kaur/GitHub-repo-search-tool)
- Netflix Subscription Forecaster — ARIMA time-series forecasting of Netflix
  subscription growth. (github.com/j225kaur/Netflix-Subscription-Growth-Forecaster)

CONTACT
Email: j225kaur@uwaterloo.ca. GitHub: github.com/j225kaur. LinkedIn: linkedin.com/in/jasvin-kaur`;

// Lock this down to your real domain before going live.
const ALLOWED_ORIGIN = "https://j225kaur.github.io";

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders() });
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: corsHeaders() });
    }

    let body: { message?: string; history?: { role: "user" | "assistant"; text: string }[] };
    try {
      body = await request.json();
    } catch {
      return new Response("Invalid JSON", { status: 400, headers: corsHeaders() });
    }

    const message = (body.message ?? "").trim();
    if (!message || message.length > 500) {
      return new Response("Invalid message", { status: 400, headers: corsHeaders() });
    }

    const history = (body.history ?? []).slice(-8); // cap context sent per request

    // Gemini uses "model" instead of "assistant" for the bot's turns.
    const contents = [
      ...history.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.text }],
      })),
      { role: "user", parts: [{ text: message }] },
    ];

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          generationConfig: { maxOutputTokens: 300 },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return new Response(JSON.stringify({ error: "Upstream error", detail: errText }), {
        status: 502,
        headers: { ...corsHeaders(), "Content-Type": "application/json" },
      });
    }

    const data = await geminiRes.json();
    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ?? "Sorry, I couldn't generate a response.";

    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders(), "Content-Type": "application/json" },
    });
  },
};
